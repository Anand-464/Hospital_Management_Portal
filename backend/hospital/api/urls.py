from django.urls import path
from . import views
from .views import doctor_list, doctor_detail, appointments, cancel_appointment, profile, change_password

urlpatterns= [
    path( "register/", views.register, name="register"),
    path( "login/", views.login, name="login"),
    path( "logout/", views.logout, name= "logout"),
    path( "doctors/", doctor_list, name="doctor_list"),
    path( "doctors/<int:id>/", doctor_detail, name= "doctor_detail"),
    path( "appointments/", appointments, name="appointments"),
    path( "appointments/<int:id>/", cancel_appointment, name= "cancel_appointment"),
    path( "profile/", profile, name= "profile"),
    path( "change-password/", change_password, name="change_password"),
    
]