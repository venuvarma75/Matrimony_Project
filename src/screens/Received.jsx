import { View, Text } from 'react-native';
import React, { useEffect, useMemo, useState } from "react";
import "../styleSheets/requestCSS/profileRequest.css"
import axios from "axios";
import backendIP from "../api/api";
import { useSelector, useDispatch } from "react-redux";
import { fetchUserProfiles } from "../redux/thunk/profileThunk";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";

const Received = () => {

  const { id, role } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const { profiles } = useSelector(state => state.profiles);
  const [receivedRequests, setReceivedRequests] = useState([]);

  useEffect(() => {
    api.get(`/friends/received/${id}`).then((response) => {
      console.log("Received requests:", response.data);
      setReceivedRequests(response.data);
    }).catch((error) => {
      console.error("Error fetching received requests:", error);
    });
  }, []);

  const handleAccept = async (requestId) => {
    try {
      const response = await api.post(`/friends/respond/${requestId}?accept=true`);
      console.log("Request accepted:", response.data);
      toast.success("Request accepted successfully");
      setReceivedRequests(receivedRequests.filter(req => req.requestId !== requestId));
    } catch (error) {
      console.error("Error accepting request:", error);
      toast.error("Failed to accept request");
    }
  };

  const handleReject = async (requestId) => {
    try {
      const response = await api.post(`/friends/respond/${requestId}?accept=false`);
      console.log("Request rejected:", response.data);
      toast.success("Request rejected successfully");
      setReceivedRequests(receivedRequests.filter(req => req.requestId !== requestId));
    } catch (error) {
      console.error("Error rejecting request:", error);
      toast.error("Failed to reject request");
    }
  };

  useEffect(() => {
    if (role[0].toUpperCase() === "USER") {
      dispatch(fetchUserProfiles());
    };
  }, [dispatch, role]);

  const receivedWithImages = useMemo(() => {
    if (!receivedRequests.length || !profiles.length) return [];

    return receivedRequests.map(req => {
      const otherUserId =
        req.senderId === id ? req.receiverId : req.senderId;

      const profile = profiles.find(p => p.id === otherUserId);

      return {
        ...req,
        image: profile?.updatePhoto ? profile.updatePhoto : profile?.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png",
      };
    });
  }, [receivedRequests, profiles, id]);

  return (
    <View style="received-container">
      {
        receivedWithImages.length === 0 ? (
          <p style="no-requests-message">No received requests</p>
        ) : (
          receivedWithImages.map((user) => (
            <View style="received-card" key={user.requestId}>
              <View style="left-section">
                <View style="img-box">
                  <img src={user.image} alt="profile" style="profile-img" />
                </View>

                <View style="text-section">
                  <h3 style="name">{user.senderName}</h3>
                </View>
              </View>

              <View style="btn-section">
                <button style="accept" onClick={() => { handleAccept(user.requestId) }}>Accept</button>
                <button style="reject" onClick={() => { handleReject(user.requestId) }}>Reject</button>
              </View>
            </View>
          ))
        )
      }
    </View>
  );
};

export default Received;