from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from django.core.mail import send_mail
from django.contrib.auth import update_session_auth_hash
from django.db import transaction
from django.db.models import Q
from .models import Product, Cart, CartItem, Order, OrderItem, Payment, UserProfile, PublicUser
from .serializers import (
    RegistrationSerializer, ProductSerializer, CartItemSerializer,
    OrderSerializer, UserProfileSerializer, ChangePasswordSerializer
)
from django.contrib.auth.models import AnonymousUser # Required for Chatbot

# --- Auth ---
@api_view(['POST'])
def register_api(request):
    serializer = RegistrationSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Registration successful!"}, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# --- Products ---
@api_view(['GET'])
@permission_classes([AllowAny]) 
def get_products(request):
    products = Product.objects.all()
    print(f"Total products: {products.count()}")  # Debug line
    serializer = ProductSerializer(products, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def product_detail(request, pk):
    try:
        product = Product.objects.get(pk=pk)
        serializer = ProductSerializer(product)
        return Response(serializer.data)
    except Product.DoesNotExist:
        return Response({"error": "Product not found."}, status=status.HTTP_404_NOT_FOUND)

# --- Cart Management ---
@api_view(['GET', 'POST', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def manage_cart(request):
    cart, created = Cart.objects.get_or_create(user=request.user)
    
    # GET: View Cart
    if request.method == 'GET':
        cart_items = CartItem.objects.filter(cart=cart)
        serializer = CartItemSerializer(cart_items, many=True)
        return Response(serializer.data)

    # POST: Add to Cart (Handles New Item or Quantity Update)
    if request.method == 'POST':
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1) 

        if not product_id:
            return Response({'error': 'Missing product_id.'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            product = Product.objects.get(id=product_id)
            quantity_to_add = int(quantity)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found.'}, status=status.HTTP_404_NOT_FOUND)
        except ValueError:
            return Response({'error': 'Quantity must be an integer.'}, status=status.HTTP_400_BAD_REQUEST)
        
        cart_item_qs = CartItem.objects.filter(cart=cart, product=product)
        
        if cart_item_qs.exists():
            # Item already exists: Update the quantity
            cart_item = cart_item_qs.first()
            cart_item.quantity += quantity_to_add
            cart_item.save()
            return Response(CartItemSerializer(cart_item).data, status=status.HTTP_200_OK)
        else:
            # Item does not exist: Create a new CartItem
            cart_item = CartItem.objects.create(
                cart=cart,
                product=product,
                quantity=quantity_to_add
            )
            return Response(CartItemSerializer(cart_item).data, status=status.HTTP_201_CREATED)

    # PUT: Update Quantity 
    if request.method == 'PUT':
        item_id = request.data.get('item_id')
        new_quantity = request.data.get('quantity')
        
        if not item_id or new_quantity is None:
            return Response({'error': 'Missing item_id or quantity.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            new_quantity = int(new_quantity)
            
            if new_quantity <= 0:
                cart_item.delete()
                return Response({'message': 'Item removed from cart.'}, status=status.HTTP_204_NO_CONTENT)

            cart_item.quantity = new_quantity
            cart_item.save()
            return Response(CartItemSerializer(cart_item).data, status=status.HTTP_200_OK)
        
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
        except ValueError:
            return Response({'error': 'Quantity must be an integer.'}, status=status.HTTP_400_BAD_REQUEST)

    # DELETE: Remove Item
    if request.method == 'DELETE':
        item_id = request.data.get('item_id')
        if not item_id:
            return Response({'error': 'Missing item_id.'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            cart_item = CartItem.objects.get(id=item_id, cart=cart)
            cart_item.delete()
            return Response({'message': 'Item removed from cart.'}, status=status.HTTP_204_NO_CONTENT)
        except CartItem.DoesNotExist:
            return Response({'error': 'Cart item not found.'}, status=status.HTTP_404_NOT_FOUND)
            
    return Response({'error': 'Method not allowed.'}, status=status.HTTP_405_METHOD_NOT_ALLOWED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_history(request):
    orders = Order.objects.filter(user=request.user).order_by('-created_at') 
    serializer = OrderSerializer(orders, many=True)
    return Response(serializer.data)

# --- Checkout ---
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout(request):
    try:
        cart = Cart.objects.get(user=request.user)
    except Cart.DoesNotExist:
        return Response({"error": "Cart not found."}, status=status.HTTP_404_NOT_FOUND)

    cart_items = CartItem.objects.filter(cart=cart)
    if not cart_items.exists():
        return Response({"error": "Cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        total_price = sum(item.product.price * item.quantity for item in cart_items)
        order = Order.objects.create(user=request.user, total_price=total_price, status="Placed")

        order_items = [
            OrderItem(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price
            ) for item in cart_items
        ]
        OrderItem.objects.bulk_create(order_items)

        # Clear the Cart Items
        cart_items.delete() 

        # Optional: Create a Payment record (mock)
        Payment.objects.create(
            order=order,
            payment_method="Credit Card (Mock)",
            amount=total_price,
            transaction_id=f"TXN-{order.id}-{order.created_at.strftime('%Y%m%d%H%M%S')}"
        )

    serializer = OrderSerializer(order)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


# --- AI Recommendation Endpoint ---
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_recommendation_context(request):
    user = request.user

    # 1. Gather Purchase History (History)
    purchased_products = OrderItem.objects.filter(
        order__user=user
    ).order_by('-order__created_at').select_related('product')[:10]
    
    history_context = [
        f"{item.quantity}x {item.product.name}" for item in purchased_products
    ]

    # 2. Gather General User Context (UserID, Demographic)
    try:
        location = user.customer_profile.location
    except AttributeError:
        try:
            location = user.userprofile.location
        except AttributeError:
            location = "Unknown"
            
    user_context = {
        "user_id": user.pk,
        "username": user.username,
        "purchase_history": history_context,
        "recent_views": [], 
        "location": location
    }
    
    # 3. Get Product Catalog (For Model Grounding/Exclusion)
    catalog = list(Product.objects.all().values('id', 'name'))

    return Response({
        "user_context": user_context,
        "full_catalog": catalog,
        "prompt_ready": f"Context: User {user.pk} with purchase history [{', '.join(history_context)}]. Catalog provided separately."
    })


# --- User Management ---
@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    try:
        profile = UserProfile.objects.get(user=request.user)
    except UserProfile.DoesNotExist:
        profile = UserProfile.objects.create(user=request.user, location="")

    if request.method == 'GET':
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)
    
    if request.method == 'PUT':
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    serializer = ChangePasswordSerializer(data=request.data)
    if serializer.is_valid():
        user = request.user
        if user.check_password(serializer.data.get('old_password')):
            user.set_password(serializer.data.get('new_password'))
            user.save()
            update_session_auth_hash(request, user)  
            return Response({'message': 'Password changed successfully.'}, status=status.HTTP_200_OK)
        return Response({'error': 'Incorrect old password.'}, status=status.HTTP_400_BAD_REQUEST)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ----------------------------------------------------
# 🚀 CHATBOT VIEW: With Product/Order/Feedback Logic
# ----------------------------------------------------
class ChatbotView(APIView):
    """
    Handles user chat messages, tailored to products, orders, and feedback.
    """
    def post(self, request):
        user_message = request.data.get('message', '').strip()
        user = request.user if request.user.is_authenticated else AnonymousUser()

        if not user_message:
            return Response(
                {"error": "Message field is required."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        msg_lower = user_message.lower()
        
        # --- Enhanced Rule-Based Logic ---
        
        # 1. Order Issues (Requires User Authentication)
        if any(keyword in msg_lower for keyword in ["order", "delivery", "shipping", "missing", "tracking"]):
            if user.is_authenticated:
                order_count = Order.objects.filter(user=user).count()
                if order_count > 0:
                    chatbot_response = f"I see you have {order_count} orders. Please specify the order number or provide more details about the issue with your delivery or tracking, and I will check it for you."
                else:
                    chatbot_response = "You don't seem to have any orders yet. Are you asking about the general delivery policy?"
            else:
                chatbot_response = "To discuss your order or delivery status, please **log in first**. If you are logged in, please provide an order number."

        # 2. Product Details & Availability
        elif any(keyword in msg_lower for keyword in ["product", "details", "availability", "specifications", "stock", "price"]):
            # Search for products based on keywords in the message
            keywords = [word for word in user_message.split() if len(word) > 2]  # Ignore short words
            query = Q()
            for keyword in keywords:
                query |= Q(name__icontains=keyword) | Q(description__icontains=keyword)
            if query:
                products = Product.objects.filter(query)[:5]  # Limit to 5
                if products:
                    response_lines = ["Here are some products that match your query:"]
                    for product in products:
                        response_lines.append(f"- {product.name}: ${product.price}, {product.description[:100]}...")
                    chatbot_response = "\n".join(response_lines)
                else:
                    chatbot_response = "I couldn't find any products matching your query. Please try different keywords or visit the Shop page."
            else:
                chatbot_response = "Please specify the product name or category you're interested in."

        # 3. Customer Feedback & Support
        elif any(keyword in msg_lower for keyword in ["feedback", "support", "complain", "issue", "contact"]):
            chatbot_response = "I appreciate your feedback! If this is a complaint or detailed issue, please email our support team at **support@smartshop.com** for a human agent. Otherwise, feel free to share your general thoughts here."
            
        # 4. Greetings/General
        elif any(keyword in msg_lower for keyword in ["hello", "hi", "greetings"]):
            chatbot_response = "Hello there! I'm here to assist you with products, orders, or any general questions about Smart Shop."

        # 5. Default Response
        else:
            chatbot_response = f"I received your message: '{user_message}'. I can help with **Product Details**, **Order/Delivery Issues**, or submitting **Feedback**. Please try one of those topics."
        # --------------------------------------------------------------------------

        return Response(
            {"response": chatbot_response}, 
            status=status.HTTP_200_OK
        )