import { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import "../styles/Login.css";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const handleSubmit = async (event) => {

        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {

            const response = await axios.post(
                "http://127.0.0.1:8000/api/login/",
                {
                    email,
                    password
                },
                {
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = response.data;

            // Check whether Django returned a token
            if (!data.token) {
                setMessage("Login response does not contain an authentication token.");
                return;
            }

            // Save token in localStorage
            localStorage.setItem("token", data.token);

            // Update Redux state
            dispatch({
                type: "LOGIN",
                payload: data.token
            });

            // Redirect to originally requested page
            const destination = location.state?.from?.pathname || "/";

            navigate(destination, { replace: true });

        } catch (error) {

            console.error(error);

            const errorData = error.response?.data;

            if (errorData) {

                const firstError = Object.values(errorData).flat()[0];

                setMessage(
                    typeof firstError === "string"
                        ? firstError
                        : "Invalid email or password."
                );

            } else {

                setMessage("Unable to connect to the server.");

            }

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="login-page">

            <div className="login-card">

                <div className="login-header">

                    <div className="login-logo">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </div>

                    <h2>Welcome Back!</h2>

                    <p>Login to access your healthcare account</p>

                    <div className="login-divider">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </div>

                </div>

                {message && (
                    <div className="login-message">
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="login-field">

                        <label>
                            <i className="fa-solid fa-envelope"></i>
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email address"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />

                    </div>

                    <div className="login-field">

                        <label>
                            <i className="fa-solid fa-lock"></i>
                            Password
                        </label>

                        <div className="login-password-wrapper">

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                required
                            />

                            <button
                                type="button"
                                className="login-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                            </button>

                        </div>

                    </div>

                    <div className="login-options">

                        <label className="remember-label">
                            <input type="checkbox" />
                            Remember me
                        </label>

                        <Link to="/forgot-password">
                            Forgot Password?
                        </Link>

                    </div>

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={loading}
                    >

                        {loading ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                Logging in...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-right-to-bracket"></i>
                                Login
                            </>
                        )}

                    </button>

                </form>

                <div className="login-footer">

                    Don't have an account?

                    <Link to="/register">
                        Create Account
                    </Link>

                </div>

            </div>

        </div>

    );
}

export default Login;
