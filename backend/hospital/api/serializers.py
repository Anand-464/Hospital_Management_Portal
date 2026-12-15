from django.contrib.auth.models import User
from rest_framework import serializers
from user.models import UserProfile
from django.contrib.auth import authenticate
from doctor.models import Doctor

from rest_framework import serializers
from appointment.models import Appointment



class RegisterSerializer(serializers.Serializer):

    first_name = serializers.CharField()

    last_name = serializers.CharField()

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True
    )

    phone_number = serializers.CharField()

    date_of_birth = serializers.DateField()

    gender = serializers.CharField()

    address = serializers.CharField()
    
    
    def validate_email(self, value):

        if User.objects.filter(
            email=value
        ).exists():

            raise serializers.ValidationError(
                "A user with this email already exists."
            )
        return value


    def create(self, validated_data):

        user = User.objects.create_user(

            username=validated_data["email"],

            email=validated_data["email"],

            password=validated_data["password"]

        )

        UserProfile.objects.create(

            user=user,

            first_name=validated_data["first_name"],

            last_name=validated_data["last_name"],

            phone_number=validated_data["phone_number"],

            date_of_birth=validated_data["date_of_birth"],

            gender=validated_data["gender"],

            address=validated_data["address"],

            role="Patient"
        )
        return user
    
    
class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True
    )

    def validate(self, data):

        user = authenticate(

            username=data["email"],

            password=data["password"]

        )

        if user is None:

            raise serializers.ValidationError(
                "Invalid email or password."
            )

        data["user"] = user

        return data
    
    
    

class DoctorSerializer(
    serializers.ModelSerializer
):

    class Meta:

        model = Doctor

        fields = [
            "id",
            "name",
            "specialization",
            "qualification",
            "experience",
            "consultation_fee",
        ]
        
        
        

class AppointmentSerializer(
    serializers.ModelSerializer
):

    doctor = DoctorSerializer(
        read_only=True
    )

    class Meta:

        model = Appointment

        fields = [
            "id",
            "doctor",
            "appointment_date",
            "visiting_time",
            "status",
        ]
        
        
        

class AppointmentCreateSerializer(serializers.Serializer):

    doctor_id = serializers.IntegerField()
    appointment_date = serializers.DateField()
    visiting_time = serializers.TimeField()

    def validate_doctor_id(self, value):

        if not Doctor.objects.filter(
            id=value,
            is_active=True
        ).exists():

            raise serializers.ValidationError(
                "Doctor not found."
            )

        return value

    def validate(self, data):

        exists = Appointment.objects.filter(
            doctor_id=data["doctor_id"],
            appointment_date=data["appointment_date"],
            visiting_time=data["visiting_time"],
            status="Upcoming"
        ).exists()

        if exists:
            raise serializers.ValidationError(
                "The selected time slot is not available."
            )

        return data

    def create(self, validated_data):

        request = self.context["request"]

        user = request.user

        profile = UserProfile.objects.get(user=user)

        patient_name = (
            profile.first_name + " " + profile.last_name
        )

        appointment = Appointment.objects.create(
            user=user,
            patient_name=patient_name,
            doctor_id=validated_data["doctor_id"],
            appointment_date=validated_data["appointment_date"],
            visiting_time=validated_data["visiting_time"]
        )

        return appointment
    
    
    

class ProfileSerializer(
    serializers.ModelSerializer
):

    email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    class Meta:

        model = UserProfile

        fields = [
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "date_of_birth",
            "gender",
            "address",
        ]
        
        
        
        
    
class ChangePasswordSerializer(
    serializers.Serializer
):

    current_password = serializers.CharField(
        write_only=True
    )

    new_password = serializers.CharField(
        write_only=True
    )

    def validate(self, data):

        user = self.context["request"].user

        if not user.check_password(
            data["current_password"]
        ):

            raise serializers.ValidationError(
                {
                    "current_password":
                        "Current password is incorrect."
                }
            )

        if (
            data["current_password"]
            == data["new_password"]
        ):

            raise serializers.ValidationError(
                {
                    "new_password":
                        "New password must be different."
                }
            )

        return data
