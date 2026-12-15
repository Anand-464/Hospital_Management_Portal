
import React from 'react';
import { createBrowserRouter } from 'react-router-dom';

import App from './App';
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import DoctorList from "./pages/DoctorList";
import DoctorDetails from "./pages/DoctorDetails";
import ProtectedRoute from './components/ProtectedRoute';
import Appointments from "./pages/Appointments";
import Booking from "./pages/Booking";
import Profile from "./pages/Profile";

const Router = createBrowserRouter([
    {
        path: '/',
        element: <App />,
        children: [

            {
                index: true,
                element: <Home />
            },

            {
                path: 'register',
                element: <Register />
            },

            {
                path: 'login',
                element: <Login />
            },

            {
                path: "doctors",
                element: <DoctorList />
            },

            {
                path: "doctors/:id",
                element: <DoctorDetails />
            },

            {
                path: "appointments",
                element: (
                    <ProtectedRoute>
                        <Appointments />
                    </ProtectedRoute>
                )
            },
            {
                path: "book-appointment",
                element: (
                    <ProtectedRoute>
                        <Booking />
                    </ProtectedRoute>
                )
            },
            {
                path: "profile",
                element: (
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                )
            },

        ]
    }
]);

export default Router;
