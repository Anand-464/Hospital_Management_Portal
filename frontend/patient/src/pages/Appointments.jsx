
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import "../styles/Appointments.css";

const API_URL = "http://127.0.0.1:8000/api";
const ITEMS_PER_PAGE = 2;

function Appointments() {

    const token = useSelector(
        (state) => state.auth.token
    ) || localStorage.getItem("token");

    const [profile, setProfile] = useState(null);
    const [appointments, setAppointments] = useState([]);

    const [activeTab, setActiveTab] = useState("Booked");

    const [currentPage, setCurrentPage] = useState({
        Booked: 1,
        Cancelled: 1,
        Done: 1
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Cancellation popup states
    const [selectedAppointment, setSelectedAppointment] = useState(null);
    const [modalPhase, setModalPhase] = useState("confirm");
    const [modalError, setModalError] = useState("");
    const [cancelling, setCancelling] = useState(false);

    // Fetch profile and appointments
    useEffect(() => {

        const fetchData = async () => {

            if (!token) {
                setError("Please log in to view your appointments.");
                setLoading(false);
                return;
            }

            try {

                setLoading(true);
                setError("");

                const config = {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                };

                const [profileResponse, appointmentResponse] =
                    await Promise.all([
                        axios.get(`${API_URL}/profile/`, config),
                        axios.get(`${API_URL}/appointments/`, config)
                    ]);

                setProfile(profileResponse.data);
                setAppointments(appointmentResponse.data);

            } catch (err) {

                console.error("Error fetching appointment data:", err);

                setError(
                    err.response?.data?.detail ||
                    "Unable to load your appointments. Please try again."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchData();

    }, [token]);

    // Get the logged-in patient's name
    const username = profile
        ? `${profile.first_name} ${profile.last_name}`.trim()
        : "";

    // Separate appointments according to their status
    const filteredAppointments = useMemo(() => {

        return appointments.filter((appointment) => {

            if (activeTab === "Booked") {
                return appointment.status === "Upcoming";
            }

            if (activeTab === "Cancelled") {
                return appointment.status === "Cancelled";
            }

            if (activeTab === "Done") {
                return appointment.status === "Done";
            }

            return false;

        });

    }, [appointments, activeTab]);

    // Calculate pagination
    const totalPages = Math.ceil(
        filteredAppointments.length / ITEMS_PER_PAGE
    );

    const startIndex = (currentPage[activeTab] - 1) * ITEMS_PER_PAGE;

    const displayedAppointments = filteredAppointments.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    // Change active tab
    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    // Change page
    const handlePageChange = (page) => {

        setCurrentPage((previous) => ({
            ...previous,
            [activeTab]: page
        }));

    };

    // Open cancellation confirmation popup
    const handleCancelClick = (appointment) => {

        setSelectedAppointment(appointment);
        setModalPhase("confirm");
        setModalError("");

    };

    // Close cancellation popup
    const handleCloseModal = () => {

        if (cancelling || modalPhase !== "confirm") {
            return;
        }

        setSelectedAppointment(null);
        setModalError("");

    };

    // Confirm appointment cancellation
    const handleConfirmCancel = async () => {

        if (!selectedAppointment || !token) {
            return;
        }

        try {

            setCancelling(true);
            setModalError("");

            await axios.delete(
                `${API_URL}/appointments/${selectedAppointment.id}/`,
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            );

            // Update the appointment status in React
            setAppointments((previous) =>
                previous.map((appointment) =>
                    appointment.id === selectedAppointment.id
                        ? { ...appointment, status: "Cancelled" }
                        : appointment
                )
            );

            // Reset Booked pagination in case the current page becomes empty
            setCurrentPage((previous) => ({
                ...previous,
                Booked: 1
            }));

            // Change popup to success message
            setModalPhase("success");

            // Start fading out after displaying success message
            setTimeout(() => {
                setModalPhase("fading");

                // Remove popup after fade animation
                setTimeout(() => {
                    setSelectedAppointment(null);
                    setModalPhase("confirm");
                }, 450);

            }, 1200);

        } catch (err) {

            console.error("Error cancelling appointment:", err);

            setModalError(
                err.response?.data?.error ||
                err.response?.data?.detail ||
                "Unable to cancel the appointment. Please try again."
            );

        } finally {

            setCancelling(false);

        }

    };

    // Format date
    const formatDate = (date) => {

        if (!date) return "Not available";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    };

    // Format time
    const formatTime = (time) => {

        if (!time) return "Not available";

        const [hours, minutes] = time.split(":");

        const date = new Date();
        date.setHours(Number(hours), Number(minutes));

        return date.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });

    };

    // Appointment counts
    const bookedCount = appointments.filter(
        (item) => item.status === "Upcoming"
    ).length;

    const cancelledCount = appointments.filter(
        (item) => item.status === "Cancelled"
    ).length;

    const doneCount = appointments.filter(
        (item) => item.status === "Done"
    ).length;

    return (

        <div className="appointments-page">

            <div className="appointments-container">

                {/* PAGE HEADER */}

                <section className="appointments-welcome">

                    <div>
                        <span className="appointments-eyebrow">
                            PATIENT DASHBOARD
                        </span>

                        <h1>My Appointments</h1>

                        <p>
                            Welcome back,{" "}
                            <strong>{username || "Patient"}</strong>.
                            Manage and keep track of your appointments.
                        </p>
                    </div>

                    <div className="welcome-icon">
                        <i className="fa-solid fa-calendar-check"></i>
                    </div>

                </section>


                {/* APPOINTMENT SUMMARY */}

                <section className="appointment-summary">

                    <div className="summary-card booked-summary">
                        <div className="summary-icon">
                            <i className="fa-solid fa-calendar-check"></i>
                        </div>

                        <div>
                            <span>Booked</span>
                            <h2>{bookedCount}</h2>
                        </div>
                    </div>

                    <div className="summary-card cancelled-summary">
                        <div className="summary-icon">
                            <i className="fa-solid fa-calendar-xmark"></i>
                        </div>

                        <div>
                            <span>Cancelled</span>
                            <h2>{cancelledCount}</h2>
                        </div>
                    </div>

                    <div className="summary-card done-summary">
                        <div className="summary-icon">
                            <i className="fa-solid fa-circle-check"></i>
                        </div>

                        <div>
                            <span>Completed</span>
                            <h2>{doneCount}</h2>
                        </div>
                    </div>

                </section>


                {/* APPOINTMENT LIST */}

                <section className="appointments-section">

                    <div className="appointments-section-heading">

                        <div>
                            <h2>Appointment History</h2>
                            <p>
                                View and manage your appointment records.
                            </p>
                        </div>

                        <span className="total-appointments">
                            {appointments.length} Total
                        </span>

                    </div>


                    {/* TABS */}

                    <div className="appointment-tabs">

                        <button
                            className={`appointment-tab ${
                                activeTab === "Booked" ? "active" : ""
                            }`}
                            onClick={() => handleTabChange("Booked")}
                        >
                            <i className="fa-solid fa-calendar-check"></i>
                            Booked
                            <span>{bookedCount}</span>
                        </button>

                        <button
                            className={`appointment-tab ${
                                activeTab === "Cancelled" ? "active" : ""
                            }`}
                            onClick={() => handleTabChange("Cancelled")}
                        >
                            <i className="fa-solid fa-calendar-xmark"></i>
                            Cancelled
                            <span>{cancelledCount}</span>
                        </button>

                        <button
                            className={`appointment-tab ${
                                activeTab === "Done" ? "active" : ""
                            }`}
                            onClick={() => handleTabChange("Done")}
                        >
                            <i className="fa-solid fa-circle-check"></i>
                            Done
                            <span>{doneCount}</span>
                        </button>

                    </div>


                    {/* APPOINTMENT CONTENT */}

                    <div
                        key={activeTab}
                        className="appointment-content"
                    >

                        {loading ? (

                            <div className="appointments-message">
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                <p>Loading your appointments...</p>
                            </div>

                        ) : error ? (

                            <div className="appointments-message error-message">
                                <i className="fa-solid fa-circle-exclamation"></i>
                                <p>{error}</p>
                            </div>

                        ) : displayedAppointments.length === 0 ? (

                            <div className="appointments-empty">

                                <div className="empty-icon">
                                    <i className="fa-regular fa-calendar"></i>
                                </div>

                                <h3>
                                    No {activeTab.toLowerCase()} appointments
                                </h3>

                                <p>
                                    You don't have any appointments in this category yet.
                                </p>

                            </div>

                        ) : (

                            <>

                                <div className="appointment-list">

                                    {displayedAppointments.map((appointment) => (

                                        <div
                                            className="appointment-card"
                                            key={appointment.id}
                                        >

                                            <div className="appointment-doctor-icon">
                                                <i className="fa-solid fa-user-doctor"></i>
                                            </div>

                                            <div className="appointment-doctor-info">

                                                <h3>
                                                    {appointment.doctor?.name || "Doctor"}
                                                </h3>

                                                <p>
                                                    {appointment.doctor?.specialization ||
                                                        "Specialist"}
                                                </p>

                                                <span>
                                                    {appointment.doctor?.qualification || ""}
                                                </span>

                                            </div>

                                            <div className="appointment-date-info">

                                                <span className="appointment-label">
                                                    DATE
                                                </span>

                                                <strong>
                                                    {formatDate(appointment.appointment_date)}
                                                </strong>

                                            </div>

                                            <div className="appointment-time-info">

                                                <span className="appointment-label">
                                                    TIME
                                                </span>

                                                <strong>
                                                    {formatTime(appointment.visiting_time)}
                                                </strong>

                                            </div>

                                            <div className="appointment-status">

                                                <span
                                                    className={`status-badge ${
                                                        appointment.status === "Upcoming"
                                                            ? "status-booked"
                                                            : appointment.status === "Cancelled"
                                                            ? "status-cancelled"
                                                            : "status-done"
                                                    }`}
                                                >
                                                    {appointment.status === "Upcoming"
                                                        ? "Booked"
                                                        : appointment.status}
                                                </span>

                                                <small>
                                                    Appointment #{appointment.id}
                                                </small>

                                                {/* Cancel Button: Booked appointments only */}
                                                {appointment.status === "Upcoming" && (
                                                    <button
                                                        type="button"
                                                        className="cancel-appointment-btn"
                                                        onClick={() =>
                                                            handleCancelClick(appointment)
                                                        }
                                                    >
                                                        <i className="fa-solid fa-xmark"></i>
                                                        Cancel Appointment
                                                    </button>
                                                )}

                                            </div>

                                        </div>

                                    ))}

                                </div>


                                {/* PAGINATION */}

                                {totalPages > 1 && (

                                    <div className="appointment-pagination">

                                        <span className="pagination-info">
                                            Showing {startIndex + 1}–
                                            {Math.min(
                                                startIndex + ITEMS_PER_PAGE,
                                                filteredAppointments.length
                                            )} of {filteredAppointments.length}
                                        </span>

                                        <div className="pagination-buttons">

                                            <button
                                                disabled={currentPage[activeTab] === 1}
                                                onClick={() =>
                                                    handlePageChange(
                                                        currentPage[activeTab] - 1
                                                    )
                                                }
                                            >
                                                <i className="fa-solid fa-chevron-left"></i>
                                            </button>

                                            {Array.from(
                                                { length: totalPages },
                                                (_, index) => index + 1
                                            ).map((page) => (

                                                <button
                                                    key={page}
                                                    className={
                                                        currentPage[activeTab] === page
                                                            ? "current-page"
                                                            : ""
                                                    }
                                                    onClick={() =>
                                                        handlePageChange(page)
                                                    }
                                                >
                                                    {page}
                                                </button>

                                            ))}

                                            <button
                                                disabled={
                                                    currentPage[activeTab] === totalPages
                                                }
                                                onClick={() =>
                                                    handlePageChange(
                                                        currentPage[activeTab] + 1
                                                    )
                                                }
                                            >
                                                <i className="fa-solid fa-chevron-right"></i>
                                            </button>

                                        </div>

                                    </div>

                                )}

                            </>

                        )}

                    </div>

                </section>

            </div>


            {/* CANCELLATION CONFIRMATION POPUP */}

            {selectedAppointment && (

                <div
                    className={`cancel-modal-overlay ${
                        modalPhase === "fading" ? "fade-out" : ""
                    }`}
                    onClick={handleCloseModal}
                >

                    <div
                        className={`cancel-modal ${
                            modalPhase === "fading" ? "fade-out" : ""
                        }`}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="cancel-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >

                        {modalPhase === "success" ||
                        modalPhase === "fading" ? (

                            /* SUCCESS MESSAGE */

                            <div className="cancel-success-content">

                                <div className="cancel-success-icon">
                                    <i className="fa-solid fa-check"></i>
                                </div>

                                <h2 id="cancel-modal-title">
                                    Appointment Cancelled!
                                </h2>

                                <p>
                                    Your appointment with{" "}
                                    <strong>
                                        Dr. {selectedAppointment.doctor?.name || "Doctor"}
                                    </strong>{" "}
                                    has been cancelled successfully.
                                </p>

                            </div>

                        ) : (

                            /* CONFIRMATION MESSAGE */

                            <>
                                <button
                                    type="button"
                                    className="cancel-modal-close"
                                    onClick={handleCloseModal}
                                    disabled={cancelling}
                                    aria-label="Close popup"
                                >
                                    <i className="fa-solid fa-xmark"></i>
                                </button>

                                <div className="cancel-warning-icon">
                                    <i className="fa-solid fa-calendar-xmark"></i>
                                </div>

                                <span className="cancel-modal-label">
                                    APPOINTMENT CANCELLATION
                                </span>

                                <h2 id="cancel-modal-title">
                                    Are you sure?
                                </h2>

                                <p>
                                    Do you want to cancel your appointment with{" "}
                                    <strong>
                                        Dr. {selectedAppointment.doctor?.name || "Doctor"}
                                    </strong>
                                    ?
                                </p>

                                <span className="cancel-modal-subtext">
                                    This action will cancel your booked appointment.
                                </span>

                                {modalError && (
                                    <div className="cancel-modal-error">
                                        <i className="fa-solid fa-circle-exclamation"></i>
                                        {modalError}
                                    </div>
                                )}

                                <div className="cancel-modal-actions">

                                    <button
                                        type="button"
                                        className="keep-appointment-btn"
                                        onClick={handleCloseModal}
                                        disabled={cancelling}
                                    >
                                        <i className="fa-solid fa-arrow-left"></i>
                                        No, Keep It
                                    </button>

                                    <button
                                        type="button"
                                        className="confirm-cancel-btn"
                                        onClick={handleConfirmCancel}
                                        disabled={cancelling}
                                    >
                                        {cancelling ? (
                                            <>
                                                <i className="fa-solid fa-spinner fa-spin"></i>
                                                Cancelling...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fa-solid fa-check"></i>
                                                Yes, Cancel
                                            </>
                                        )}
                                    </button>

                                </div>
                            </>

                        )}

                    </div>

                </div>

            )}

        </div>

    );

}

export default Appointments;
