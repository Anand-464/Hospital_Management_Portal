from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .serializers import RegisterSerializer, LoginSerializer
from rest_framework.authtoken.models import Token

from rest_framework.decorators import ( api_view, permission_classes)

from rest_framework.permissions import IsAuthenticated

from doctor.models import Doctor
from .serializers import DoctorSerializer

from django.shortcuts import get_object_or_404

from appointment.models import Appointment

from .serializers import (
    AppointmentSerializer,
    AppointmentCreateSerializer,
    ProfileSerializer,
    ChangePasswordSerializer
)


@api_view(["POST"])
def register(request):

    serializer = RegisterSerializer(
        data=request.data
    )

    if serializer.is_valid():

        serializer.save()

        return Response(
            {
                "message":
                    "Registration successful."
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
    
    
    
@api_view(["POST"])
def login(request):

    serializer = LoginSerializer(
        data=request.data
    )

    if not serializer.is_valid():

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    user = serializer.validated_data["user"]

    token, created = Token.objects.get_or_create(
        user=user
    )

    return Response(
        {
            "token": token.key
        },
        status=status.HTTP_200_OK
    )



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):

    request.auth.delete()

    return Response(
        {
            "message": "Logout successful."
        },
        status=status.HTTP_200_OK
    )
    
    
    
@api_view(["GET"])
def doctor_list(request):

    doctors = Doctor.objects.filter(
        is_active=True
    )

    serializer = DoctorSerializer(
        doctors,
        many=True
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )
    
    
    
@api_view(["GET"])
def doctor_detail(request, id):

    doctor = get_object_or_404(
        Doctor,
        id=id,
        is_active=True
    )

    serializer = DoctorSerializer(
        doctor
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )
    
    
    

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def appointments(request):

    if request.method == "GET":

        appointments = Appointment.objects.filter(
            user=request.user
        ).select_related(
            'doctor'
        ).order_by(
            "appointment_date",
            "visiting_time"
        )

        serializer = AppointmentSerializer(
            appointments,
            many=True
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    serializer = AppointmentCreateSerializer(
        data=request.data,
        context={"request": request}
    )

    if not serializer.is_valid():

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    appointment = serializer.save()

    response_serializer = AppointmentSerializer(
        appointment
    )

    return Response(
        response_serializer.data,
        status=status.HTTP_201_CREATED
    )
    
    
    
    

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def cancel_appointment(request, id):

    appointment = get_object_or_404(
        Appointment,
        id=id,
        user=request.user
    )

    if appointment.status != "Upcoming":

        return Response(
            {
                "error":
                    "This appointment cannot be cancelled."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    appointment.status = "Cancelled"
    appointment.save()

    return Response(
        status=status.HTTP_204_NO_CONTENT
    )
    
    
    
@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def profile(request):

    if request.method == "GET":

        profile = request.user.userprofile

        serializer = ProfileSerializer(
            profile
        )

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    if request.method == "PUT":

        profile = request.user.userprofile

        serializer = ProfileSerializer(
            profile,
            data=request.data
        )

        if not serializer.is_valid():

            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer.save()

        return Response(
            {
                "message":
                    "Profile updated successfully."
            },
            status=status.HTTP_200_OK
        )
        
        
        
        
@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def change_password(request):

    serializer = ChangePasswordSerializer(
        data=request.data,
        context={
            "request": request
        }
    )

    if not serializer.is_valid():

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    user = request.user

    user.set_password(
        serializer.validated_data[
            "new_password"
        ]
    )

    user.save()

    return Response(
        {
            "message":
                "Password updated successfully."
        },
        status=status.HTTP_200_OK
    )