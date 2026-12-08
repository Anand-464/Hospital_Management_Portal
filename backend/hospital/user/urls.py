from django.urls import path
from . import views

urlpatterns = [
    path('users/', views.all_users, name='all_users'),
    path('user-profile/<int:user_id>/', views.user_profile, name='user_profile'),
]
