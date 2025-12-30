import { View, Text } from 'react-native';
import React, { useState } from "react";
import "../styleSheets/loginStyle.css";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../redux/thunk/loginThunk";

const Login = ({ show, onClose }) => {
    if (!show) return null;

    const navigate = useNavigate();
    const [auth, setAuth] = useState({ emailId: "", createPassword: "" });
    const [showPassword, setShowPassword] = useState(false);

    const dispatch = useDispatch();
    const { loading, error, role, isLoggedIn } = useSelector(state => state.auth);

    const handleRegister = () => onClose();
    const handleForget = () => onClose();

    const handleLogin = (e) => {
        e.preventDefault();

        dispatch(loginUser(auth))
            .unwrap()
            .then((data) => {
                onClose();
                const role = Array.isArray(data.role)
                    ? data.role[0]?.toUpperCase() : typeof data.role === "string" ? data.role.toUpperCase() : "";

                if (role === "ADMIN") {
                    navigate("/admin");
                } else if (role === "USER") {
                    navigate("/dashboard");
                } else {
                    navigate("/"); // fallback
                }
            })
            .catch(() => {
                alert("Login failed. Please check your credentials.");
            });
    };

    return (
        <View style="login-form">

            {/* Loading Overlay */}
            {loading && (
                <View style="loading-overlay">
                    <View style="spinner-border text-light"></View>
                </View>
            )}

            {/* Blur background */}
            <View
                style={`blur-bg-overlay ${show ? "active" : ""}`}
                onClick={onClose}
            ></View>

            {/* Popup */}
            <View style={`form-popup ${show ? "show" : ""}`}>
                <Text style="close-btn material-symbols-rounded" onClick={onClose}>
                    <i style="bi bi-x-circle"></i>
                </Text>

                <View style="form-box login">
                    <View style="form-details">
                        <h2>WELCOME BACK !</h2>
                        <p>Please log in using your personal information to stay connected with us.</p>
                    </View>

                    <View style="form-content">
                        <h2>LOGIN</h2>

                        <form>
                            {/* EMAIL */}
                            <View style="input-field">
                                <input
                                    type="text"
                                    required
                                    onChange={(e) => setAuth({ ...auth, emailId: e.target.value })}
                                />
                                <label>Email</label>
                            </View>

                            {/* PASSWORD */}
                            <View style="input-field position-relative">
                                <input
                                    id="loginPassword"
                                    type={showPassword ? "text" : "password"}
                                    placeholder=" "
                                    required
                                    onChange={(e) =>
                                        setAuth({ ...auth, createPassword: e.target.value })
                                    }
                                />
                                <label htmlFor="loginPassword">Password</label>

                                <Text
                                    onClick={() => setShowPassword(!showPassword)}
                                    style="position-absolute top-50 end-0 translate-middle-y me-3"
                                    style={{ cursor: "pointer", zIndex: 10 }}
                                >
                                    <i style={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                                </Text>
                            </View>

                            <Link
                                to="forgotpassword"
                                onClick={handleForget}
                                style="forgot-pass-link"
                            >
                                Forgot password?
                            </Link>

                            {/* LOGIN BUTTON WITH SPINNER */}
                            <button
                                type="submit"
                                onClick={handleLogin}
                                disabled={loading}
                                style="login-btn"
                            >
                                {loading ? (
                                    <Text>
                                        <Text style="spinner-border spinner-border-sm me-2"></Text>
                                        Logging in...
                                    </Text>
                                ) : (
                                    "Log In"
                                )}
                            </button>
                        </form>

                        <View style="mt-4 signup-link">
                            <Text>
                                New to Matrimony?
                                <Link to="register" onClick={handleRegister} style="signupa">
                                    {" "}SignUp for Free
                                </Link>
                            </Text>
                        </View>

                    </View>
                </View>
            </View>
        </View>
    );
};

export default Login;