# api/views.py
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.authentication import TokenAuthentication
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.authtoken.models import Token
from django.utils import timezone
from django.db import transaction
from .models import Produto, Pedido
from .serializers import UserSerializer, ProdutoSerializer, PedidoSerializer
import json

# === FUNÇÃO DE LOGIN ===
@api_view(['POST'])
@permission_classes([permissions.AllowAny])  # ✅ Permite acesso sem autenticação
def login_view(request):
    """
    Endpoint para autenticação de usuários
    Não requer autenticação prévia
    """
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        data = request.data
    
    username = data.get('username')
    password = data.get('password')
    
    print(f"🔍 [LOGIN] Tentativa - Username: {username}")
    
    # Validação
    if not username or not password:
        return Response(
            {'error': 'Usuário e senha são obrigatórios'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Autenticação
    user = authenticate(username=username, password=password)
    
    if user is None:
        print(f"❌ [LOGIN] Falhou - Username: {username}")
        return Response(
            {'error': 'Credenciais inválidas'},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    if not user.is_active:
        return Response(
            {'error': 'Conta desativada'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    # ✅ DELETAR TOKEN ANTIGO E CRIAR NOVO
    Token.objects.filter(user=user).delete()
    token = Token.objects.create(user=user)
    
    print(f"✅ [LOGIN] Sucesso - User: {user.username}, Token: {token.key}")
    
    # Dados do usuário
    user_data = {
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_active': user.is_active,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
    }
    
    return Response({
        'token': token.key,
        'user': user_data,
        'message': 'Login realizado com sucesso'
    })


# === FUNÇÃO DE LOGOUT ===
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])  # ✅ Requer autenticação
def logout_view(request):
    """
    Endpoint para logout (deleta o token)
    """
    try:
        # Deleta o token do usuário atual
        request.user.auth_token.delete()
        return Response({
            'message': 'Logout realizado com sucesso'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


# === PERMISSÃO: DONO DO OBJETO OU SUPERUSER ===
class IsOwnerOrSuperuser(permissions.BasePermission):
    """
    Permite acesso apenas ao dono do objeto ou superusuário
    """
    def has_object_permission(self, request, view, obj):
        # Superusuários podem acessar tudo
        if request.user.is_superuser:
            return True
        
        # Verifica se o usuário é dono do objeto
        if hasattr(obj, 'usuario'):
            return obj.usuario == request.user
        elif hasattr(obj, 'user'):
            return obj.user == request.user
        elif hasattr(obj, 'criado_por'):
            return obj.criado_por == request.user
        
        return True  # Fallback


# === VIEWSETS ===

class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciar usuários
    - Criar conta: Qualquer pessoa (AllowAny)
    - Ver/Editar: Apenas o próprio usuário ou admin
    """
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    
    # ✅ Define autenticação explicitamente
    authentication_classes = [TokenAuthentication]
    
    def get_permissions(self):
        if self.action == 'create':  # Registro público
            return [permissions.AllowAny()]
        elif self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        else:  # Update/Delete
            return [permissions.IsAuthenticated()]
    
    def get_queryset(self):
        # Usuário comum: vê apenas ele mesmo
        # Superuser: vê todos
        if self.request.user.is_superuser:
            return User.objects.all()
        return User.objects.filter(id=self.request.user.id)


class ProdutoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciar produtos
    - Cada usuário vê/edita apenas seus próprios produtos
    - Superusers veem tudo
    """
    serializer_class = ProdutoSerializer
    queryset = Produto.objects.all().order_by('-criado_em')
    
    # ✅ Define autenticação e permissões explicitamente
    authentication_classes = [TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrSuperuser]
    
    def get_queryset(self):
        """
        Filtra produtos por usuário
        """
        user = self.request.user
        print(f"🔍 [PRODUTOS] User: {user.username}, Superuser: {user.is_superuser}")
        
        if user.is_superuser:
            produtos = Produto.objects.all().order_by('-criado_em')
            print(f"✅ [PRODUTOS] Superuser - {produtos.count()} produtos")
            return produtos
        
        produtos = Produto.objects.filter(usuario=user).order_by('-criado_em')
        print(f"✅ [PRODUTOS] User comum - {produtos.count()} produtos")
        return produtos
    
    def perform_create(self, serializer):
        """
        Define o usuário atual como dono do produto
        """
        print(f"✅ [PRODUTOS] Criando para: {self.request.user.username}")
        serializer.save(usuario=self.request.user)


class PedidoViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gerenciar pedidos
    - Cada usuário vê/edita apenas seus próprios pedidos
    - Superusers veem tudo
    """
    serializer_class = PedidoSerializer
    queryset = Pedido.objects.all().order_by('-data_pedido')
    
    # ✅ Define autenticação e permissões explicitamente
    authentication_classes = [TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrSuperuser]
    
    def get_queryset(self):
        """
        Filtra pedidos por usuário
        """
        if self.request.user.is_superuser:
            return Pedido.objects.all().order_by('-data_pedido')
        return Pedido.objects.filter(usuario=self.request.user).order_by('-data_pedido')
    
    def perform_create(self, serializer):
        """
        Define o usuário atual como dono do pedido
        """
        serializer.save(usuario=self.request.user)

    @action(detail=True, methods=['post'])
    def baixar(self, request, pk=None):
        """
        Endpoint para baixar um pedido (marcar como entregue).
        Realiza baixa no estoque (SOMA quantidade) e registra data de baixa.
        URL: /api/pedidos/{id}/baixar/
        """
        pedido = self.get_object()
        print(f"📉 [BAIXA] Tentativa Pedido #{pedido.id} - Status: {pedido.status}, Baixado: {pedido.baixado_em}")

        if pedido.status == 'cancelado':
            return Response({"detail": "Pedido cancelado não pode dar baixa."}, status=status.HTTP_400_BAD_REQUEST)

        # Idempotência: Se já baixado, retorna o pedido atualizado sem erro
        if getattr(pedido, 'estoque_movimentado', False) or pedido.baixado_em:
            print(f"⚠️ [BAIXA] Pedido #{pedido.id} já processado anteriormente.")
            serializer = self.get_serializer(pedido)
            return Response(serializer.data, status=status.HTTP_200_OK)

        try:
            with transaction.atomic():
                produto = pedido.produto
                
                # SOMA ao estoque (regra solicitada: dar baixa = somar quantidade)
                produto.quantidade += pedido.quantidade
                produto.save(update_fields=['quantidade'])
                print(f"📦 [ESTOQUE] Produto {produto.id} atualizado (SOMA). Nova qtd: {produto.quantidade}")

                # Atualiza pedido
                pedido.estoque_movimentado = True
                pedido.baixado_em = timezone.now()
                pedido.status = 'entregue'
                pedido.save()
                
                print(f"✅ [BAIXA] Sucesso Pedido #{pedido.id} em {pedido.baixado_em}")
        
        except Exception as e:
            print(f"❌ [ERRO] Falha ao baixar pedido #{pedido.id}: {str(e)}")
            return Response({"detail": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        serializer = self.get_serializer(pedido)
        return Response(serializer.data, status=status.HTTP_200_OK)