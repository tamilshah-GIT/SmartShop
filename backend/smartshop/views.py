from django.shortcuts import render
import google.generativeai as genai
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import SmartShopProduct, SmartShopPurchaseOrder
from django.conf import settings
# Ensure your file is named serializers.py (plural) or serializer.py (singular) and match this import
from .serializers import ProductSerializer 

@api_view(['GET'])
def recommend_products(request, user_id):
    
    # [cite_start]1. Get the user's purchase history [cite: 144]
    ordered_products = SmartShopPurchaseOrder.objects.filter(user_id=user_id)
    
    # Extract just the names of the products they bought
    purchased_products = [order.product.name for order in ordered_products] 

    # [cite_start]2. Get a list of all available product names from the catalog [cite: 146]
    all_products = list(SmartShopProduct.objects.values_list('name', flat=True))

    # [cite_start]3. Create the Prompt for Gemini AI [cite: 160-165]
    prompt = f"""
    The user has purchased these products: {purchased_products}.
    From the following catalog, recommend up to 5 products they might like,
    excluding products they already purchased: {all_products}.
    List the recommended products exactly as they appear in the catalog, separated by commas.
    """

    # [cite_start]4. Configure and Call Gemini API [cite: 169-170]
    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-2.0-flash")
    response = model.generate_content(prompt)

    # [cite_start]5. Clean up the response (remove spaces, split by comma) [cite: 172-173]
    # We check if the recommended item is not in the purchased list, just in case
    recommended_names = [
        name.strip() for name in response.text.split(',') 
        if name.strip() not in purchased_products
    ]

    # [cite_start]6. Fetch the actual Product objects from the database [cite: 175]
    recommended_products_objs = SmartShopProduct.objects.filter(name__in=recommended_names)

    # [cite_start]7. Convert to JSON and return [cite: 176]
    serializer = ProductSerializer(recommended_products_objs, many=True)
    
    # Note: To match the React frontend code (Page 13), you might need to return 
    # both the recommendations AND all products. If your frontend crashes, use the return below:
    return Response({
        'Alrecommend': serializer.data, 
        'AllProducts': ProductSerializer(SmartShopProduct.objects.all(), many=True).data
    })
    
    # If you strictly follow the PDF views.py only (Page 10), use this line instead:
    # return Response(serializer.data)