from django.contrib import admin
from django.urls import path, include
from django.views.generic import RedirectView  # <--- Import this
from django.conf import settings 
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('accounts.urls')),
    
    # Redirect root URL ('') to '/admin/'
    path('', RedirectView.as_view(url='admin/', permanent=False)), 
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)