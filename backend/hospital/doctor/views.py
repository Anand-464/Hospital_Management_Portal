
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Count, Q
from django.utils import timezone
from django.views.decorators.http import require_POST

from .models import Doctor
from .forms import DoctorForm


# ADD DOCTOR
@login_required(login_url="admin_login")
def add_doctor(request):

    if request.method == "POST":
        form = DoctorForm(request.POST)

        if form.is_valid():
            form.save()
            messages.success(request, "Doctor added successfully!")
            return redirect("home")

    else:
        form = DoctorForm()

    return render(request, "add_doc.html", {"form": form})


# ALL DOCTORS
@login_required(login_url="admin_login")
def all_doctors(request):

    today = timezone.localdate()

    doctors = Doctor.objects.annotate(
        monthly_appointments=Count(
            'appointments',
            filter=Q(
                appointments__appointment_date__month=today.month,
                appointments__appointment_date__year=today.year
            )
        )
    ).order_by('-monthly_appointments')

    return render(request, 'view_doc.html', {
        'doctors': doctors
    })


# EDIT DOCTOR
@login_required(login_url="admin_login")
def edit_doctor(request, id):

    doctor = get_object_or_404(Doctor, id=id)

    if request.method == "POST":

        form = DoctorForm(
            request.POST,
            instance=doctor
        )

        if form.is_valid():
            form.save()
            messages.success(request, "Doctor updated successfully!")
            return redirect("home")

    else:
        form = DoctorForm(instance=doctor)

    return render(
        request,
        "edit_doc.html",
        {
            "form": form,
            "doctor": doctor
        }
    )


# DELETE DOCTOR
@login_required(login_url="admin_login")
@require_POST
def delete_doctor(request, doctor_id):

    doctor = get_object_or_404(Doctor, id=doctor_id)

    try:
        doctor.delete()
        messages.success(request, 'Doctor deleted successfully!')

    except Exception:
        messages.error(
            request,
            'Cannot delete this doctor because appointments are linked to them.'
        )

    return redirect('home')