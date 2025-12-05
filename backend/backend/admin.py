from django.contrib import admin
from django.contrib.auth.models import User
from django.contrib.auth.admin import UserAdmin
from django.core.mail import send_mail
from .models import UserProfile, Product, Order, Payment



# 1. Define the Action to Approve Users
def approve_users(modeladmin, request, queryset):
    for user in queryset:
        # Activate the Django User
        user.is_active = True
        user.save()
        
        # Update Profile
        if hasattr(user, 'userprofile'):
            user.userprofile.is_approved = True
            user.userprofile.save()
        
        # Send Email
        send_mail(
            'Account Approved',
            f'Hello {user.username}, your account has been approved by the Admin. You can now login.',
            'admin@smartshop.com',
            [user.email],
            fail_silently=True,
        )
approve_users.short_description = "Approve selected users & Send Email"

# 2. Customize User Admin
class CustomUserAdmin(UserAdmin):
    actions = [approve_users]
    list_display = ('username', 'email', 'is_active', 'is_staff')

    def changelist_view(self, request, extra_context=None):
    extra_context = extra_context or {}
    extra_context['bulk_import_url'] = reverse('admin:accounts_bulk_import')
    return super().changelist_view(request, extra_context=extra_context)


# 3. Register Models
admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)
admin.site.register(Product)
admin.site.register(Order)
admin.site.register(Payment)
admin.site.register(UserProfile)