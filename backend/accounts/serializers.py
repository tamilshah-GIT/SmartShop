from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile, Product, CartItem, Order, OrderItem, PublicUser

# 1. Product Serializer
class ProductSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source='category.name', read_only=True)
    
    class Meta:
        model = Product
        fields = ['id', 'name', 'price', 'description', 'image', 'category', 'created_at']
    
    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance



# 2. Registration Serializer
class RegistrationSerializer(serializers.ModelSerializer):
    location = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'location']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        location = validated_data.pop('location')
        # is_active=True allows immediate login (as per latest successful state)
        user = User.objects.create_user(**validated_data, is_active=True) 
        UserProfile.objects.create(user=user, location=location)
        return user

# 3. Cart Item Serializer
class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    class Meta:
        model = CartItem
        fields = ['id', 'product', 'quantity']

# 4. Order Item Detail Serializer (Nested)
class OrderItemDetailSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    class Meta:
        model = OrderItem
        fields = ['product', 'quantity', 'price']

# 5. Order Serializer
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemDetailSerializer(many=True, read_only=True)
    class Meta:
        model = Order
        fields = ['id', 'total_price', 'status', 'created_at', 'items']

# 6. Profile Serializer
class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['username', 'email', 'location', 'profile_image']

# 7. Change Password Serializer
class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)