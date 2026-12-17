
from datetime import datetime

from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.db.models import Count, Q
from django.http import HttpResponse
from django.template.loader import render_to_string
from django.utils import timezone
from django.utils.dateparse import parse_date

from doctor.models import Doctor
from appointment.models import Appointment

from xhtml2pdf import pisa


@login_required(login_url="admin_login")
def reports_home(request):
    return render(request, 'report_home.html')


@login_required(login_url="admin_login")
def popular_doctors(request):
    doctors = Doctor.objects.annotate(
        total_bookings=Count('appointments')
    ).order_by('-total_bookings')

    return render(
        request,
        'popular_doctors.html',
        {'doctors': doctors}
    )


@login_required(login_url="admin_login")
def popular_doctors_pdf(request):
    doctors = Doctor.objects.annotate(
        total_bookings=Count('appointments')
    ).order_by('-total_bookings')

    html = render_to_string(
        'popular_doctors_pdf.html',
        {'doctors': doctors}
    )

    response = HttpResponse(content_type='application/pdf')
    response['Content-Disposition'] = (
        'attachment; filename="popular_doctors_report.pdf"'
    )

    pisa.CreatePDF(html, dest=response)
    return response


# ==========================================
# MONTHLY APPOINTMENT REPORT FILTERING
# ==========================================

def get_monthly_appointment_data(request):

    appointments = Appointment.objects.select_related(
        'doctor'
    ).all()

    selected_month = request.GET.get('month', '').strip()
    date_from = request.GET.get('date_from', '').strip()
    date_to = request.GET.get('date_to', '').strip()
    search_query = request.GET.get('search', '').strip()

    errors = []

    if selected_month:
        try:
            month_date = datetime.strptime(
                selected_month, '%Y-%m'
            ).date()

            appointments = appointments.filter(
                appointment_date__year=month_date.year,
                appointment_date__month=month_date.month
            )

        except ValueError:
            errors.append("Please select a valid month.")

    if date_from or date_to:

        if not date_from or not date_to:
            errors.append(
                "Please select both the starting date and ending date."
            )

        else:
            start_date = parse_date(date_from)
            end_date = parse_date(date_to)

            if not start_date or not end_date:
                errors.append("Please enter valid dates.")

            elif start_date > end_date:
                errors.append(
                    "The starting date cannot be later than the ending date."
                )

            else:
                appointments = appointments.filter(
                    appointment_date__range=(start_date, end_date)
                )

    if search_query:
        appointments = appointments.filter(
            Q(patient_name__icontains=search_query) |
            Q(doctor__name__icontains=search_query)
        )

    appointments = appointments.order_by(
        '-appointment_date',
        'visiting_time'
    )

    return {
        'appointments': appointments,
        'selected_month': selected_month,
        'date_from': date_from,
        'date_to': date_to,
        'search_query': search_query,
        'errors': errors,
        'total_appointments': appointments.count(),
    }


# ==========================================
# MONTHLY APPOINTMENT REPORT PAGE
# ==========================================

@login_required(login_url="admin_login")
def monthly_appointments(request):

    context = get_monthly_appointment_data(request)

    return render(
        request,
        'monthly_appointments.html',
        context
    )


# ==========================================
# MONTHLY APPOINTMENT REPORT PDF
# ==========================================

@login_required(login_url="admin_login")
def monthly_appointments_pdf(request):

    context = get_monthly_appointment_data(request)

    if context['errors']:
        return render(
            request,
            'monthly_appointments.html',
            context
        )

    html = render_to_string(
        'monthly_appointments_pdf.html',
        context
    )

    response = HttpResponse(content_type='application/pdf')

    response['Content-Disposition'] = (
        'attachment; filename="monthly_appointments_report.pdf"'
    )

    pisa_status = pisa.CreatePDF(
        html,
        dest=response
    )

    if pisa_status.err:
        return HttpResponse(
            'There was an error generating the PDF.',
            status=500
        )

    return response


# ==========================================
# APPOINTMENT STATUS SUMMARY
# ==========================================

@login_required(login_url="admin_login")
def appointment_status_summary(request):

    today = timezone.localdate()

    # Get filter values
    selected_month = request.GET.get('month', '').strip()
    date_from = request.GET.get('date_from', '').strip()
    date_to = request.GET.get('date_to', '').strip()

    selected_status = request.GET.get(
        'status', 'Upcoming'
    ).strip()

    # Allow only valid appointment statuses
    valid_statuses = ['Upcoming', 'Done', 'Cancelled']

    if selected_status not in valid_statuses:
        selected_status = 'Upcoming'

    errors = []

    # Start with all appointments
    appointments = Appointment.objects.select_related(
        'doctor'
    ).all()

    # --------------------------------------
    # DEFAULT CURRENT MONTH
    # --------------------------------------

    if not selected_month and not date_from and not date_to:

        appointments = appointments.filter(
            appointment_date__year=today.year,
            appointment_date__month=today.month
        )

        selected_month = today.strftime('%Y-%m')

    # --------------------------------------
    # MONTH FILTER
    # --------------------------------------

    elif selected_month:

        try:
            month_date = datetime.strptime(
                selected_month, '%Y-%m'
            ).date()

            appointments = appointments.filter(
                appointment_date__year=month_date.year,
                appointment_date__month=month_date.month
            )

        except ValueError:
            errors.append("Please select a valid month.")

    # --------------------------------------
    # DATE RANGE FILTER
    # --------------------------------------

    if date_from or date_to:

        if not date_from or not date_to:
            errors.append(
                "Please select both the starting date and ending date."
            )

        else:
            start_date = parse_date(date_from)
            end_date = parse_date(date_to)

            if not start_date or not end_date:
                errors.append("Please enter valid dates.")

            elif start_date > end_date:
                errors.append(
                    "The starting date cannot be later than the ending date."
                )

            else:
                appointments = appointments.filter(
                    appointment_date__range=(start_date, end_date)
                )

    # --------------------------------------
    # GET COUNTS FOR ALL THREE STATUSES
    # --------------------------------------

    status_counts = appointments.aggregate(
        upcoming_count=Count(
            'id',
            filter=Q(status='Upcoming')
        ),
        done_count=Count(
            'id',
            filter=Q(status='Done')
        ),
        cancelled_count=Count(
            'id',
            filter=Q(status='Cancelled')
        )
    )

    # --------------------------------------
    # DISPLAY SELECTED STATUS
    # --------------------------------------

    filtered_appointments = appointments.filter(
        status=selected_status
    ).order_by(
        'appointment_date',
        'visiting_time'
    )

    context = {
        'appointments': filtered_appointments,
        'selected_status': selected_status,

        'upcoming_count': status_counts['upcoming_count'],
        'done_count': status_counts['done_count'],
        'cancelled_count': status_counts['cancelled_count'],

        'total_appointments': appointments.count(),

        'selected_month': selected_month,
        'date_from': date_from,
        'date_to': date_to,

        'errors': errors,
    }

    return render(
        request,
        'appointment_status_summary.html',
        context
    )
