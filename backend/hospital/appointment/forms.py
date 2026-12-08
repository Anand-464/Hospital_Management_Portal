from django import forms
from .models import Appointment


class AppointmentForm(forms.ModelForm):

    class Meta:
        model = Appointment

        fields = [
            'patient_name',
            'doctor',
            'appointment_date',
            'visiting_time',
            'status'
        ]

        widgets = {
            'patient_name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Enter patient name'
            }),

            'doctor': forms.Select(attrs={
                'class': 'form-control'
            }),

            'appointment_date': forms.DateInput(attrs={
                'class': 'form-control',
                'type': 'date'
            }),

            'visiting_time': forms.TimeInput(attrs={
                'class': 'form-control',
                'type': 'time'
            }),

            'status': forms.Select(attrs={
                'class': 'form-control'
            }),
        }
