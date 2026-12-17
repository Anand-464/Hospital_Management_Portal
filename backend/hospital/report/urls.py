
from django.urls import path
from . import views

urlpatterns = [
    path( '', views.reports_home, name='reports_home'),
    path( 'popular-doctors/', views.popular_doctors, name='popular_doctors'),
    path( 'popular-doctors/pdf/', views.popular_doctors_pdf, name='popular_doctors_pdf'),
    path( 'monthly-appointments/', views.monthly_appointments, name='monthly_appointments'),
    path( 'monthly-appointments/pdf/', views.monthly_appointments_pdf, name='monthly_appointments_pdf'),
    path( 'appointment-status-summary/', views.appointment_status_summary, name='appointment_status_summary'),
]
