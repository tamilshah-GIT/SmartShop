from django.urls import path, reverse

from .views import (
    register_api, 
    get_products, 
    product_detail, 
    manage_cart, 
    checkout, 
    order_history, 
    user_profile, 
    change_password,
    get_user_recommendation_context, # NEW IMPORT - MUST HAVE COMMA
    ChatbotView # NEW IMPORT - MUST HAVE COMMA (or be the last item)
)
from rest_framework_simplejwt.views import TokenObtainPairView

urlpatterns = [
    path('register/', register_api),
    path('login/', TokenObtainPairView.as_view()),
    path('products/', get_products),
    path('products/<int:pk>/', product_detail),
    path('cart/', manage_cart),
    path('checkout/', checkout),
    
    # New Endpoints
    path('history/', order_history),
    path('profile/', user_profile),
    path('change-password/', change_password),
    
    # AI Recommendation Context Endpoint (NEW)
    path('recommendation-context/', get_user_recommendation_context),
    
    # Chatbot Endpoint (NEW)
    path('chat/', ChatbotView.as_view(), name='chatbot_api')
]