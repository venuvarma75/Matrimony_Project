import { View, Text } from 'react-native';
import React from "react";
import Navbar from "../components/Navbar";
import SubNavbar from "../components/SubNavbar";
import { Outlet } from "react-router-dom";
import Footer from "../components/Footer";

const DashboardLayout = () => {
    return (
        <View
            style="d-flex flex-column min-vh-100"
            style={{ backgroundColor: "#D9F5E4" }}
        >
            {/* Top Navigation */}
            <Navbar />
            <SubNavbar />

            {/* Main Content */}
            <main style="flex-grow-1 container-fluid px-3 px-md-4 py-3">
                <Outlet />
            </main>

            {/* Footer */}
            <Footer />
        </View>
    );
};

export default DashboardLayout;