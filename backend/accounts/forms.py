from django import forms
from django.contrib.auth.models import User
from django.contrib.auth.forms import UserCreationForm

class CustomRegistrationForm(UserCreationForm):
    # Add the extra fields explicitly
    first_name = forms.CharField(max_length=30, required=True)
    last_name = forms.CharField(max_length=30, required=True)
    email = forms.EmailField(required=True)
    location = forms.CharField(max_length=100, required=True)

    class Meta:
        model = User
        # We specify the fields we want to show, in order
        fields = ['username', 'first_name', 'last_name', 'email', 'location']

    def save(self, commit=True):
        # 1. Save the User (username, password, name, email)
        user = super().save(commit=False)
        user.first_name = self.cleaned_data['first_name']
        user.last_name = self.cleaned_data['last_name']
        user.email = self.cleaned_data['email']
        
        if commit:
            user.save()
            # 2. Save the Location to the UserProfile
            # We import here to avoid "circular import" errors
            from .models import UserProfile 
            UserProfile.objects.create(user=user, location=self.cleaned_data['location'])
            
        return user