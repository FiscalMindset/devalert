#!/usr/bin/env python3

import os
import json
import time
import urllib.request
import urllib.error
import sys
from pathlib import Path
import re

try:
    import yaml
except ImportError:
    yaml = None

def wait_for_kestra(max_attempts=30, wait_time=2):
    """Wait for Kestra API to be ready"""
    print("Waiting for Kestra API to be ready...")
    for attempt in range(max_attempts):
        try:
            url = "http://localhost:8080/"
            req = urllib.request.Request(url, method="GET")
            with urllib.request.urlopen(req, timeout=5) as response:
                print(f"✓ Kestra API is ready!")
                return True
        except Exception as e:
            print(f"  Attempt {attempt+1}/{max_attempts}: Waiting for API...")
            if attempt < max_attempts - 1:
                time.sleep(wait_time)
    
    print("✗ Could not connect to Kestra API")
    return False

def extract_flow_metadata(yml_file):
    """Extract flow id and namespace from YAML file"""
    try:
        with open(yml_file, 'r') as f:
            content = f.read()
        
        # Use simple regex to extract id and namespace
        id_match = re.search(r'^id:\s+(.+?)$', content, re.MULTILINE)
        ns_match = re.search(r'^namespace:\s+(.+?)$', content, re.MULTILINE)
        
        flow_id = id_match.group(1).strip() if id_match else None
        namespace = ns_match.group(1).strip() if ns_match else None
        
        return flow_id, namespace
    except Exception as e:
        print(f"  Error parsing {yml_file.name}: {e}")
        return None, None

def flow_sort_key(yml_file):
    """Import dependencies before the main orchestrator."""
    name = yml_file.name
    order = {
        "score_single_item.yml": 0,
        "source_gsoc.yml": 10,
        "source_wemakedevs.yml": 11,
        "source_github.yml": 12,
        "source_hackathons.yml": 13,
        "source_coral.yml": 14,
        "source_hn.yml": 15,
        "llm_filter.yml": 20,
        "notify_telegram_alert.yml": 30,
        "notify_gmail_digest.yml": 31,
        "send_failure_alert.yml": 40,
        "sys_daily_health_check.yml": 41,
        "sys_failure_alert.yml": 42,
        "sys_schedule_monitor.yml": 43,
        "sys_send_failure_alert.yml": 44,
        "master_orchestrator.yml": 100,
        "00_master_orchestrator.yml": 100,
    }
    return (order.get(name, 50), name)

def load_flow_definition(yml_file):
    """Load a YAML flow file into a Python dictionary."""
    if yaml is None:
        raise RuntimeError("PyYAML is required to import flows. Install it with: python3 -m pip install pyyaml")

    with open(yml_file, 'r', encoding='utf-8') as handle:
        flow_data = yaml.safe_load(handle)

    if not isinstance(flow_data, dict):
        raise ValueError(f"{yml_file.name} did not parse into a YAML mapping")

    return flow_data

def load_flows(flows_dir=None):
    """Load all flows from directory into Kestra"""
    if flows_dir is None:
        flows_dir = Path(__file__).resolve().parent / "kestra" / "flows"

    flows_path = Path(flows_dir)
    if not flows_path.exists():
        print(f"✗ Flows directory not found: {flows_dir}")
        return
    
    print(f"\nLoading flows from {flows_dir}...")
    loaded = 0
    failed = 0
    
    for yml_file in sorted(flows_path.glob("*.yml"), key=flow_sort_key):
        if yml_file.name.startswith("._"):
            continue

        try:
            flow_id, namespace = extract_flow_metadata(yml_file)
            
            if not flow_id or not namespace:
                print(f"  ⊘ Skipping {yml_file.name} - missing id or namespace")
                continue
            
            with open(yml_file, 'rb') as handle:
                flow_content = handle.read()
            
            url = "http://localhost:8080/api/v1/flows/bulk"
            req = urllib.request.Request(
                url,
                data=flow_content,
                method="POST",
                headers={"Content-Type": "application/x-yaml"}
            )
            
            with urllib.request.urlopen(req, timeout=10) as response:
                try:
                    result = json.loads(response.read().decode())
                    if isinstance(result, list) and result:
                        print(f"  ✓ Imported: {namespace}:{flow_id}")
                        loaded += 1
                    elif isinstance(result, dict) and 'id' in result:
                        print(f"  ✓ Imported: {namespace}:{flow_id}")
                        loaded += 1
                    else:
                        print(f"  ✗ Import failed: {namespace}:{flow_id}")
                        failed += 1
                except:
                    print(f"  ✓ Imported: {namespace}:{flow_id} (no response body)")
                    loaded += 1
                    
        except urllib.error.HTTPError as e:
            error_body = ""
            try:
                error_body = e.read().decode()
            except Exception:
                pass

            if "Flow id already exists" in error_body:
                print(f"  ↻ Already imported: {namespace}:{flow_id}")
                loaded += 1
            else:
                print(f"  ✗ HTTP Error {e.code}: {yml_file.name}")
                failed += 1
        except Exception as e:
            print(f"  ✗ Error with {yml_file.name}: {str(e)}")
            failed += 1
    
    print(f"\nFlow loading complete: {loaded} loaded, {failed} failed")
    return loaded > 0

if __name__ == "__main__":
    if wait_for_kestra():
        time.sleep(2)
        load_flows()
    else:
        sys.exit(1)
