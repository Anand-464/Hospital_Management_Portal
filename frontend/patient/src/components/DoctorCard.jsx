
import { Link } from "react-router-dom";

function DoctorCard({ doctor }) {
    return (
        <div className="doctor-card">

            <div className="doctor-card-top">
                <div className="doctor-avatar">
                    <i className="fa-solid fa-user-doctor"></i>
                </div>

                <span className="doctor-specialty-badge">
                    {doctor.specialization || "General"}
                </span>
            </div>

            <div className="doctor-card-body">

                <h3>{doctor.name}</h3>

                <p className="doctor-specialty">
                    {doctor.specialization || "Specialization not available"}
                </p>

                {doctor.qualification && (
                    <div className="doctor-detail">
                        <i className="fa-solid fa-graduation-cap"></i>
                        <span>{doctor.qualification}</span>
                    </div>
                )}

                {doctor.experience !== undefined &&
                    doctor.experience !== null && (
                        <div className="doctor-detail">
                            <i className="fa-solid fa-briefcase"></i>
                            <span>
                                {doctor.experience} years of experience
                            </span>
                        </div>
                    )}

                {doctor.consultation_fee !== undefined &&
                    doctor.consultation_fee !== null && (
                        <div className="doctor-fee">
                            <span>Consultation Fee</span>
                            <strong>₹{doctor.consultation_fee}</strong>
                        </div>
                    )}

                <Link
                    to={`/doctors/${doctor.id}`}
                    className="doctor-details-btn"
                >
                    View Details
                    <i className="fa-solid fa-arrow-right"></i>
                </Link>

            </div>
        </div>
    );
}

export default DoctorCard;
