# api/urls.py
from django.urls import path, include
from rest_framework import routers
from . import views

# Configuração do router
router = routers.DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'produtos', views.ProdutoViewSet)
router.register(r'pedidos', views.PedidoViewSet, basename='pedido')

# URLs personalizadas
urlpatterns = [
    # Rotas do router (users/, produtos/, pedidos/)
    path('', include(router.urls)),
    
    # Rotas de autenticação
    path('auth/login/', views.login_view, name='login'),
    path('auth/logout/', views.logout_view, name='logout'),  # ✅ ADICIONADO
]