from django.db import models

class Doctor(models.Model):
    name = models.CharField(max_length=100)
    specialization = models.CharField(max_length=100)
    age = models.IntegerField()
    gender = models.CharField(max_length=20)
    experience = models.IntegerField()
    qualification = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    email = models.EmailField()
    address = models.TextField()
    about = models.TextField()
    
    consultation_fee = models.DecimalField(max_digits=8, decimal_places=2, default= 0 )
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)
    
    #doctor_photo = models.ImageField(
     #   upload_to='doctors/',
      #  null=True,
       # blank=True
    #)

    def __str__(self):
        return self.name


# ==========================================
# DOCTOR ATTENDANCE MODEL
# ==========================================

from django.utils import timezone


class DoctorAttendance(models.Model):

    ATTENDANCE_CHOICES = [
        ('Present', 'Present'),
        ('Absent', 'Absent'),
    ]

    doctor = models.ForeignKey(
        Doctor,
        on_delete=models.CASCADE,
        related_name='attendance_records'
    )

    date = models.DateField(default=timezone.localdate)

    status = models.CharField(
        max_length=20,
        choices=ATTENDANCE_CHOICES
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['doctor', 'date'],
                name='unique_doctor_attendance_per_day'
            )
        ]

    def __str__(self):
        return f"{self.doctor.name} - {self.status} - {self.date}"