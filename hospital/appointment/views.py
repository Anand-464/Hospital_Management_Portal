
from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.db.models import Q
from .models import Appointment
from django.utils import timezone


@login_required(login_url="admin_login")
def all_appointments(request):

    today = timezone.localdate().strftime("%d/%m/%Y")

    appointments = Appointment.objects.select_related(
        'doctor'
    ).order_by('-appointment_date', '-visiting_time')

    # Get date and search values from the filter form
    selected_date = request.GET.get('date', '')
    search_query = request.GET.get('search', '')

    # Filter appointments by date
    if selected_date:
        appointments = appointments.filter(
            appointment_date=selected_date
        )

    # Search by patient name or doctor name
    if search_query:
        appointments = appointments.filter(
            Q(patient_name__icontains=search_query) |
            Q(doctor__name__icontains=search_query)
        )

    return render(request, 'appointments.html', {
        'appointments': appointments,
        'today': today,
        'selected_date': selected_date,
        'search_query': search_query
    })
