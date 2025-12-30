import { View, Text } from 'react-native';
import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styleSheets/successPageCSS/paymentSuccess.css";

function PaymentSuccess() {
  const { state } = useLocation();

  return (
    <View style="payment-status-wrapper">
      <View style="payment-status-card">
        <h1>🎉 Payment Successful</h1>
        <p><strong>Plan:</strong> {state?.planName}</p>
        <p><strong>Amount Paid:</strong> {state?.amount}</p>
        <p style="payment-description">Thank you for subscribing to our premium plan! Enjoy the exclusive features and benefits.</p>
        <Link to="/dashboard" style="dashboard-link">
          Click here to redirect to Dashboard
        </Link>
      </View>
    </View>
  );
}

export default PaymentSuccess;