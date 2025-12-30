import { View, Text } from 'react-native';
import React, { useEffect, useState } from "react";
import "../styleSheets/requestCSS/profileRequest.css";
import axios from "axios";
import backendIP from "../api/api";
import { useSelector } from "react-redux";
import api from "../api/axiosInstance";

const Rejected = () => {

  const [rejectedRequests, setRejectedRequests] = useState([]);
  const { id } = useSelector(state => state.auth);

  useEffect(() => {
    const fetchRejectedRequests = async () => {
      try {
        // 1) Requests YOU rejected (receiver = you)
        const receivedRejected = await api.get(`/friends/rejected/received/${id}`);

        // 2) Requests THEY rejected (sender = you)
        const sentRejected = await api.get(`/friends/rejected/sent/${id}`);

        // Combine both
        const merged = [...receivedRejected.data, ...sentRejected.data];
        setRejectedRequests(merged);

        console.log("Rejected requests:", merged);
      } catch (error) {
        console.error("Error fetching accepted requests:", error);
      }
    };

    fetchRejectedRequests();
  }, [id]);

  return (
    <View style="received-container">
      {
        rejectedRequests.length === 0 ? (
          <p style="no-requests-message">No rejected requests</p>
        ) : (
          rejectedRequests.map((user) => (
            <View style="received-card" key={user.requestId}>

              <View style="left-section">
                <View style="img-box">
                  <img src={user.image} alt="profile" style="profile-img" />
                </View>

                <View style="text-section">
                  <h3 style="name">{user.senderId === id ? user.receiverName : user.senderName}</h3>
                  <p style="details" style={{ color: "#d62828", fontWeight: 600 }}>
                    {user.senderId === id ? "They rejected your request" : "You rejected their request"}
                  </p>
                </View>
              </View>

              <View style="btn-section">
                <button style="accept" disabled>Denied</button>
              </View>

            </View>
          ))
        )
      }
    </View>
  );
};

export default Rejected;
