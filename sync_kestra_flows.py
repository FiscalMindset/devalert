#!/usr/bin/env python3
"""Auto-sync local Kestra flows to server and verify visibility.

Usage:
  python3 sync_kestra_flows.py
  python3 sync_kestra_flows.py --url http://localhost:8080 --namespace devalert
  python3 sync_kestra_flows.py --dry-run
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Optional, Tuple

try:
    import yaml  # type: ignore
except Exception:
    yaml = None


@dataclass
class FlowMeta:
    path: Path
    flow_id: str
    namespace: str


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Sync local Kestra flows to a running Kestra API")
    parser.add_argument("--url", default="http://localhost:8080", help="Kestra base URL")
    parser.add_argument("--flows-dir", default="kestra/flows", help="Local flows directory")
    parser.add_argument("--namespace", default="", help="Only sync this namespace")
    parser.add_argument("--wait-seconds", type=int, default=45, help="Max seconds to wait for Kestra")
    parser.add_argument("--dry-run", action="store_true", help="Show what would be uploaded")
    return parser.parse_args()


def wait_for_kestra(base_url: str, wait_seconds: int) -> bool:
    deadline = time.time() + max(wait_seconds, 1)
    while time.time() < deadline:
        try:
            req = urllib.request.Request(f"{base_url.rstrip('/')}/", method="GET")
            with urllib.request.urlopen(req, timeout=5):
                return True
        except Exception:
            time.sleep(1)
    return False


def parse_flow_file(path: Path) -> Optional[FlowMeta]:
    text = path.read_text(encoding="utf-8", errors="replace")

    if yaml is not None:
        try:
            data = yaml.safe_load(text)
            if isinstance(data, dict):
                flow_id = str(data.get("id", "")).strip()
                namespace = str(data.get("namespace", "")).strip()
                if flow_id and namespace:
                    return FlowMeta(path=path, flow_id=flow_id, namespace=namespace)
        except Exception:
            pass

    id_match = re.search(r"^id:\s+(.+?)$", text, re.MULTILINE)
    ns_match = re.search(r"^namespace:\s+(.+?)$", text, re.MULTILINE)
    if id_match and ns_match:
        return FlowMeta(path=path, flow_id=id_match.group(1).strip(), namespace=ns_match.group(1).strip())
    return None


def discover_local_flows(flows_dir: Path, namespace_filter: str) -> List[FlowMeta]:
    found: List[FlowMeta] = []
    for path in sorted(flows_dir.glob("*.yml")):
        if path.name.startswith("._"):
            continue
        meta = parse_flow_file(path)
        if not meta:
            continue
        if namespace_filter and meta.namespace != namespace_filter:
            continue
        found.append(meta)
    return found


def fetch_remote_flows(base_url: str) -> Dict[Tuple[str, str], dict]:
    url = f"{base_url.rstrip('/')}/api/v1/flows?size=1000"
    req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req, timeout=20) as response:
        payload = json.loads(response.read().decode("utf-8", errors="replace"))

    results = payload.get("results", []) if isinstance(payload, dict) else []
    index: Dict[Tuple[str, str], dict] = {}
    for flow in results:
        namespace = str(flow.get("namespace", "")).strip()
        flow_id = str(flow.get("id", "")).strip()
        if namespace and flow_id:
            index[(namespace, flow_id)] = flow
    return index


def upload_flow(base_url: str, meta: FlowMeta) -> None:
    data = meta.path.read_bytes()
    req = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/v1/flows/bulk",
        data=data,
        method="POST",
        headers={"Content-Type": "application/x-yaml"},
    )
    with urllib.request.urlopen(req, timeout=30):
        return


def main() -> int:
    args = parse_args()
    script_root = Path(__file__).resolve().parent
    configured = Path(args.flows_dir)
    if configured.is_absolute():
        flows_dir = configured
    else:
        # Do not rely on cwd; resolve from script location for reliability.
        flows_dir = (script_root / configured).resolve()

    try:
        _ = os.getcwd()
    except FileNotFoundError:
        os.chdir(script_root)

    if not flows_dir.exists():
        print(f"ERROR: flows directory not found: {flows_dir}")
        return 1

    print(f"Using flows directory: {flows_dir}")
    print(f"Kestra URL: {args.url}")

    local_flows = discover_local_flows(flows_dir, args.namespace)
    if not local_flows:
        print("ERROR: no valid local flow files found")
        return 1

    print(f"Discovered local flows: {len(local_flows)}")
    research = [m for m in local_flows if "research" in m.flow_id.lower() or "research" in m.path.name.lower()]
    if research:
        print("Research-related local flows:")
        for r in research:
            print(f"  - {r.namespace}.{r.flow_id} ({r.path.name})")

    if args.dry_run:
        print("\nDry run enabled. These flows would be uploaded:")
        for meta in local_flows:
            print(f"  - {meta.namespace}.{meta.flow_id}")
        return 0

    if not wait_for_kestra(args.url, args.wait_seconds):
        print("ERROR: Kestra API is not reachable. Start Kestra first, then rerun this command.")
        print("Tip: if flows are not visible in UI, this command should be run after Kestra is healthy.")
        return 2

    uploaded = 0
    failed = 0
    for meta in local_flows:
        try:
            upload_flow(args.url, meta)
            uploaded += 1
            print(f"UPLOADED {meta.namespace}.{meta.flow_id}")
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            failed += 1
            print(f"FAILED   {meta.namespace}.{meta.flow_id} HTTP {exc.code} {body[:220]}")
        except Exception as exc:
            failed += 1
            print(f"FAILED   {meta.namespace}.{meta.flow_id} {exc}")

    remote_index = fetch_remote_flows(args.url)
    missing_after_sync: List[FlowMeta] = []
    for meta in local_flows:
        if (meta.namespace, meta.flow_id) not in remote_index:
            missing_after_sync.append(meta)

    print("\nSync summary")
    print(f"  Uploaded attempts: {uploaded}")
    print(f"  Failed uploads: {failed}")
    print(f"  Missing after verify: {len(missing_after_sync)}")

    if missing_after_sync:
        print("Still missing in Kestra:")
        for meta in missing_after_sync:
            print(f"  - {meta.namespace}.{meta.flow_id} ({meta.path.name})")
        return 3

    print("All local flows are now visible in Kestra.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
