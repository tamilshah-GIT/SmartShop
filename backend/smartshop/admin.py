from django.contrib import admin
from .models import SmartShopProduct, SmartShopPurchaseOrder

admin.site.register(SmartShopProduct)
admin.site.register(SmartShopPurchaseOrder)