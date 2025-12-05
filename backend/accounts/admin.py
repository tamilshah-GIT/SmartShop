from django.contrib import admin
from django.contrib.auth.models import User, Group
from django.contrib.auth.admin import UserAdmin
from django.core.mail import send_mail
from django.utils.html import format_html 
from django.urls import path, reverse  # ADD: path is missing
from django.shortcuts import render, redirect  # ADD: These are missing
from django.contrib import messages  # ADD: This is missing
from django.db import transaction  # ADD: This is missing
from decimal import Decimal  # ADD: This is missing
import csv  # ADD: This is missing
import io  # ADD: This is missing

from .models import (
    UserProfile, Product, Order, OrderItem, Payment, 
    PublicUser, AdminUser, Category
)

    
# --- Cleanup ---
admin.site.unregister(Group)

# --- INLINES ---
class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'quantity', 'price')
    can_delete = False
    max_num = 0

class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = 'Public User Profile Info'
    fields = ('location', 'profile_image', 'is_approved')
    readonly_fields = ('profile_image',) 

# --- ADMIN ACTIONS ---
def approve_users(modeladmin, request, queryset):
    for user in queryset:
        user.is_active = True 
        user.save()
        if hasattr(user, 'userprofile'):
            user.userprofile.is_approved = True
            user.userprofile.save()
        
        send_mail(
            'Account Approved',
            f'Hello {user.username}, your account has been approved!',
            'admin@smartshop.com',
            [user.email],
            fail_silently=True,
        )
    modeladmin.message_user(request, "Selected public users have been approved.")
approve_users.short_description = "Approve selected users (Set Active)"

def deactivate_users(modeladmin, request, queryset):
    for user in queryset:
        user.is_active = False
        user.save()
        if hasattr(user, 'userprofile'):
            user.userprofile.is_approved = False
            user.userprofile.save()
    modeladmin.message_user(request, "Selected public users have been deactivated.")
deactivate_users.short_description = "Deactivate selected users (Set Inactive)"

# --- CUSTOM ADMIN CLASSES (Definitions must come before registration) ---

class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'is_staff', 'is_superuser', 'is_active')
    list_filter = ('is_staff', 'is_superuser', 'is_active')
    actions = [approve_users, deactivate_users] 
    
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        (('Personal info'), {'fields': ('first_name', 'last_name', 'email')}),
        (None, {'fields': ('groups', 'user_permissions')}),
        (('Permissions'), {
            'fields': ('is_active', 'is_staff', 'is_superuser'),
        }),
        (('Important dates'), {'fields': ('last_login', 'date_joined')}),
    )
    
    def get_queryset(self, request):
        return super().get_queryset(request).filter(is_staff=True)
    
    def save_model(self, request, obj, form, change):
        obj.is_staff = True
        super().save_model(request, obj, form, change)


class PublicUserAdmin(admin.ModelAdmin): 
    list_display = ('username', 'email', 'first_name', 'last_name', 'get_location', 'is_active', 'get_approval', 'delete_button')
    list_filter = ('is_active', 'userprofile__is_approved')
    search_fields = ('username', 'email', 'userprofile__location')
    actions = [approve_users, deactivate_users] 
    inlines = [UserProfileInline]
    
    def get_location(self, instance):
        return instance.userprofile.location if hasattr(instance, 'userprofile') else '-'
    get_location.short_description = 'Location'
    
    def get_approval(self, instance):
        return instance.userprofile.is_approved if hasattr(instance, 'userprofile') else False
    get_approval.short_description = 'Approved?'
    get_approval.boolean = True

    def delete_button(self, obj):
        return format_html(
            '<a class="button" style="background-color: #ba2121; color: white; padding: 5px 10px; border-radius: 5px; text-decoration: none;" href="{}">Delete</a>',
            reverse('admin:auth_user_delete', args=[obj.pk]),
        )
    delete_button.short_description = 'Actions'
    
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        if 'is_staff' in form.base_fields:
            form.base_fields['is_staff'].initial = False
            form.base_fields['is_staff'].disabled = True
        return form


# Defined CategoryAdmin 
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'product_count', 'created_at')
    search_fields = ('name',)
    
    def product_count(self, obj):
        return obj.products.count()
    product_count.short_description = 'Products'

class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'price', 'image_tag', 'created_at')
    list_filter = ('category', 'created_at')
    search_fields = ('name', 'description')
    actions = []
    
    def image_tag(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 50px;" />', obj.image.url)
        return 'No Image'
    image_tag.short_description = 'Image Preview'

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('bulk-import/', self.admin_site.admin_view(self.bulk_import_view), name='bulk_import'),
        ]
        return custom_urls + urls

    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        extra_context['bulk_import_url'] = reverse('admin:bulk_import')
        return super().changelist_view(request, extra_context=extra_context)

    def bulk_import_view(self, request):
        if request.method == 'POST':
            csv_file = request.FILES.get('csv_file')
            if not csv_file:
                messages.error(request, 'Please select a CSV file.')
                return render(request, 'admin/bulk_import.html', {'title': 'Bulk Import Products'})

            try:
                file_content = csv_file.read().decode('utf-8')
                csv_reader = csv.DictReader(io.StringIO(file_content))
                
                required_headers = {'name', 'price', 'description'}
                if not required_headers.issubset(set(csv_reader.fieldnames or [])):
                    messages.error(request, f'CSV must have columns: {", ".join(required_headers)}. Optional: category, image_url')
                    return render(request, 'admin/bulk_import.html', {'title': 'Bulk Import Products'})

                created_count = 0
                updated_count = 0
                error_count = 0
                errors = []

                with transaction.atomic():
                    for row_num, row in enumerate(csv_reader, start=2):
                        try:
                            name = row.get('name', '').strip()
                            price = row.get('price', '').strip()
                            description = row.get('description', '').strip()
                            category_name = row.get('category', '').strip()
                            image_url = row.get('image_url', '').strip()

                            if not name:
                                errors.append(f'Row {row_num}: Name is required')
                                error_count += 1
                                continue
                            
                            if not price:
                                errors.append(f'Row {row_num}: Price is required')
                                error_count += 1
                                continue

                            try:
                                price = Decimal(price)
                            except:
                                errors.append(f'Row {row_num}: Invalid price format')
                                error_count += 1
                                continue

                            if price < 0:
                                errors.append(f'Row {row_num}: Price cannot be negative')
                                error_count += 1
                                continue

                            category = None
                            if category_name:
                                category, _ = Category.objects.get_or_create(name=category_name)

                            product, created = Product.objects.update_or_create(
                                name=name,
                                defaults={
                                    'price': price,
                                    'description': description,
                                    'category': category
                                }
                            )

                            if image_url:
                                try:
                                    import requests
                                    from django.core.files.base import ContentFile
                                    
                                    response = requests.get(image_url, timeout=10)
                                    if response.status_code == 200:
                                        file_name = f"{name.replace(' ', '_')}.jpg"
                                        product.image.save(file_name, ContentFile(response.content), save=True)
                                except Exception as img_error:
                                    errors.append(f'Row {row_num}: Could not download image - {str(img_error)}')

                            if created:
                                created_count += 1
                            else:
                                updated_count += 1

                        except Exception as e:
                            errors.append(f'Row {row_num}: {str(e)}')
                            error_count += 1

                messages.success(request, f'Successfully imported {created_count} products, updated {updated_count} products.')
                if errors:
                    error_message = 'Errors:\n' + '\n'.join(errors[:10])
                    if len(errors) > 10:
                        error_message += f'\n... and {len(errors) - 10} more errors'
                    messages.warning(request, error_message)

                return redirect('admin:accounts_product_changelist')

            except Exception as e:
                messages.error(request, f'Error processing file: {str(e)}')
                return render(request, 'admin/bulk_import.html', {'title': 'Bulk Import Products'})

        return render(request, 'admin/bulk_import.html', {'title': 'Bulk Import Products'})



class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'total_price', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'id')
    readonly_fields = ('user', 'total_price', 'status', 'created_at')
    inlines = [OrderItemInline]

    def has_add_permission(self, request): return False
    def has_delete_permission(self, request, obj=None): return False

class PaymentAdmin(admin.ModelAdmin):
    list_display = ('id', 'order', 'amount', 'payment_method', 'paid_at')
    list_filter = ('payment_method', 'paid_at')
    search_fields = ('transaction_id', 'order__user__username')
    readonly_fields = ('order', 'payment_method', 'amount', 'transaction_id', 'paid_at')


class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'location', 'is_approved')
    list_filter = ('is_approved',)

    

# --- FINAL REGISTRATION (Guaranteed to run only once, after all classes are defined) ---
# Check if models are already registered (to suppress RuntimeWarning from model reloading)
if admin.site.is_registered(User):
    admin.site.unregister(User)

# Ensure Group is unregistered
if admin.site.is_registered(Group):
    admin.site.unregister(Group)

# Unregister proxy models if they were already registered elsewhere
try:
    if admin.site.is_registered(AdminUser):
        admin.site.unregister(AdminUser)
    if admin.site.is_registered(PublicUser):
        admin.site.unregister(PublicUser)
except Exception:
    pass # Ignore if proxy models are not defined/imported

# Register Core Models
admin.site.register(User, CustomUserAdmin) 
admin.site.register(AdminUser, CustomUserAdmin) 
admin.site.register(PublicUser, PublicUserAdmin) 

# Register Smart Shop Models
# Check if Category is already registered (to handle your environment issue)
if admin.site.is_registered(Category):
    admin.site.unregister(Category)
if admin.site.is_registered(Product):
    admin.site.unregister(Product)
if admin.site.is_registered(Order):
    admin.site.unregister(Order)
if admin.site.is_registered(Payment):
    admin.site.unregister(Payment)
if admin.site.is_registered(UserProfile):
    admin.site.unregister(UserProfile)


# Final Registration Block
admin.site.register(Category, CategoryAdmin)
admin.site.register(Product, ProductAdmin)
admin.site.register(Order, OrderAdmin)
admin.site.register(Payment, PaymentAdmin)
admin.site.register(UserProfile, UserProfileAdmin)