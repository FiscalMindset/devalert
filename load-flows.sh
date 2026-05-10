#!/bin/bash

# Wait for Kestra to be ready
echo "Waiting for Kestra API to be ready..."
for i in {1..30}; do
  if curl -s http://localhost:8080/api/v1/flows/search -X POST > /dev/null 2>&1; then
    echo "Kestra API is ready!"
    break
  fi
  echo "Attempt $i/30: Waiting for API..."
  sleep 2
done

# Load flows from /app/flows directory
echo "Loading flows from /app/flows..."
for flow_file in /app/flows/*.yml; do
  if [ -f "$flow_file" ]; then
    filename=$(basename "$flow_file")
    echo "Importing $filename..."
    
    # Read flow content
    flow_content=$( cat "$flow_file" )
    
    # Extract flow id and namespace from YAML
    flow_id=$(grep "^id:" "$flow_file" | head -1 | awk '{print $2}')
    namespace=$(grep "^namespace:" "$flow_file" | head -1 | awk '{print $2}')
    
    if [ -z "$flow_id" ] || [ -z "$namespace" ]; then
      echo "  Skipping $filename - missing id or namespace"
      continue
    fi
    
    # Create flow using API (import endpoint)
    response=$(curl -s -X POST "http://localhost:8080/api/v1/flows/import/$namespace/$flow_id" \
      -H "Content-Type: application/yaml" \
      --data-binary "@$flow_file" \
      2>&1)
    
    if echo "$response" | grep -q "id"; then
      echo "  ✓ Imported: $namespace:$flow_id"
    else
      echo "  ✗ Failed to import: $namespace:$flow_id"
      echo "    Response: $response"
    fi
  fi
done

echo "Flow loading complete!"
