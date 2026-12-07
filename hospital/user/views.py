from django.shortcuts import render, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.db.models import Q

from .models import UserProfile
from appointment.models import Appointment


@login_required(login_url="admin_login")
def all_users(request):

    users = UserProfile.objects.select_related('user').all()

    # Get search value
    search_query = request.GET.get('search', '')

    # Search by first name, last name or email
    if search_query:
        users = users.filter(
            Q(first_name__icontains=search_query) |
            Q(last_name__icontains=search_query) |
            Q(user__email__icontains=search_query) |
            Q(phone_number__icontains=search_query)
        )

    return render(request, 'all_users.html', {
        'users': users,
        'search_query': search_query
    })


@login_required(login_url="admin_login")
def user_profile(request, user_id):

    user_profile = get_object_or_404(
        UserProfile.objects.select_related('user'),
        id=user_id
    )

    # Match appointments using the patient's full name.
    # This assumes Appointment.patient_name stores the same name.
    full_name = (
        user_profile.first_name + ' ' + user_profile.last_name
    )

    appointments = Appointment.objects.filter(
        patient_name__iexact=full_name
    ).select_related('doctor').order_by('-appointment_date')

    return render(request, 'user_profile.html', {
        'user_profile': user_profile,
        'appointments': appointments
    })
