import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import "../styles/Navbar.css";

function Navbar() {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const isLoggedIn = useSelector(
        (state) => state.auth.isLoggedIn
    );

    const token = useSelector((state) => state.auth.token) ||
    localStorage.getItem("token");

    const [patientName, setPatientName] = useState("");

    useEffect(() => {
        const fetchPatientName = async () => {
            if (!isLoggedIn || !token) {
                setPatientName("");
                return;
            }

            try {
                const response = await axios.get(
                    "http://127.0.0.1:8000/api/profile/",
                    {
                        headers: {
                            Authorization: `Token ${token}`
                        }
                    }
                );

                setPatientName(
                    `${response.data.first_name} ${response.data.last_name}`.trim()
                );

            } catch (error) {
                console.error("Unable to load patient name:", error);
            }
        };

        fetchPatientName();
    }, [isLoggedIn, token]);

    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const handleLogoutClick = () => {
        setShowLogoutModal(true);
    };

    const handleCancelLogout = () => {
        if (!loggingOut) {
            setShowLogoutModal(false);
        }
    };

    const handleConfirmLogout = async () => {

        const token = localStorage.getItem("token");

        setLoggingOut(true);

        try {

            if (token) {
                await axios.post(
                    "http://127.0.0.1:8000/api/logout/",
                    {},
                    {
                        headers: {
                            Authorization: `Token ${token}`
                        }
                    }
                );
            }

        } catch (error) {

            console.error("Logout error:", error);

        } finally {

            localStorage.removeItem("token");

            dispatch({
                type: "LOGOUT"
            });

            setLoggingOut(false);
            setShowLogoutModal(false);

            navigate("/login", { replace: true });
        }
    };

    return (
        <>
            <nav className="portal-navbar">

                {/* Brand */}
                <Link to="/" className="navbar-brand">

                    <span className="navbar-brand-icon">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </span>

                    <span className="navbar-brand-text">
                        MediCare
                        <small>Healthcare Portal</small>
                    </span>

                </Link>

                {/* Navigation Links */}
                <div className="navbar-links">

                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            isActive ? "navbar-link active" : "navbar-link"
                        }
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/doctors"
                        className={({ isActive }) =>
                            isActive ? "navbar-link active" : "navbar-link"
                        }
                    >
                        Doctors
                    </NavLink>

                    {isLoggedIn && (
                        <NavLink
                            to="/appointments"
                            className={({ isActive }) =>
                                isActive ? "navbar-link active" : "navbar-link"
                            }
                        >
                            My Appointments
                        </NavLink>
                    )}

                </div>

                {/* Authentication Buttons */}
                <div className="navbar-actions">

                    {!isLoggedIn ? (
                        <>
                            <Link to="/login" className="navbar-login-btn">
                                Login
                            </Link>

                            <Link to="/register" className="navbar-register-btn">
                                Register
                                <span className="navbar-arrow">
                                    <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                </span>
                            </Link>
                        </>
                    ) : (
                        <>

                        <NavLink
                            to="/profile"
                            className={({ isActive }) =>
                                isActive
                                    ? "navbar-profile-link active"
                                    : "navbar-profile-link"
                            }
                        >
                            <i className="fa-solid fa-circle-user"></i>
                            <span>{patientName || "My Profile"}</span>
                        </NavLink>

                        <button
                            type="button"
                            className="navbar-logout-btn"
                            onClick={handleLogoutClick}
                        >
                            Logout
                            <i className="fa-solid fa-right-from-bracket"></i>
                        </button>
                    </>

                    )}

                </div>

            </nav>

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (

                <div
                    className="logout-overlay"
                    onClick={handleCancelLogout}
                >

                    <div
                        className="logout-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-title"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="logout-close"
                            onClick={handleCancelLogout}
                            disabled={loggingOut}
                            aria-label="Close popup"
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>

                        <div className="logout-modal-icon">
                            <i className="fa-solid fa-right-from-bracket"></i>
                        </div>

                        <span className="logout-modal-label">
                            MEDICARE ACCOUNT
                        </span>

                        <h2 id="logout-title">
                            Are you sure?
                        </h2>

                        <p>
                            Do you really want to logout from your
                            MediCare account?
                        </p>

                        <span className="logout-subtext">
                            You will need to login again to access
                            your appointments.
                        </span>

                        <div className="logout-modal-actions">

                            <button
                                type="button"
                                className="logout-cancel-btn"
                                onClick={handleCancelLogout}
                                disabled={loggingOut}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="logout-confirm-btn"
                                onClick={handleConfirmLogout}
                                disabled={loggingOut}
                            >
                                {loggingOut ? (
                                    <>
                                        <i className="fa-solid fa-spinner fa-spin"></i>
                                        Logging out...
                                    </>
                                ) : (
                                    <>
                                        Yes, Logout
                                        <i className="fa-solid fa-arrow-right"></i>
                                    </>
                                )}
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </>
    );
}

export default Navbar;
