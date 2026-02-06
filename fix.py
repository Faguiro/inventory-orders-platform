# fix_token_auth.py
import re

settings_file = 'drf_sqlite_project/settings.py'

print("🔧 ADICIONANDO TOKEN AUTHENTICATION AO SETTINGS.PY")
print("=" * 50)

with open(settings_file, 'r') as f:
    content = f.read()

# Verificar se já tem TokenAuthentication
if 'TokenAuthentication' in content:
    print("✅ TokenAuthentication já está configurado!")
else:
    print("⚠️  TokenAuthentication NÃO está configurado. Corrigindo...")
    
    # Adicionar TokenAuthentication como primeiro na lista
    pattern = r"'DEFAULT_AUTHENTICATION_CLASSES': \[\s*"
    replacement = "'DEFAULT_AUTHENTICATION_CLASSES': [\n        'rest_framework.authentication.TokenAuthentication',\n"
    
    new_content = re.sub(pattern, replacement, content)
    
    with open(settings_file, 'w') as f:
        f.write(new_content)
    
    print("✅ TokenAuthentication adicionado!")

# Verificar configuração final
print("\n🔍 CONFIGURAÇÃO ATUALIZADA:")
with open(settings_file, 'r') as f:
    lines = f.readlines()
    in_rf = False
    for i, line in enumerate(lines):
        if 'REST_FRAMEWORK' in line:
            in_rf = True
        if in_rf:
            print(line.rstrip())
            if line.strip() == '}':
                break

print("\n🔄 REINICIE O SERVIDOR AGORA:")
print("1. Ctrl+C para parar o servidor Django")
print("2. python manage.py runserver")