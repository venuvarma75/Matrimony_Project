import { View, Text } from 'react-native';
import React from "react";
import "../styleSheets/successPageCSS/registerSuccess.css";
const RegisterSuccessPage = () => {
    return (
        <View style="d-flex justify-content-center align-items-center vh-100">

            <View style="glow-wrapper">
                <View style="card p-5 text-center" style={{ maxWidth: "450px", border: "none", borderRadius: "15px" }}>

                    <View style="mb-3">
                        <i style="bi bi-check-circle-fill text-success" style={{ fontSize: "4rem" }}></i>
                    </View>

                    <h2 style="mb-3">Registration Successful 🎉</h2>

                    <p style="text-secondary mb-4">  
                        Your account has been created successfully.<br />
                        Please log in to continue.
                    </p>

                </View>
            </View>

        </View>
    );
};

export default RegisterSuccessPage;