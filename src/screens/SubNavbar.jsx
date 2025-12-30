import { View, Text } from 'react-native';
import React from "react";
import { NavLink } from "react-router-dom";
import { FiGrid, FiUser, FiEdit, FiInbox, FiHeart, FiSettings, FiMessageSquare } from "react-icons/fi";

const SubNavbar = () => {
    return (
        <View style="sticky-top sub_navbar">
            <View style="container d-flex justify-content-around">
                <NavLink style="subnav_link" to="" end>
                    <FiGrid size={18} /> Dashboard
                </NavLink>
                <NavLink style="subnav_link" to="editProfile">
                    <FiEdit size={18} /> Edit Profile
                </NavLink>
                <NavLink style="subnav_link" to="viewProfile">    
                    <FiUser size={18} /> View Profile
                </NavLink>
                <NavLink style="subnav_link" to="requests">
                    <FiInbox size={18} /> Requests
                </NavLink>
                <NavLink style="subnav_link" to="matches">
                    <FiHeart size={18} /> Matches
                </NavLink>
                <NavLink style="subnav_link" to="messages/:userId">
                    <FiMessageSquare size={18} /> Messages
                </NavLink>
                <NavLink style="subnav_link" to="settings">
                    <FiSettings size={18} /> Settings
                </NavLink>
            </View>
        </View>
    );
};

export default SubNavbar;