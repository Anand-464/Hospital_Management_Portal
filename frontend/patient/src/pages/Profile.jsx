
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import "../styles/Profile.css";

const API_URL = "http://127.0.0.1:8000/api";

function Profile() {
    const navigate = useNavigate();

    const token = useSelector((state) => state.auth.token) ||
        localStorage.getItem("token");

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    const [details, setDetails] = useState({
        first_name: "",
        last_name: "",
        phone_number: "",
        date_of_birth: "",
        gender: "",
        address: ""
    });

    const [passwords, setPasswords] = useState({
        current_password: "",
        new_password: "",
        confirm_password: ""
    });

    const [modalError, setModalError] = useState("");
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");

    // Convert Django REST Framework errors into readable text
    const getErrorMessage = (data, fallback) => {
        if (!data) return fallback;

        if (typeof data === "string") return data;

        if (data.detail) return data.detail;

        return Object.entries(data)
            .map(([field, messages]) => {
                const message = Array.isArray(messages)
                    ? messages.join(" ")
                    : String(messages);

                return `${field.replaceAll("_", " ")}: ${message}`;
            })
            .join(" ");
    };

    // Fetch patient profile
    useEffect(() => {
        const fetchProfile = async () => {
            if (!token) {
                navigate("/login", { replace: true });
                return;
            }

            try {
                const response = await axios.get(
                    `${API_URL}/profile/`,
                    {
                        headers: {
                            Authorization: `Token ${token}`
                        }
                    }
                );

                setProfile(response.data);

                setDetails({
                    first_name: response.data.first_name || "",
                    last_name: response.data.last_name || "",
                    phone_number: response.data.phone_number || "",
                    date_of_birth: response.data.date_of_birth || "",
                    gender: response.data.gender || "",
                    address: response.data.address || ""
                });

            } catch (err) {
                console.error("Profile loading error:", err);

                setModalError(
                    getErrorMessage(
                        err.response?.data,
                        "Unable to load your profile."
                    )
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [token, navigate]);

    // Handle personal detail changes
    const handleDetailsChange = (e) => {
        setDetails({
            ...details,
            [e.target.name]: e.target.value
        });
    };

    // Handle password changes
    const handlePasswordChange = (e) => {
        setPasswords({
            ...passwords,
            [e.target.name]: e.target.value
        });
    };

    // Show success popup
    const showSuccessPopup = (message) => {
        setSuccess(message);

        setTimeout(() => {
            // Reload profile and navbar with updated information
            window.location.reload();
        }, 2000);
    };

    // Update patient details
    const handleDetailsSubmit = async (e) => {
        e.preventDefault();
        setModalError("");

        try {
            setSaving(true);

            const response = await axios.put(
                `${API_URL}/profile/`,
                details,
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            );

            setProfile({
                ...profile,
                ...details,
                ...response.data
            });

            setShowDetailsModal(false);

            showSuccessPopup(
                "Your profile details have been updated successfully."
            );

        } catch (err) {
            console.error("Profile update error:", err);

            setModalError(
                getErrorMessage(
                    err.response?.data,
                    "Unable to update your details. Please try again."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    // Update password using your existing API
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setModalError("");

        // Check whether new passwords match
        if (passwords.new_password !== passwords.confirm_password) {
            setModalError("New passwords do not match.");
            return;
        }

        // Prevent using the current password again
        if (passwords.current_password === passwords.new_password) {
            setModalError("New password must be different.");
            return;
        }

        try {
            setSaving(true);

            await axios.put(
                `${API_URL}/change-password/`,
                {
                    current_password: passwords.current_password,
                    new_password: passwords.new_password
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Token ${token}`
                    }
                }
            );

            setPasswords({
                current_password: "",
                new_password: "",
                confirm_password: ""
            });

            setShowPasswordModal(false);

            showSuccessPopup(
                "Your password has been updated successfully."
            );

        } catch (err) {
            console.error("Password update error:", err);

            setModalError(
                getErrorMessage(
                    err.response?.data,
                    "Unable to update your password. Please try again."
                )
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="profile-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="profile-loading">
                <i className="fa-solid fa-circle-exclamation"></i>
                <p>{modalError || "Profile not available."}</p>
                <button
                    className="profile-edit-btn"
                    onClick={() => window.location.reload()}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="profile-page">

            <div className="profile-container">

                {/* Page Heading */}
                <div className="profile-page-heading">
                    <span>MEDICARE ACCOUNT</span>
                    <h1>My Profile</h1>
                    <p>
                        Manage your personal information and account security.
                    </p>
                </div>

                {/* Patient Profile Header */}
                <div className="profile-header-card">

                    <div className="profile-picture">
                        <i className="fa-solid fa-user"></i>

                        <span className="profile-picture-edit">
                            <i className="fa-solid fa-camera"></i>
                        </span>
                    </div>

                    <div className="profile-header-info">

                        <span className="profile-welcome">
                            PATIENT PROFILE
                        </span>

                        <h2>
                            {profile.first_name} {profile.last_name}
                        </h2>

                        <p>{profile.email}</p>

                        <span className="profile-status">
                            <i className="fa-solid fa-circle-check"></i>
                            Registered Patient
                        </span>

                    </div>

                </div>

                {/* Personal Information */}
                <div className="profile-details-card">

                    <div className="profile-section-heading">

                        <div>
                            <h2>
                                <i className="fa-solid fa-user-pen"></i>
                                Personal Information
                            </h2>

                            <p>Your registered personal details</p>
                        </div>

                        <button
                            type="button"
                            className="profile-edit-btn"
                            onClick={() => {
                                setModalError("");
                                setShowDetailsModal(true);
                            }}
                        >
                            <i className="fa-solid fa-pen"></i>
                            Update Details
                        </button>

                    </div>

                    <div className="profile-info-grid">

                        <div className="profile-info-item">
                            <span>First Name</span>
                            <strong>{profile.first_name || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Last Name</span>
                            <strong>{profile.last_name || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Email Address</span>
                            <strong>{profile.email || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Phone Number</span>
                            <strong>{profile.phone_number || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Date of Birth</span>
                            <strong>{profile.date_of_birth || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item">
                            <span>Gender</span>
                            <strong>{profile.gender || "Not provided"}</strong>
                        </div>

                        <div className="profile-info-item profile-address-item">
                            <span>Address</span>
                            <strong>{profile.address || "Not provided"}</strong>
                        </div>

                    </div>

                </div>

                {/* Account Security */}
                <div className="profile-security-card">

                    <div className="profile-security-icon">
                        <i className="fa-solid fa-shield-halved"></i>
                    </div>

                    <div className="profile-security-info">
                        <h3>Account Security</h3>
                        <p>
                            Keep your account secure by changing your password.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="profile-password-btn"
                        onClick={() => {
                            setModalError("");
                            setPasswords({
                                current_password: "",
                                new_password: "",
                                confirm_password: ""
                            });
                            setShowPasswordModal(true);
                        }}
                    >
                        <i className="fa-solid fa-lock"></i>
                        Update Password
                    </button>

                </div>

            </div>

            {/* Update Details Modal */}
            {showDetailsModal && (

                <div
                    className="profile-modal-overlay"
                    onClick={() => !saving && setShowDetailsModal(false)}
                >

                    <div
                        className="profile-modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="profile-modal-close"
                            onClick={() => setShowDetailsModal(false)}
                            disabled={saving}
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>

                        <div className="profile-modal-icon">
                            <i className="fa-solid fa-user-pen"></i>
                        </div>

                        <h2>Update Your Details</h2>
                        <p>Make changes to your personal information.</p>

                        <form onSubmit={handleDetailsSubmit}>

                            <div className="profile-modal-grid">

                                <label>
                                    First Name
                                    <input
                                        name="first_name"
                                        value={details.first_name}
                                        onChange={handleDetailsChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Last Name
                                    <input
                                        name="last_name"
                                        value={details.last_name}
                                        onChange={handleDetailsChange}
                                        required
                                    />
                                </label>

                                <label>
                                    Phone Number
                                    <input
                                        name="phone_number"
                                        value={details.phone_number}
                                        onChange={handleDetailsChange}
                                    />
                                </label>

                                <label>
                                    Date of Birth
                                    <input
                                        type="date"
                                        name="date_of_birth"
                                        value={details.date_of_birth}
                                        onChange={handleDetailsChange}
                                    />
                                </label>

                                <label className="profile-full-width">
                                    Gender
                                    <select
                                        name="gender"
                                        value={details.gender}
                                        onChange={handleDetailsChange}
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </label>

                                <label className="profile-full-width">
                                    Address
                                    <textarea
                                        name="address"
                                        value={details.address}
                                        onChange={handleDetailsChange}
                                        rows="3"
                                    />
                                </label>

                            </div>

                            {modalError && (
                                <div className="profile-form-error">
                                    <i className="fa-solid fa-circle-exclamation"></i>
                                    {modalError}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="profile-modal-submit"
                                disabled={saving}
                            >
                                {saving ? "Updating..." : "Save Changes"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

            {/* Update Password Modal */}
            {showPasswordModal && (

                <div
                    className="profile-modal-overlay"
                    onClick={() => !saving && setShowPasswordModal(false)}
                >

                    <div
                        className="profile-modal profile-password-modal"
                        role="dialog"
                        aria-modal="true"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            type="button"
                            className="profile-modal-close"
                            onClick={() => setShowPasswordModal(false)}
                            disabled={saving}
                        >
                            <i className="fa-solid fa-xmark"></i>
                        </button>

                        <div className="profile-modal-icon">
                            <i className="fa-solid fa-lock"></i>
                        </div>

                        <h2>Update Password</h2>
                        <p>
                            Enter your current password and choose a new one.
                        </p>

                        <form onSubmit={handlePasswordSubmit}>

                            <label>
                                Current Password
                                <input
                                    type="password"
                                    name="current_password"
                                    value={passwords.current_password}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </label>

                            <label>
                                New Password
                                <input
                                    type="password"
                                    name="new_password"
                                    value={passwords.new_password}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </label>

                            <label>
                                Confirm New Password
                                <input
                                    type="password"
                                    name="confirm_password"
                                    value={passwords.confirm_password}
                                    onChange={handlePasswordChange}
                                    required
                                />
                            </label>

                            {modalError && (
                                <div className="profile-form-error">
                                    <i className="fa-solid fa-circle-exclamation"></i>
                                    {modalError}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="profile-modal-submit"
                                disabled={saving}
                            >
                                {saving ? "Updating..." : "Update Password"}
                            </button>

                        </form>

                    </div>

                </div>

            )}

            {/* Success Popup */}
            {success && (

                <div className="profile-success-overlay">

                    <div className="profile-success-popup">

                        <div className="profile-success-icon">
                            <i className="fa-solid fa-check"></i>
                        </div>

                        <h2>Updated Successfully!</h2>

                        <p>{success}</p>

                        <span>Returning to your profile...</span>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Profile;
