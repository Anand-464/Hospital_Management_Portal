
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import "../styles/Home.css";

function Home() {

    const isLoggedIn = useSelector(
        (state) => state.auth.isLoggedIn
    );

    return (
        <div className="home-page">

            <main className="home-container">

                {/* HERO SECTION */}
                <section className="home-hero">

                    <div className="home-watermark">
                        MEDICARE
                    </div>

                    {/* Hero Content */}
                    <div className="home-hero-content">

                        <span className="home-tag">
                            <i className="fa-solid fa-heart-pulse"></i>
                            YOUR HEALTH, OUR PRIORITY
                        </span>

                        <h1>
                            Your Trusted
                            <span> Healthcare Partner</span>
                        </h1>

                        <p>
                            Connecting patients with trusted doctors
                            and personalized healthcare. Find the right
                            specialist and book your appointment easily.
                        </p>

                        <div className="home-buttons">

                            <Link to="/doctors" className="home-primary-btn">
                                Find a Doctor
                                <span>
                                    <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                </span>
                            </Link>

                            {isLoggedIn && (
                                <Link
                                    to="/appointments"
                                    className="home-secondary-btn"
                                >
                                    My Appointments
                                </Link>
                            )}

                        </div>

                        <div className="home-trust">
                            <i className="fa-solid fa-shield-heart"></i>
                            Trusted care. Simple booking. Better health.
                        </div>

                    </div>

                    {/* Doctor Visual */}
                    <div className="home-hero-visual">

                        <div className="home-doctor-background"></div>

                        <div className="home-doctor-illustration">
                            <img
                                src="/images/doctors.png"
                                alt="Male and female doctors"
                                className="home-doctor-image"
                            />
                        </div>

                        {/* Floating Statistics */}
                        <div className="home-stat-card">

                            <div className="home-stat-icon">
                                <i className="fa-solid fa-user-group"></i>
                            </div>

                            <div>
                                <strong>Expert Doctors</strong>
                                <span>Dedicated to your care</span>
                            </div>

                        </div>

                        <div className="home-support-card">

                            <div className="home-support-icon">
                                <i className="fa-solid fa-headset"></i>
                            </div>

                            <div>
                                <strong>Patient Support</strong>
                                <span>Healthcare made easier</span>
                            </div>

                        </div>

                    </div>

                    {/* Side Information */}
                    <div className="home-side-info">

                        <div className="home-patients-card">
                            <i className="fa-solid fa-heart-circle-check"></i>
                            <div>
                                <strong>Quality Care</strong>
                                <span>Patient-first approach</span>
                            </div>
                        </div>

                        <div className="home-rating-card">
                            <div className="home-rating-stars">
                                <i className="fa-solid fa-star"></i>
                                <i className="fa-solid fa-star"></i>
                                <i className="fa-solid fa-star"></i>
                                <i className="fa-solid fa-star"></i>
                                <i className="fa-solid fa-star"></i>
                            </div>
                            <strong>Healthcare you can trust</strong>
                        </div>

                    </div>

                </section>

                {/* FEATURES SECTION */}
                <section className="home-features">

                    <div className="home-section-heading">
                        <span>OUR SERVICES</span>
                        <h2>Healthcare Made Easier</h2>
                        <p>
                            Everything you need to manage your healthcare
                            journey in one convenient place.
                        </p>
                    </div>

                    <div className="home-feature-grid">

                        <div className="home-feature-card">
                            <div className="home-feature-icon">
                                <i className="fa-solid fa-user-doctor"></i>
                            </div>
                            <h3>Find Doctors</h3>
                            <p>
                                Explore experienced doctors across
                                different medical specializations.
                            </p>
                            <Link to="/doctors">
                                Explore doctors
                                <i className="fa-solid fa-arrow-right"></i>
                            </Link>
                        </div>

                        <div className="home-feature-card">
                            <div className="home-feature-icon">
                                <i className="fa-solid fa-calendar-check"></i>
                            </div>
                            <h3>Book Appointments</h3>
                            <p>
                                Choose a doctor and schedule your
                                appointment conveniently.
                            </p>
                            <Link to="/doctors">
                                Book an appointment
                                <i className="fa-solid fa-arrow-right"></i>
                            </Link>
                        </div>

                        <div className="home-feature-card">
                            <div className="home-feature-icon">
                                <i className="fa-solid fa-clipboard-list"></i>
                            </div>
                            <h3>Manage Appointments</h3>
                            <p>
                                Keep track of your bookings and
                                manage your upcoming appointments.
                            </p>
                            {isLoggedIn ? (
                                <Link to="/appointments">
                                    View appointments
                                    <i className="fa-solid fa-arrow-right"></i>
                                </Link>
                            ) : (
                                <Link to="/login">
                                    Login to continue
                                    <i className="fa-solid fa-arrow-right"></i>
                                </Link>
                            )}
                        </div>

                    </div>

                </section>

                {/* BOTTOM CTA */}
                <section className="home-cta">

                    <div className="home-cta-icon">
                        <i className="fa-solid fa-heart-pulse"></i>
                    </div>

                    <div className="home-cta-content">
                        <h2>Your Health Journey Starts Here</h2>
                        <p>
                            Take the first step towards better healthcare.
                            Find your doctor today.
                        </p>
                    </div>

                    <Link to="/doctors" className="home-cta-btn">
                        Explore Doctors
                        <i className="fa-solid fa-arrow-right"></i>
                    </Link>

                </section>

            </main>

        </div>
    );
}

export default Home;
