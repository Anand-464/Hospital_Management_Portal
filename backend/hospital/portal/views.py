from django.shortcuts import render, redirect
from django.contrib.auth import authenticate
from django.contrib.auth import login 
from django.contrib.auth import logout 
from django.contrib.auth.decorators import login_required
from django.utils import timezone
from appointment.models import Appointment
from django.views.decorators.http import require_POST
from django.db.models import Count, Q, Sum
from doctor.models import Doctor
from django.contrib import messages


@login_required(login_url="admin_login")
def home(request):

# Fetch the first 6 doctors from the database
    doctors = Doctor.objects.all().order_by('id')[:6]

    # Get today's date dynamically
    today = timezone.localdate().strftime("%d/%m/%Y")

    context = {
        'doctors': doctors,
        'today': today
    }

    return render(request, 'home.html', context)



def admin_login(request):

    if request.method == 'POST':

        email = request.POST.get('email')
        password = request.POST.get('password')

        # Authenticate user
        user = authenticate(
            request,
            username=email,
            password=password
        )

        if user is not None:

            # Allow only superusers
            if user.is_superuser:

                login(request, user)

                return redirect('home')

            else:
                messages.error(
                    request,
                    "Access Denied! Only administrators can login."
                )

        else:
            messages.error(
                request,
                "Invalid email or password."
            )

    return render(request, 'login.html')


@login_required(login_url="admin_login")
@require_POST
def admin_logout(request):

    logout(request)

    return redirect("admin_login")


@login_required(login_url="admin_login")
def dashboard(request):

    # -----------------------------------------
    # 1. GET TODAY'S DATE
    # -----------------------------------------
    today = timezone.localdate()

    current_year = today.year
    current_month = today.month

    # -----------------------------------------
    # 2. FIND PREVIOUS MONTH
    # -----------------------------------------
    if current_month == 1:
        previous_month = 12
        previous_year = current_year - 1
    else:
        previous_month = current_month - 1
        previous_year = current_year

    # -----------------------------------------
    # 3. DOCTOR STATISTICS
    # -----------------------------------------
    total_doctors = Doctor.objects.count()

    current_new_doctors = Doctor.objects.filter(
        created_at__year=current_year,
        created_at__month=current_month
    ).count()

    previous_new_doctors = Doctor.objects.filter(
        created_at__year=previous_year,
        created_at__month=previous_month
    ).count()

    # -----------------------------------------
    # 4. CURRENT MONTH APPOINTMENT STATISTICS
    # -----------------------------------------
    current_appointments = Appointment.objects.filter(
        appointment_date__year=current_year,
        appointment_date__month=current_month
    )

    current_stats = current_appointments.aggregate(
        total=Count('id'),
        completed=Count('id', filter=Q(status='Done')),
        cancelled=Count('id', filter=Q(status='Cancelled')),
        upcoming=Count('id', filter=Q(status='Upcoming'))
    )

    # -----------------------------------------
    # 5. PREVIOUS MONTH APPOINTMENT STATISTICS
    # -----------------------------------------
    previous_appointments = Appointment.objects.filter(
        appointment_date__year=previous_year,
        appointment_date__month=previous_month
    )

    previous_stats = previous_appointments.aggregate(
        total=Count('id'),
        completed=Count('id', filter=Q(status='Done')),
        cancelled=Count('id', filter=Q(status='Cancelled')),
        upcoming=Count('id', filter=Q(status='Upcoming'))
    )

    # -----------------------------------------
    # 6. NEW BOOKINGS
    # -----------------------------------------
    current_new_bookings = Appointment.objects.filter(
        created_at__year=current_year,
        created_at__month=current_month
    ).count()

    previous_new_bookings = Appointment.objects.filter(
        created_at__year=previous_year,
        created_at__month=previous_month
    ).count()

    # -----------------------------------------
    # 7. APPOINTMENTS COMPLETED TODAY
    # -----------------------------------------
    appointments_done_today = Appointment.objects.filter(
        appointment_date=today,
        status='Done'
    ).count()

    # -----------------------------------------
    # 8. ESTIMATED REVENUE
    # -----------------------------------------
    revenue_result = current_appointments.filter(
        status='Done'
    ).aggregate(
        revenue=Sum('doctor__consultation_fee')
    )

    estimated_revenue = revenue_result['revenue'] or 0

    # -----------------------------------------
    # 9. PATIENT COUNTS
    # -----------------------------------------
    current_patients = current_appointments.values(
        'patient_name'
    ).distinct().count()

    previous_patients = previous_appointments.values(
        'patient_name'
    ).distinct().count()

    # -----------------------------------------
    # 10. PERCENTAGE GROWTH CALCULATION
    # -----------------------------------------
    def calculate_growth(current, previous):

        if previous == 0:
            if current == 0:
                return 0
            return 100

        return round(
            ((current - previous) / previous) * 100, 1
        )

    appointment_growth = calculate_growth(
        current_stats['total'],
        previous_stats['total']
    )

    patient_growth = calculate_growth(
        current_patients,
        previous_patients
    )

    doctor_growth = calculate_growth(
        current_new_doctors,
        previous_new_doctors
    )

    # -----------------------------------------
    # 11. APPOINTMENT COMPLETION RATE
    # -----------------------------------------
    if current_stats['total'] > 0:
        completion_rate = round(
            (current_stats['completed'] /
             current_stats['total']) * 100, 1
        )
    else:
        completion_rate = 0

    # -----------------------------------------
    # 12. CHART DATA
    # -----------------------------------------
    chart_labels = [
        'Total Appointments',
        'Completed',
        'Cancelled',
        'Upcoming',
        'New Bookings'
    ]

    previous_month_data = [
        previous_stats['total'],
        previous_stats['completed'],
        previous_stats['cancelled'],
        previous_stats['upcoming'],
        previous_new_bookings
    ]

    current_month_data = [
        current_stats['total'],
        current_stats['completed'],
        current_stats['cancelled'],
        current_stats['upcoming'],
        current_new_bookings
    ]

    # -----------------------------------------
    # 13. SEND DATA TO DASHBOARD
    # -----------------------------------------
    context = {

        'total_doctors': total_doctors,
        'appointments_done_today': appointments_done_today,

        'estimated_revenue': estimated_revenue,
        'appointment_growth': appointment_growth,
        'patient_growth': patient_growth,
        'doctor_growth': doctor_growth,
        'completion_rate': completion_rate,

        'chart_labels': chart_labels,
        'previous_month_data': previous_month_data,
        'current_month_data': current_month_data,

        'previous_month_name': timezone.datetime(
            previous_year, previous_month, 1
        ).strftime('%B %Y'),

        'current_month_name': timezone.datetime(
            current_year, current_month, 1
        ).strftime('%B %Y'),
    }

    return render(request, 'dashboard.html', context)