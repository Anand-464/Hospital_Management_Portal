
from django.urls import path
from . import views

urlpatterns = [
    path( '', views.reports_home, name='reports_home'),
    path( 'popular-doctors/', views.popular_doctors, name='popular_doctors'),
    path( 'popular-doctors/pdf/', views.popular_doctors_pdf, name='popular_doctors_pdf'),

]
