import { View, Text } from 'react-native';
import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const Requests = () => {

    return (
        <View style="container d-flex flex-column align-items-center" style={{height: '100%'}}>
            <View style="request_nav d-flex justify-content-around w-100 mb-3">
                <NavLink style="request_link" to="received">Received</NavLink>
                <NavLink style="request_link" to="sent">Sent</NavLink>  
                <NavLink style="request_link" to="accepted">Accepted</NavLink>
                <NavLink style="request_link" to="rejected">Rejected</NavLink>
            </View>

            <Outlet />
        </View>
    );
};

export default Requests;