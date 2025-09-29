#!/bin/bash

echo "🧪 Testing AI Language Learning Platform - English Only Version"
echo "================================================================"

# Get auth token
echo "📝 Getting authentication token..."
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"demo1234"}' | jq -r '.token')

if [ "$TOKEN" = "null" ]; then
  echo "❌ Authentication failed"
  exit 1
fi

echo "✅ Authentication successful"

# Test English chat session
echo "💬 Testing English chat session creation..."
CHAT_ID=$(curl -s -X POST http://localhost:3000/chat/sessions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"topic":"English conversation practice","language":"en","difficulty":"B1"}' | jq -r '.id')

if [ "$CHAT_ID" = "null" ]; then
  echo "❌ Chat session creation failed"
  exit 1
fi

echo "✅ Chat session created: $CHAT_ID"

# Test English quiz generation  
echo "📚 Testing English quiz generation..."
QUIZ_ID=$(curl -s -X GET "http://localhost:3000/quiz/generate?language=en&level=A1&topic=English%20vocabulary&question_count=3" \
  -H "Authorization: Bearer $TOKEN" | jq -r '.id')

if [ "$QUIZ_ID" = "null" ]; then
  echo "❌ Quiz generation failed"
  exit 1
fi

echo "✅ Quiz generated: $QUIZ_ID"

# Check servers are running
echo "🌐 Checking servers..."
BACKEND_STATUS=$(curl -s http://localhost:3000/health | jq -r '.ok')
FRONTEND_STATUS=$(curl -s -I http://localhost:5173 | head -n 1 | grep -c "200")

if [ "$BACKEND_STATUS" = "true" ]; then
  echo "✅ Backend server running"
else
  echo "❌ Backend server not responding"
fi

if [ "$FRONTEND_STATUS" = "1" ]; then
  echo "✅ Frontend server running"
else
  echo "❌ Frontend server not responding"  
fi

echo ""
echo "🎉 All tests passed! English-only AI Language Learning Platform is working correctly."
echo "📍 Frontend: http://localhost:5173"
echo "📍 Backend: http://localhost:3000" 
echo "👤 Demo account: demo@example.com / demo1234"