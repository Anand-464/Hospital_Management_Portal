from django.db import models
from doctor.models import Doctor


class Appointment(models.Model):

    STATUS_CHOICES = [
        ('Upcoming', 'Upcoming'),
        ('Done', 'Done'),
        ('Cancelled', 'Cancelled'),
    ]

    patient_name = models.CharField(max_length=100)

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.PROTECT,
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