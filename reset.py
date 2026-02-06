# reset_completo.py
import os
import django
import sqlite3

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'drf_sqlite_project.settings')
django.setup()

from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from api.models import Produto, Pedido

print("=== RESET COMPLETO DO SISTEMA ===")

# 1. Remove banco de dados (cuidado!)
print("1. Resetando banco de dados...")
db_path = 'db.sqlite3'
try:
    import os
    if os.path.exists(db_path):
        os.remove(db_path)
        print("   ✅ Banco removido")
except:
    print("   ⚠️  Não foi possível remover o banco")

# 2. Cria migrações e aplica
print("2. Criando migrações...")
os.system("python manage.py makemigrations")
os.system("python manage.py migrate")

# 3. Cria superusuário
print("3. Criando superusuário...")
User.objects.create_superuser(
    username='admin',
    email='admin@teste.com',
    password='123456'
)
print("   ✅ Admin criado: admin / 123456")

# 4. Cria token
admin = User.objects.get(username='admin')
token, created = Token.objects.get_or_create(user=admin)
print(f"   ✅ Token criado: {token.key}")

# 5. Cria produtos de teste
print("4. Criando produtos de teste...")
Produto.objects.create(nome="Produto 1", preco=10.00, quantidade=5)
Produto.objects.create(nome="Produto 2", preco=20.00, quantidade=3)
Produto.objects.create(nome="Produto 3", preco=30.00, quantidade=8)
print("   ✅ 3 produtos criados")

print("\n=== SISTEMA PRONTO ===")
print(f"Token: {token.key}")
print("URL: http://localhost:8000/api/auth/login/")
print("Body: {\"username\": \"admin\", \"password\": \"123456\"}")