
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "../styles/DoctorList.css";
import DoctorCard from "../components/DoctorCard";

const ITEMS_PER_PAGE = 6;

function DoctorList() {
    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("All");
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch doctors when the page loads
    useEffect(() => {
        loadDoctors();
    }, []);

    const loadDoctors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                "http://127.0.0.1:8000/api/doctors/"
            );

            setDoctors(response.data);
            setCurrentPage(1);

        } catch (err) {
            console.error("Error loading doctors:", err);
            setError("Unable to load doctors. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Get unique specializations for the filter
    const specializations = [
        "All",
        ...new Set(
            doctors
                .map(doctor => doctor.specialization)
                .filter(Boolean)
        )
    ];

    // Search and filter doctors
    const filteredDoctors = useMemo(() => {
        return doctors.filter(doctor => {
            const matchesSearch = doctor.name
                ?.toLowerCase()
                .includes(search.toLowerCase());

            const matchesSpecialization =
                specialization === "All" ||
                doctor.specialization === specialization;

            return matchesSearch && matchesSpecialization;
        });
    }, [doctors, search, specialization]);

    // Reset pagination when search or filter changes
    useEffect(() => {
        setCurrentPage(1);
    }, [search, specialization]);

    // Calculate pagination
    const totalPages = Math.ceil(
        filteredDoctors.length / ITEMS_PER_PAGE
    );

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

    const displayedDoctors = filteredDoctors.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    // Change page
    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    return (
        <div className="doctor-page">

            {/* Page Heading */}
            <div className="doctor-header">
                <div>
                    <span className="doctor-subtitle">
                        OUR MEDICAL TEAM
                    </span>

                    <h1>Find Your Doctor</h1>

                    <p>
                        Meet our experienced medical professionals
                        and find the right doctor for your healthcare needs.
                    </p>
                </div>

                <div className="doctor-header-icon">
                    <i className="fa-solid fa-user-doctor"></i>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="doctor-filter-section">

                <div className="doctor-search">
                    <i className="fa-solid fa-magnifying-glass"></i>

                    <input
                        type="text"
                        placeholder="Search doctor by name..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />
                </div>

                <div className="doctor-specialization">
                    <i className="fa-solid fa-filter"></i>

                    <select
                        className="specialization-select"
                        value={specialization}
                        onChange={(event) =>
                            setSpecialization(event.target.value)
                        }
                    >
                        {specializations.map((item, index) => (
                            <option key={index} value={item}>
                                {item === "All"
                                    ? "All Specializations"
                                    : item}
                            </option>
                        ))}
                    </select>
                </div>

            </div>

            {/* Doctor Count */}
            {!loading && !error && (
                <div className="doctor-results">
                    Showing <strong>{filteredDoctors.length}</strong> doctor(s)
                </div>
            )}

            {/* Loading */}
            {loading && (
                <div className="doctor-loading">
                    <div className="doctor-spinner"></div>
                    <p>Loading doctors...</p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="doctor-error">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    <p>{error}</p>

                    <button onClick={loadDoctors}>
                        Try Again
                    </button>
                </div>
            )}

            {/* Doctor Cards */}
            {!loading && !error && (
                <>
                    {filteredDoctors.length > 0 ? (

                        <>
                            <div className="doctor-grid">

                                {displayedDoctors.map(doctor => (
                                    <DoctorCard
                                        key={doctor.id}
                                        doctor={doctor}
                                    />
                                ))}

                            </div>

                            {/* PAGINATION */}
                            {totalPages > 1 && (

                                <div className="doctor-pagination">

                                    <span className="doctor-pagination-info">
                                        Showing {startIndex + 1}–
                                        {Math.min(
                                            startIndex + ITEMS_PER_PAGE,
                                            filteredDoctors.length
                                        )} of {filteredDoctors.length}
                                    </span>

                                    <div className="doctor-pagination-buttons">

                                        {/* Previous Button */}
                                        <button
                                            disabled={currentPage === 1}
                                            onClick={() =>
                                                handlePageChange(currentPage - 1)
                                            }
                                        >
                                            <i className="fa-solid fa-chevron-left"></i>
                                        </button>

                                        {/* Page Numbers */}
                                        {Array.from(
                                            { length: totalPages },
                                            (_, index) => index + 1
                                        ).map(page => (

                                            <button
                                                key={page}
                                                className={
                                                    currentPage === page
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

                                        {/* Next Button */}
                                        <button
                                            disabled={currentPage === totalPages}
                                            onClick={() =>
                                                handlePageChange(currentPage + 1)
                                            }
                                        >
                                            <i className="fa-solid fa-chevron-right"></i>
                                        </button>

                                    </div>

                                </div>

                            )}

                        </>

                    ) : (

                        <div className="doctor-empty">
                            <i className="fa-solid fa-user-doctor"></i>
                            <h3>No Doctors Found</h3>
                            <p>
                                Try changing your search or specialization filter.
                            </p>
                        </div>

                    )}
                </>
            )}

        </div>
    );
}

export default DoctorList;
