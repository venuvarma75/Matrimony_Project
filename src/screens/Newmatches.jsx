import { View, Text } from 'react-native';
import React, { useEffect, useState, useMemo } from "react";
import "../styleSheets/profileCard.css";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfiles } from "../redux/thunk/profileThunk";
import { fetchMyProfile } from "../redux/thunk/myProfileThunk";
import axios from "axios";
import backendIP from "../api/api";
import ViewProfileModal from "../components/ViewProfileModal";
import { useOutletContext, useNavigate } from "react-router-dom";
import api from "../api/axiosInstance";

const NewMatches = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { profiles } = useSelector((state) => state.profiles);
  const { id, myProfile, role } = useSelector((state) => state.auth);
  const { filters } = useOutletContext();

  const [sentRequests, setSentRequests] = useState([]);
  const [receivedRequests, setReceivedRequests] = useState([]);
  const [acceptedList, setAcceptedList] = useState([]);
  const [rejectedList, setRejectedList] = useState([]);

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [anchorRect, setAnchorRect] = useState(null);

  useEffect(() => {
    if (role[0].toUpperCase() === "USER") {
      dispatch(fetchUserProfiles());
    };
    dispatch(fetchMyProfile(id));

    api.get(`/friends/sent/${id}`)
      .then(res => setSentRequests(res.data))
      .catch(err => console.error(err));

    api.get(`/friends/received/${id}`)
      .then(res => setReceivedRequests(res.data))
      .catch(err => console.error(err));

    const fetchAccepted = async () => {
      try {
        const [receivedAccepted, sentAccepted] = await Promise.all([
          api.get(`/friends/accepted/received/${id}`),
          api.get(`/friends/accepted/sent/${id}`)
        ]);
        setAcceptedList([...receivedAccepted.data, ...sentAccepted.data]);
      } catch (err) { console.error(err); }
    };
    fetchAccepted();

    const fetchRejected = async () => {
      try {
        const [receivedRejected, sentRejected] = await Promise.all([
          api.get(`/friends/rejected/received/${id}`),
          api.get(`/friends/rejected/sent/${id}`)
        ]);
        setRejectedList([...receivedRejected.data, ...sentRejected.data]);
      } catch (err) { console.error(err); }
    };
    fetchRejected();
  }, [dispatch, id, role]);

  // Send friend request
  const handleSendRequest = (receiverId) => {
    api.post(`/friends/send/${id}/${receiverId}`)
      .then(() => {
        alert("Request sent successfully");
        setSentRequests(prev => [...prev, { senderId: id, receiverId }]);
      })
      .catch(err => console.error("Error sending request:", err));
  };

  // Convert lists to ID arrays
  const sentIds = sentRequests.map(r => r.receiverId);
  const receivedIds = receivedRequests.map(r => r.senderId);
  const acceptedIds = acceptedList.map(r => r.receiverId === id ? r.senderId : r.receiverId);
  const rejectedIds = rejectedList.map(r => r.receiverId === id ? r.senderId : r.receiverId);

  const allHiddenIds = [...sentIds, ...receivedIds, ...acceptedIds, ...rejectedIds];

  // Helper to calculate age from dateOfBirth
  const getAge = (dob) => {
    if (!dob) return 0;
    const birthDate = new Date(dob);
    const ageDifMs = Date.now() - birthDate.getTime();
    return Math.floor(ageDifMs / (365.25 * 24 * 60 * 60 * 1000));
  };

  const now = new Date();
  // Date 4 days ago (including today)
  const fourDaysAgo = new Date();
  fourDaysAgo.setDate(now.getDate() - 4);

  // Filtered profiles (friend request + sidebar filters)
  const filteredProfiles = useMemo(() => {
    return profiles
      .filter(p => p.id !== id)
      .filter(p => p.gender !== myProfile?.gender)
      .filter(p => !allHiddenIds.includes(p.id))
      .filter(p => {
        if (!p.createdAt) return false;
        const createdDate = new Date(p.createdAt);
        return createdDate >= fourDaysAgo && createdDate <= now;
      })
      .filter(p => {
        const age = getAge(p.dateOfBirth);

        const matchAge = !filters.age.length || filters.age.some(range => {
          const [min, max] = range.split("-").map(Number);
          return age >= min && age <= max;
        });

        const matchReligion = !filters.religion.length || filters.religion.includes(p.religion || "");
        const matchCaste = !filters.caste.length || filters.caste.includes(p.subCaste || "");
        const matchCountry = !filters.country.length || filters.country.includes(p.country || "");
        const matchEducation = !filters.education.length || filters.education.includes(p.highestEducation || "");
        const matchProfession = !filters.profession.length || filters.profession.includes(p.occupation || "");
        const matchLifestyle = !filters.lifestyle.length || (p.yourHobbies ? filters.lifestyle.some(f => p.yourHobbies.includes(f)) : false);

        return matchAge && matchReligion && matchCaste && matchCountry && matchEducation && matchProfession && matchLifestyle;
      });
  }, [profiles, filters, allHiddenIds, myProfile, id]);
  console.log("filtered Profiles in Dashboard:", filteredProfiles);

  return (
    <View style="profile-main-container">
      <h2 style="profile-title">New Matches For You</h2>

      <View style="profile-cards-wrapper">
        {filteredProfiles.map((p) => {
          const isSent = sentIds.includes(p.id);

          return (
            <article style="profile-card" key={p.id}>
              <View style="image-box">
                <img
                  src={p.updatePhoto ? p.updatePhoto : p.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png"}
                  alt={`${p.firstName || ""} ${p.lastName || ""}`}
                  style={`profile-img ${!myProfile?.premium ? "blur-image" : ""}`}
                  onError={(e) => {
                    e.target.src = p.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png";
                  }}
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                />

                {!myProfile?.premium && (
                  <View style="premium-overlay" onClick={() => navigate("/premium")}>
                    🔒 Upgrade to Premium
                  </View>
                )}
              </View>

              <View style="profile-details">
                <h3 style="name">{p.firstName + " " + (p.lastName || "")}</h3>
                <Text style="meta">{getAge(p.dateOfBirth)} yrs • {p.height || "-"}</Text>
                <p style="line">{p.occupation || "-"} • {p.highestEducation || "-"}</p>
                <p style="line">{p.city || "-"}</p>
                <p style="line">{p.religion || "-"} | {p.subCaste || "-"}</p>

                <View style="btn-row">
                  <button
                    style="btn btn-view"
                    onClick={(e) => {
                      setSelectedProfile(p);
                      setAnchorRect(e.target.getBoundingClientRect());
                      setShowModal(true);
                    }}
                  >
                    View Profile
                  </button>

                  <button
                    style={`btn ${isSent ? "btn-sent" : "btn-send"}`}
                    disabled={isSent}
                    onClick={() => handleSendRequest(p.id)}
                  >
                    {isSent ? "Sent" : "Send Request"}
                  </button>
                </View>
              </View>
            </article>
          );
        })}

        {filteredProfiles.length === 0 && (
          <p style="no-profiles-msg">No profiles match your filters.</p>
        )}
      </View>

      {showModal && (
        <ViewProfileModal
          profile={selectedProfile}
          anchorRect={anchorRect}
          onClose={() => setShowModal(false)}
        />
      )}
    </View>
  );
};

export default NewMatches;