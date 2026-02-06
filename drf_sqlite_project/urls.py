# meu_projeto/urls.py (arquivo principal, na mesma pasta que settings.py)
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # Inclui todas as rotas da API (incluindo login)
    path('api/', include('api.urls')),
    
    # Login para interface web do DRF (opcional)
    path('api-auth/', include('rest_framework.urls', namespace='rest_framework')),
]