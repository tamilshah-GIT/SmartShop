from django.db import models
from django.contrib.auth.models import User
class SmartShopProduct(models.Model):
 name = models.CharField(max_length=100)
 category = models.CharField(max_length=50)
 price = models.DecimalField(max_digits=10, decimal_places=2)
 image = models.ImageField(upload_to='product_images/', null=True, blank=True)
class SmartShopPurchaseOrder(models.Model):
 user = models.ForeignKey(User, on_delete=models.CASCADE)
 product = models.ForeignKey(SmartShopProduct, 
on_delete=models.CASCADE)
 quantity = models.PositiveIntegerField()
 purchase_date = models.DateTimeField(auto_now_add=True)