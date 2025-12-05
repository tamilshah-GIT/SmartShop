from rest_framework import serializers
from .models import SmartShopProduct

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = SmartShopProduct
        # We keep only these fields since we removed the image field earlier
        fields = ['id', 'name', 'category', 'price']