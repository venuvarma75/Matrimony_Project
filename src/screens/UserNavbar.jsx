import { View, Text } from 'react-native';
import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import backendIP from "../api/api";
import Notification from "./Notification";
import { fetchMyProfile } from "../redux/thunk/myProfileThunk";
import { useDispatch } from "react-redux";
import { logout } from "../redux/slices/authSlice";
import { useNavigate } from "react-router-dom";

const UserNavbar = () => {

    const { myProfile } = useSelector(state => state.auth);
    const { id, role } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const userName = myProfile?.firstName || "User";
    const userPhoto = myProfile?.updatePhoto ? myProfile.updatePhoto : myProfile?.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png";

    useEffect(() => {
        if (id && role[0] === "USER") {
            dispatch(fetchMyProfile(id));
        }
    }, [id, role]);
    // console.log("myProfile in UserNavbar :", myProfile);

    const handleLogout = () => {
        dispatch(logout());
        alert("Logged out successfully!");
        navigate("/");
    };

    return (
        <>
            <Link style="navLink" to="/help">Help</Link>
            <Link style="navLink" to="/premium">Upgrade</Link>
            <Notification />

            <View style="dropdown">
                <button style="btn d-flex align-items-center gap-2" data-bs-toggle="dropdown">
                    <img src={userPhoto} width="35" height="35" style="rounded-circle" />
                    <Text>{userName} <i style="bi bi-chevron-down"></i></Text>
                </button>

                <ul style="dropdown-menu dropdown-menu-end">
                    <li><Link style="dropdown-item" to="editProfile">Profile</Link></li>
                    <li><Link style="dropdown-item" to="settings">Settings</Link></li>
                    <li><hr style="dropdown-Viewider" /></li>
                    <li><button style="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
                </ul>
            </View>
        </>
    );
};

export default UserNavbar;