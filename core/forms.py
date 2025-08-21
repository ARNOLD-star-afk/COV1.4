from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

class RegisterForm(UserCreationForm):
    email = forms.EmailField(required=True, help_text="Required.")

    class Meta:
        model = User
        fields = ("username", "email", "password1", "password2")

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # add common CSS classes and placeholders
        self.fields['username'].widget.attrs.update({
            'class': 'input', 'placeholder': 'Your username'
        })
        self.fields['email'].widget.attrs.update({
            'class': 'input', 'placeholder': 'you@example.com'
        })
        self.fields['password1'].widget.attrs.update({
            'class': 'input', 'placeholder': '••••••••'
        })
        self.fields['password2'].widget.attrs.update({
            'class': 'input', 'placeholder': 'Repeat password'
        })

    def clean_email(self):
        email = self.cleaned_data['email'].lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError("Email is already registered.")
        return email
