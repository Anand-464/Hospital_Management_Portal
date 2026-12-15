
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import "../styles/DoctorDetails.css";

function DoctorDetails() {
    const { id } = useParams();

    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch the selected doctor's details
    useEffect(() => {
        const loadDoctor = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await axios.get(
                    `http://127.0.0.1:8000/api/doctors/${id}/`
                );

                setDoctor(response.data);
            } catch (err) {
                console.error("Error loading doctor:", err);
                setError("Unable to load doctor details. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadDoctor();
    }, [id]);

    // Loading state
    if (loading) {
        return (
            <div className="doctor-details-loading">
                <div className="doctor-details-spinner"></div>
                <p>Loading doctor details...</p>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="doctor-details-message">
                <i className="fa-solid fa-circle-exclamation"></i>
                <h3>Something went wrong</h3>
                <p>{error}</p>
                <Link to="/doctors" className="doctor-back-btn">
                    Back to Doctors
                </Link>
            </div>
        );
    }

    // Doctor not found
    if (!doctor) {
        return (
            <div className="doctor-details-message">
                <i className="fa-solid fa-user-doctor"></i>
                <h3>Doctor Not Found</h3>
                <p>The requested doctor could not be found.</p>
                <Link to="/doctors" className="doctor-back-btn">
                    Back to Doctors
                </Link>
            </div>
        );
    }

    return (
        <div className="doctor-details-page">

            {/* Back Button */}
            <Link to="/doctors" className="doctor-back-link">
                <i className="fa-solid fa-arrow-left"></i>
                Back to Doctors
            </Link>

            {/* Doctor Profile */}
            <div className="doctor-profile">

                {/* Profile Header */}
                <div className="doctor-profile-header">

                    <div className="doctor-profile-avatar">
                        <i className="fa-solid fa-user-doctor"></i>
                    </div>

                    <div className="doctor-profile-heading">
                        <span className="doctor-profile-label">
                            DOCTOR PROFILE
                        </span>

                        <h1>{doctor.name}</h1>

                        <p>{doctor.specialization}</p>

                        {doctor.qualification && (
                            <span className="doctor-profile-qualification">
                                <i className="fa-solid fa-graduation-cap"></i>
                                {doctor.qualification}
                            </span>
                        )}
                    </div>

                </div>

                {/* Profile Information */}
                <div className="doctor-profile-content">

                    <div className="doctor-profile-section">
                        <h2>
                            <i className="fa-solid fa-user"></i>
                            About Doctor
                        </h2>

                        <p>
                            {doctor.about ||
                                "Information about this doctor is not currently available."}
                        </p>
                    </div>

                    <div className="doctor-profile-section">
                        <h2>
                            <i className="fa-solid fa-circle-info"></i>
                            Professional Information
                        </h2>

                        <div className="doctor-info-grid">

                            <div className="doctor-info-item">
                                <span>Specialization</span>
                                <strong>
                                    {doctor.specialization || "Not available"}
                                </strong>
                            </div>

                            <div className="doctor-info-item">
                                <span>Qualification</span>
                                <strong>
                                    {doctor.qualification || "Not available"}
                                </strong>
                            </div>

                            <div className="doctor-info-item">
                                <span>Experience</span>
                                <strong>
                                    {doctor.experience ?? "Not available"}
                                    {doctor.experience !== null &&
                                        doctor.experience !== undefined
                                        ? " years"
                                        : ""}
                                </strong>
                            </div>

                            <div className="doctor-info-item">
                                <span>Consultation Fee</span>
                                <strong className="doctor-consultation-fee">
                                    {doctor.consultation_fee !== null &&
                                        doctor.consultation_fee !== undefined
                                        ? `₹${doctor.consultation_fee}`
                                        : "Not available"}
                                </strong>
                            </div>

                        </div>
                    </div>

                    {/* Contact Information */}
                    {(doctor.phone || doctor.email) && (
                        <div className="doctor-profile-section">
                            <h2>
                                <i className="fa-solid fa-address-card"></i>
                                Contact Information
                            </h2>

                            <div className="doctor-contact-list">

                                {doctor.phone && (
                                    <div className="doctor-contact-item">
                                        <i className="fa-solid fa-phone"></i>
                                        <span>{doctor.phone}</span>
                                    </div>
                                )}

                                {doctor.email && (
                                    <div className="doctor-contact-item">
                                        <i className="fa-solid fa-envelope"></i>
                                        <span>{doctor.email}</span>
                                    </div>
                                )}

                            </div>
                        </div>
                    )}

                    {/* Booking Section */}
                    <div className="doctor-booking-section">
                        <div>
                            <h2>Need a Consultation?</h2>
                            <p>
                                Book an appointment with {doctor.name}
                                {" "}and take the next step towards better health.
                            </p>
                        </div>

                        <Link
                            to={`/book-appointment?doctor=${doctor.id}`}
                            className="doctor-book-btn"
                        >
                            Book Appointment
                            <i className="fa-solid fa-arrow-right"></i>
                        </Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default DoctorDetails;
