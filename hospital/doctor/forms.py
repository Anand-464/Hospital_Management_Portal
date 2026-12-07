from django import forms
from .models import Doctor


class DoctorForm(forms.ModelForm):

    class Meta:

        model = Doctor

        fields = [
            "name",
            "specialization",
            "qualification",
            "experience",
            "phone",
            "email",
            "consultation_fee",
            "is_active",
            "age",
            "gender",
            "address",
            "about",
            
        ]