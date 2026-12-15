
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import "../styles/Booking.css";

const API_URL = "http://127.0.0.1:8000/api";

// Available appointment time slots
const TIME_SLOTS = [
    "09:00", "09:30",
    "10:00", "10:30",
    "11:00", "11:30",
    "12:00", "12:30",
    "13:00", "13:30",
    "14:00", "14:30",
    "15:00", "15:30",
    "16:00", "16:30"
];

function formatTime(time) {
    const [hour, minute] = time.split(":");
    const hourNumber = Number(hour);
    const period = hourNumber >= 12 ? "PM" : "AM";
    const displayHour = hourNumber % 12 || 12;

    return `${displayHour}:${minute} ${period}`;
}

function Booking() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = useSelector((state) => state.auth.token) ||
        localStorage.getItem("token");

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState(
        searchParams.get("doctor") || ""
    );
    const [appointmentDate, setAppointmentDate] = useState("");
    const [visitingTime, setVisitingTime] = useState("");

    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const [success, setSuccess] = useState(false);

    // Load doctors
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await axios.get(`${API_URL}/doctors/`);

                const doctorData = Array.isArray(response.data)
                    ? response.data
                    : response.data.results || [];

                setDoctors(doctorData);
            } catch (err) {
                console.error("Error loading doctors:", err);
                setError("Unable to load doctors. Please try again.");
            } finally {
                setLoadingDoctors(false);
            }
        };

        fetchDoctors();
    }, []);

    // Today's date in YYYY-MM-DD format
    const today = new Date();
    const minDate =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    // Book appointment
    const handleBooking = async (e) => {
        e.preventDefault();

        setError("");

        if (!token) {
            setError("Please log in before booking an appointment.");
            return;
        }

        if (!doctorId || !appointmentDate || !visitingTime) {
            setError("Please fill in all the required fields.");
            return;
        }

        if (appointmentDate < minDate) {
            setError("Please select today or a future date.");
            return;
        }

        // Prevent Sunday appointments
        const selectedDate = new Date(`${appointmentDate}T00:00:00`);

        if (selectedDate.getDay() === 0) {
            setError("Sundays are holidays. Please select another date.");
            return;
        }

        try {
            setSubmitting(true);

            await axios.post(
                `${API_URL}/appointments/`,
                {
                    doctor_id: Number(doctorId),
                    appointment_date: appointmentDate,
                    visiting_time: visitingTime
                },
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            );

            // Show success popup
            setSuccess(true);

            // Redirect after popup fades away
            setTimeout(() => {
                navigate("/appointments");
            }, 2500);

        } catch (err) {
            console.error("Booking error:", err);

            const responseData = err.response?.data;

            let errorMessage = "Unable to book appointment. Please try again.";

            if (typeof responseData === "string") {
                errorMessage = responseData;
            } else if (responseData) {
                errorMessage =
                    responseData.error ||
                    responseData.detail ||
                    Object.values(responseData).flat().join(" ") ||
                    errorMessage;
            }

            setError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const selectedDoctor = doctors.find(
        (doctor) => String(doctor.id) === String(doctorId)
    );

    return (
        <div className="booking-page">

            <div className="booking-container">

                {/* Heading */}
                <div className="booking-heading">
                    <span className="booking-label">MEDICARE APPOINTMENTS</span>
                    <h1>Book Your Appointment</h1>
                    <p>
                        Schedule a consultation with our experienced doctors.
                    </p>
                </div>

                {/* Booking Form */}
                <div className="booking-card">

                    <div className="booking-card-header">
                        <div className="booking-header-icon">
                            <i className="fa-solid fa-calendar-check"></i>
                        </div>

                        <div>
                            <h2>Appointment Details</h2>
                            <p>Enter your preferred consultation details.</p>
                        </div>
                    </div>

                    <form onSubmit={handleBooking}>

                        {/* Doctor Selection */}
                        <div className="booking-form-group">
                            <label htmlFor="doctor">
                                Select Doctor
                            </label>

                            <div className="booking-input-wrapper">
                                <i className="fa-solid fa-user-doctor"></i>

                                <select
                                    id="doctor"
                                    className="booking-select"
                                    value={doctorId}
                                    onChange={(e) => setDoctorId(e.target.value)}
                                    required
                                    disabled={loadingDoctors}
                                >
                                    <option value="">
                                        {loadingDoctors
                                            ? "Loading doctors..."
                                            : "Choose a doctor"}
                                    </option>

                                    {doctors.map((doctor) => (
                                        <option
                                            key={doctor.id}
                                            value={doctor.id}
                                        >
                                            {doctor.name} - {doctor.specialization}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Selected Doctor Preview */}
                        {selectedDoctor && (
                            <div className="booking-doctor-preview">
                                <div className="booking-doctor-icon">
                                    <i className="fa-solid fa-user-doctor"></i>
                                </div>

                                <div>
                                    <h3>{selectedDoctor.name}</h3>
                                    <p>{selectedDoctor.specialization}</p>
                                    <span>
                                        {selectedDoctor.qualification || ""}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Date and Time */}
                        <div className="booking-fields-row">

                            <div className="booking-form-group">
                                <label htmlFor="appointmentDate">
                                    Appointment Date
                                </label>

                                <div className="booking-input-wrapper">
                                    <i className="fa-solid fa-calendar"></i>

                                    <input
                                        type="date"
                                        id="appointmentDate"
                                        min={minDate}
                                        value={appointmentDate}
                                        onChange={(e) =>
                                            setAppointmentDate(e.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <small className="booking-field-hint">
                                    Sundays are holidays.
                                </small>
                            </div>

                            <div className="booking-form-group">
                                <label htmlFor="visitingTime">
                                    Visiting Time
                                </label>

                                <div className="booking-input-wrapper">
                                    <i className="fa-solid fa-clock"></i>

                                    <select
                                        id="visitingTime"
                                        className="booking-time-select"
                                        value={visitingTime}
                                        onChange={(e) =>
                                            setVisitingTime(e.target.value)
                                        }
                                        required
                                    >
                                        <option value="">
                                            Select a time slot
                                        </option>

                                        {TIME_SLOTS.map((time) => (
                                            <option key={time} value={time}>
                                                {formatTime(time)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="booking-error">
                                <i className="fa-solid fa-circle-exclamation"></i>
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            className="booking-submit-btn"
                            disabled={submitting || loadingDoctors || success}
                        >
                            {submitting ? (
                                <>
                                    <span className="booking-button-spinner"></span>
                                    Booking...
                                </>
                            ) : (
                                <>
                                    Confirm Appointment
                                    <i className="fa-solid fa-arrow-right"></i>
                                </>
                            )}
                        </button>

                        <p className="booking-note">
                            <i className="fa-solid fa-shield-heart"></i>
                            Your appointment details are securely submitted.
                        </p>

                    </form>
                </div>
            </div>

            {/* Success Popup */}
            {success && (
                <div className="booking-success-overlay">
                    <div className="booking-success-popup">
                        <div className="booking-success-icon">
                            <i className="fa-solid fa-check"></i>
                        </div>

                        <h2>Booked Successfully!</h2>

                        <p>
                            Your appointment has been booked successfully.
                        </p>

                        <span>Redirecting to your appointments...</span>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Booking;
