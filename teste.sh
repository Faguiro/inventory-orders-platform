# test_final.sh
echo "=== TESTE FINAL APÓS CORREÇÃO ==="
echo ""

API_URL="http://localhost:8000/api"

echo "1. Testando GET /produtos/ SEM token (deve funcionar):"
curl -s -o /dev/null -w "Status: %{http_code}\n" -X GET "$API_URL/produtos/"

echo -e "\n2. Fazendo login para obter token..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login/" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "123456"}')

if echo "$LOGIN_RESPONSE" | grep -q "token"; then
    TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"token":"[^"]*' | cut -d'"' -f4)
    echo "✅ Login OK! Token: ${TOKEN:0:20}..."
else
    echo "❌ Falha no login!"
    echo "Resposta: $LOGIN_RESPONSE"
    exit 1
fi

echo -e "\n3. Testando GET /produtos/ COM token:"
curl -s -o /dev/null -w "Status: %{http_code}\n" -X GET "$API_URL/produtos/" \
  -H "Authorization: Token $TOKEN"

echo -e "\n4. Criando produto:"
CREATE_RESPONSE=$(curl -s -X POST "$API_URL/produtos/" \
  -H "Content-Type: application/json" \
  -H "Authorization: Token $TOKEN" \
  -d '{"nome": "Produto Corrigido", "preco": 99.99, "quantidade": 5}')

echo "Resposta: $CREATE_RESPONSE"

echo -e "\n5. Listando produtos (mostrando JSON):"
curl -s -X GET "$API_URL/produtos/" | python -m json.tool 2>/dev/null || curl -s -X GET "$API_URL/produtos/"