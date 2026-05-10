#!/usr/bin/env python3
"""
Import all Kestra flows from YAML files using the API.
Converts YAML to JSON for Kestra v0.22.43 API compatibility.
"""

import json
import re
import sys
from pathlib import Path

def yaml_to_dict(yaml_content):
    """Simple YAML to dict converter for Kestra flows"""
    result = {}
    lines = yaml_content.split('\n')
    current_key = None
    current_value_lines = []
    
    i = 0
    while i < len(lines):
        line = lines[i]
        
        # Skip empty lines and comments
        if not line.strip() or line.strip().startswith('#'):
            i += 1
            continue
        
        # Handle indentation (simplified)
        if ':' in line and not line.startswith(' '):
            # Top-level key
            parts = line.split(':', 1)
            key = parts[0].strip()
            value = parts[1].strip() if len(parts) > 1 else ''
            
            if value:
                # Try to parse as JSON value
                if value.lower() in ['true', 'false']:
                    result[key] = value.lower() == 'true'
                elif value.isdigit():
                    result[key] = int(value)
                elif value.startswith('"') and value.endswith('"'):
                    result[key] = json.loads(value)
                elif value.startswith('[') and value.endswith(']'):
                    result[key] = json.loads(value)
                else:
                    result[key] = value
            else:
                # Multi-line value - collect following indented lines
                value_lines = []
                i += 1
                while i < len(lines) and (lines[i].startswith(' ') or not lines[i].strip()):
                    if lines[i].strip():
                        value_lines.append(lines[i])
                    i += 1
                
                if value_lines:
                    # Reconstruct as nested structure
                    nested = yaml_to_dict('\n'.join(value_lines))
                    result[key] = nested if nested else '\n'.join(value_lines)
                else:
                    result[key] = None
                continue
        
        i += 1
    
    return result

def load_flow_yaml(filepath):
    """Load YAML file and return as Python dict"""
    try:
        with open(filepath, 'r') as f:
            content = f.read()
        
        # For now, use regex-based extraction of key fields
        result = {}
        
        # Extract top-level fields
        id_match = re.search(r'^id:\s+(.+?)$', content, re.MULTILINE)
        ns_match = re.search(r'^namespace:\s+(.+?)$', content, re.MULTILINE)
        desc_match = re.search(r'^description:\s+(.+?)$', content, re.MULTILINE)
        
        if id_match:
            result['id'] = id_match.group(1).strip()
        if ns_match:
            result['namespace'] = ns_match.group(1).strip()
        if desc_match:
            result['description'] = desc_match.group(1).strip()
        
        # Store raw YAML for actual import (some APIs accept both)
        result['_yaml'] = content
        
        return result
    except Exception as e:
        print(f"Error loading {filepath}: {e}")
        return None

def import_flows():
    """Import all flows"""
    flows_dir = Path("/app/flows") if sys.platform != "darwin" else Path("/Volumes/algsoch/devalert/kestra/flows")
    
    if not flows_dir.exists():
        print(f"Flows directory not found: {flows_dir}")
        return False
    
    flows = []
    for yml_file in sorted(flows_dir.glob("*.yml")):
        flow = load_flow_yaml(yml_file)
        if flow and 'id' in flow and 'namespace' in flow:
            flows.append((yml_file.name, flow))
    
    print(f"Found {len(flows)} flows to import")
    for filename, flow in flows:
        print(f"  {flow['namespace']}:{flow['id']}")
    
    return True

if __name__ == "__main__":
    import_flows()
