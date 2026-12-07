from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.db.models import Count

from django.http import HttpResponse
from django.template.loader import render_to_string

from doctor.models import Doctor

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