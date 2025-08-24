from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User

from core.models import Board, Task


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


class BoardForm(forms.ModelForm):
    class Meta:
        model = Board
        fields = ["title", "image"]
        widgets = {
            "title": forms.TextInput(attrs={"placeholder": "New board title…", "maxlength": "120"})
        }

class TaskForm(forms.ModelForm):
    class Meta:
        model = Task
        fields = ["title", "description", "status", "priority", "due_date"]
        widgets = {
            "title": forms.TextInput(attrs={"placeholder": "Task title…"}),
            "description": forms.Textarea(attrs={"rows": 2, "placeholder": "Description (optional)"}),
            "due_date": forms.DateInput(attrs={"type": "date"}),
        }