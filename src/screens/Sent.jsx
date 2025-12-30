import { View, Text } from 'react-native';
import React, { useEffect, useMemo, useState } from "react";
import "../styleSheets/requestCSS/profileRequest.css";
import backendIP from "../api/api";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfiles } from "../redux/thunk/profileThunk";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";

const SentRequests = () => {

  const [sentRequests, setSentRequests] = useState([]);
  const { id, role } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const { profiles } = useSelector(state => state.profiles);

  useEffect(() => {
    api.get(`/friends/sent/${id}`).then((response) => {
      console.log("Sent requests:", response.data);
      setSentRequests(response.data);
    }).catch((error) => {
      console.error("Error fetching received requests:", error);
    });
  }, []);

  const handleCancelRequest = async (cancelRequestId) => {
    try {
      const response = await api.delete(`/friends/sent/delete/${cancelRequestId}`);
      console.log("Request cancelled:", response.data);
      setSentRequests(sentRequests.filter(req => req.requestId !== cancelRequestId));
      toast.success("Request cancelled successfully");
    } catch (error) {
      console.error("Error cancelling request:", error);
      toast.error("Failed to cancel request");
    };
  };

  const filteredSent = sentRequests.filter(req => req?.status?.toLowerCase() === "pending");
  console.log("Filtered Sent Requests:", filteredSent);

  useEffect(() => {
    if (role[0].toUpperCase() === "USER") {
      dispatch(fetchUserProfiles());
    };
  }, [dispatch, role]);

  const sentWithImages = useMemo(() => {
    if (!filteredSent.length || !profiles.length) return [];

    return filteredSent.map(req => {
      const otherUserId = req.senderId === id ? req.receiverId : req.senderId;

      const profile = profiles.find(p => p.id === otherUserId);

      return {
        ...req,
        image: profile?.updatePhoto ? profile.updatePhoto : profile?.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png",
      };
    });
  }, [filteredSent, profiles, id]);

  return (
    <View style="received-container">
      {
        sentWithImages.length === 0 ? (
          <p style="no-requests-message">No sent requests</p>
        ) : (
          sentWithImages.map((user) => (
            <View style="received-card" key={user.requestId}>

              <View style="left-section">
                <View style="img-box">
                  <img src={user.image} alt="profile" style="profile-img" />
                </View>

                <View style="text-section">
                  <h3 style="name">{user.receiverName}</h3>
                </View>
              </View>

              <View style="btn-section">
                <button style="reject" onClick={() => { handleCancelRequest(user.requestId) }}>Cancel</button>
              </View>

            </View>
          ))
        )
      }
    </View>
  );
};

export default SentRequests;
