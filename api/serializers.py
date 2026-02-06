# api/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Produto, Pedido

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']

class ProdutoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produto
        fields = ['id', 'nome', 'descricao', 'preco', 'quantidade',
                  'link', 'plataforma', 'cupom',
                  'criado_em', 'atualizado_em']

class PedidoSerializer(serializers.ModelSerializer):
    produto = ProdutoSerializer(read_only=True)
    produto_id = serializers.PrimaryKeyRelatedField(
        queryset=Produto.objects.all(),
        source='produto',
        write_only=True
    )

    class Meta:
        model = Pedido
        fields = [
            'id', 'usuario', 'produto', 'produto_id', 'quantidade',
            'status', 'data_pedido',
            'estoque_movimentado', 'baixado_em'
        ]
        read_only_fields = ['usuario', 'estoque_movimentado', 'baixado_em']
