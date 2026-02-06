from django.contrib import admin
from .models import Produto, Pedido

@admin.register(Produto)
class ProdutoAdmin(admin.ModelAdmin):
    list_display = ['nome', 'preco', 'quantidade', 'criado_em']
    list_filter = ['criado_em']
    search_fields = ['nome', 'descricao']

@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = ['id', 'usuario', 'produto', 'quantidade', 'status', 'data_pedido']
    list_filter = ['status', 'data_pedido']
    search_fields = ['usuario__username', 'produto__nome']