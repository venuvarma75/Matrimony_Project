import { View, Text } from 'react-native';
import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const Matches = () => {

    const [filters, setFilters] = useState({
        age: [],
        religion: [],
        caste: [],
        country: [],
        education: [],
        profession: [],
        lifestyle: [],
    });
    console.log("Current Filters in Matches:", filters);

    return (
        <View style="container-fluid">
            <View style="row min-vh-100">

                {/* Sidebar */}
                <View style="col-12 col-md-3 col-lg-2 p-0">
                    <Sidebar filters={filters} setFilters={setFilters} />
                </View>

                <View style="col-12 col-md-9 col-lg-10">
                    <View style="d-flex flex-column align-items-center px-3">
                        <View style="matches_nav d-flex flex-wrap justify-content-center gap-3 w-100 py-3">
                            <NavLink to="newmatches" style={({ isActive }) => `matches_link ${isActive ? "active" : ""}`}>
                                New Matches
                            </NavLink>

                            <NavLink to="mymatches" style={({ isActive }) => `matches_link ${isActive ? "active" : ""}`}>
                                My Matches
                            </NavLink>

                            <NavLink to="nearme" style={({ isActive }) => `matches_link ${isActive ? "active" : ""}`}>
                                Near Me
                            </NavLink>

                            <NavLink to="morematches" style={({ isActive }) => `matches_link ${isActive ? "active" : ""}`}>
                                More Matches
                            </NavLink>
                        </View>

                        {/* Nested Route Content */}
                        <View style="w-100 ps-5">
                            <Outlet context={{ filters }} />
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );
};

export default Matches;