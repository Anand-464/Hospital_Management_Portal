from django.db import models
from doctor.models import Doctor
from django.conf import settings



class Appointment(models.Model):
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='appointments',
        null=True,
        blank=True
    )

    STATUS_CHOICES = [
        ('Upcoming', 'Upcoming'),
        ('Done', 'Done'),
        ('Cancelled', 'Cancelled'),
    ]

    patient_name = models.CharField(max_length=100)

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name='appointments'
    )

    appointment_date = models.DateField()

    visiting_time = models.TimeField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Upcoming'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.patient_name