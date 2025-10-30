#!/bin/bash

echo "🚀 Testing Influencer Analysis API..."
echo

# Test health endpoint
echo "1️⃣ Testing Health Endpoint:"
curl -s http://localhost:3001/api/health | jq '.'
echo
echo

# Test analysis endpoint with sample images
echo "2️⃣ Testing Analysis Endpoint with Sample Images:"
echo "Uploading 3 sample images with captions..."

# Create form data for curl
curl -X POST http://localhost:3001/api/analyze-influencer \
  -F "images=@contentExamples/sheet1/Screenshot 2025-09-05 at 11.10.31 AM.png" \
  -F "images=@contentExamples/sheet1/Screenshot 2025-09-05 at 11.10.44 AM.png" \
  -F "images=@contentExamples/sheet1/Screenshot 2025-09-05 at 11.10.54 AM.png" \
  -F 'captions=["Family pregnancy and lifestyle content - summer memories with crafts and personal moments", "Anniversary celebration post with professional photography", "Special moment post with heart and baby themes"]' \
  -s | jq '.'

echo
echo "✅ API Test Complete!"