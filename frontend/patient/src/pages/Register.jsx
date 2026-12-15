
import { useState } from "react";
import axios from "axios";
import "../styles/Register.css";
import { useNavigate, Link } from "react-router-dom";

function Register() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        phone_number: "",
        date_of_birth: "",
        gender: "",
        address: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setMessage("");
        setIsSuccess(false);
        setLoading(true);

        try {
            const response = await axios.post(
                "http://127.0.0.1:8000/api/register/",
                form,
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            console.log(response.data);

            setIsSuccess(true);
            setMessage("Registration successful! Redirecting to login...");

            // Redirect to Login page after 2 seconds
            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 2000);

        } catch (error) {
            console.error(error);

            const errorData = error.response?.data;

            if (errorData) {
                const firstError = Object.values(errorData).flat()[0];
                setMessage(firstError || "Registration failed.");
            } else {
                setMessage("Unable to connect to the server.");
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">

            <div className="register-card">

                {/* Header */}
                <div className="register-header">
                    <div className="register-logo">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </div>

                    <h2>Create Account</h2>
                    <p>Join our Hospital Management Portal</p>

                    <div className="register-divider">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </div>
                </div>

                {/* Message */}
                {message && (
                    <div className={`register-message ${isSuccess ? "success" : "error"}`}>
                        {isSuccess && (
                            <i className="fa-solid fa-circle-check"></i>
                        )}
                        {message}
                    </div>
                )}

                {/* Registration Form */}
                <form onSubmit={handleSubmit}>

                    <div className="register-name-row">

                        <div className="register-field">
                            <label>
                                <i className="fa-solid fa-user"></i>
                                First Name
                            </label>

                            <input
                                type="text"
                                name="first_name"
                                placeholder="Enter your first name"
                                value={form.first_name}
                                onChange={handleChange}
                                required
                                disabled={loading || isSuccess}
                            />
                        </div>

                        <div className="register-field">
                            <label>
                                <i className="fa-solid fa-user"></i>
                                Last Name
                            </label>

                            <input
                                type="text"
                                name="last_name"
                                placeholder="Enter your last name"
                                value={form.last_name}
                                onChange={handleChange}
                                required
                                disabled={loading || isSuccess}
                            />
                        </div>

                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-envelope"></i>
                            Email Address
                        </label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email address"
                            value={form.email}
                            onChange={handleChange}
                            required
                            disabled={loading || isSuccess}
                        />
                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-lock"></i>
                            Password
                        </label>

                        <div className="password-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create a strong password"
                                value={form.password}
                                onChange={handleChange}
                                required
                                disabled={loading || isSuccess}
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                            </button>
                        </div>
                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-phone"></i>
                            Phone Number
                        </label>

                        <input
                            type="tel"
                            name="phone_number"
                            placeholder="Enter your phone number"
                            value={form.phone_number}
                            onChange={handleChange}
                            required
                            disabled={loading || isSuccess}
                        />
                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-calendar-days"></i>
                            Date of Birth
                        </label>

                        <input
                            type="date"
                            name="date_of_birth"
                            value={form.date_of_birth}
                            onChange={handleChange}
                            required
                            disabled={loading || isSuccess}
                        />
                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-venus-mars"></i>
                            Gender
                        </label>

                        <select
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                            required
                            disabled={loading || isSuccess}
                        >
                            <option value="">Select your gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>
                    </div>

                    <div className="register-field">
                        <label>
                            <i className="fa-solid fa-location-dot"></i>
                            Address
                        </label>

                        <textarea
                            name="address"
                            placeholder="Enter your address"
                            value={form.address}
                            onChange={handleChange}
                            rows="2"
                            required
                            disabled={loading || isSuccess}
                        />
                    </div>

                    <button
                        type="submit"
                        className="register-btn"
                        disabled={loading || isSuccess}
                    >
                        {loading ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                Registering...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-user-plus"></i>
                                Register
                            </>
                        )}
                    </button>

                </form>

                {/* Login Link */}
                <div className="register-footer">
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </div>

            </div>

        </div>
    );
}

export default Register;
