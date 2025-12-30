import { View, Text } from 'react-native';
import React, { useState, useEffect, useRef } from "react";
import '../styleSheets/ProfileView.css';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, } from "recharts";
import { FiCamera, FiUpload, FiEdit, FiChevronDown } from "react-icons/fi";
import { FaHeart, FaEye, FaHandshake, FaMousePointer } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProfile } from "../redux/thunk/myProfileThunk";
import { useNavigate } from "react-router-dom";
import backendIP from "../api/api";

const MONTHS = [
  "September 2025",
  "August 2025",
  "July 2025",
  "June 2025",
  "May 2025",
  "April 2025",
  "March 2025",
  "February 2025",
  "January 2025",
  "December 2024",
];

const SAMPLE_DATA = {
  // each month maps to an array of objects for the line chart
  "September 2025": [
    { day: "1", views: 40 },
    { day: "5", views: 50 },
    { day: "10", views: 55 },
    { day: "15", views: 70 },
    { day: "20", views: 60 },
    { day: "25", views: 80 },
    { day: "30", views: 95 },
  ],
  "August 2025": [
    { day: "1", views: 30 },
    { day: "5", views: 32 },
    { day: "10", views: 42 },
    { day: "15", views: 58 },
    { day: "20", views: 52 },
    { day: "25", views: 68 },
    { day: "31", views: 80 },
  ],
  "July 2025": [
    { day: "1", views: 20 },
    { day: "7", views: 35 },
    { day: "14", views: 45 },
    { day: "21", views: 60 },
    { day: "28", views: 50 },
  ],
  "June 2025": [
    { day: "1", views: 22 },
    { day: "8", views: 28 },
    { day: "16", views: 26 },
    { day: "24", views: 35 },
  ],
  "May 2025": [
    { day: "1", views: 10 },
    { day: "10", views: 18 },
    { day: "20", views: 22 },
    { day: "31", views: 30 },
  ],
  "April 2025": [
    { day: "1", views: 8 },
    { day: "10", views: 12 },
    { day: "20", views: 15 },
    { day: "30", views: 20 },
  ],
  "March 2025": [
    { day: "1", views: 20 },
    { day: "10", views: 35 },
    { day: "20", views: 25 },
    { day: "31", views: 40 },
  ],
  "February 2025": [
    { day: "1", views: 15 },
    { day: "8", views: 20 },
    { day: "16", views: 24 },
    { day: "24", views: 30 },
  ],
  "January 2025": [
    { day: "1", views: 12 },
    { day: "10", views: 18 },
    { day: "20", views: 22 },
    { day: "31", views: 28 },
  ],
  "December 2024": [
    { day: "1", views: 5 },
    { day: "10", views: 8 },
    { day: "20", views: 12 },
    { day: "31", views: 16 },
  ],
};

const initialProfile = {
  name: "Bhavya Sri",
  photoUrl: null, // default null -> use placeholder
  completion: 90,
  metrics: {
    likes: 234,
    views: 1234,
    interests: 98,
    clicks: 420,
  },
};

export default function ProfileView() {
  const navigate = useNavigate();
  const { id, myProfile } = useSelector(state => state.auth);
  const dispatch = useDispatch();

  const [selectedMonth, setSelectedMonth] = useState(MONTHS[0]);
  const [chartData, setChartData] = useState(SAMPLE_DATA[MONTHS[0]]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // profile / modal state
  const [profile, setProfile] = useState(initialProfile);
  const [editName, setEditName] = useState(profile.name);
  const [uploadPreview, setUploadPreview] = useState(profile.photoUrl);
  const fileInputRef = useRef(null);

  useEffect(() => {
    // update chart data when selectedMonth changes
    setChartData(SAMPLE_DATA[selectedMonth] || []);
    dispatch(fetchMyProfile(id));
  }, [selectedMonth, id]);
  console.log("myProfile in ProfileView:", myProfile);

  // when month is switched, we might update metrics or completion (sample)
  useEffect(() => {
    // sample: slightly vary the metrics by month (for visual change)
    const base = initialProfile.metrics;
    const variation = selectedMonth.length % 7;
    setProfile((p) => ({
      ...p,
      metrics: {
        likes: base.likes + variation * 3,
        views: base.views + variation * 40,
        interests: base.interests + variation,
        clicks: base.clicks + variation * 6,
      },
      completion: Math.min(100, initialProfile.completion + variation),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMonth]);

  function toggleDropdown() {
    setDropdownOpen((s) => !s);
  }
  function selectMonth(month) {
    setSelectedMonth(month);
    setDropdownOpen(false);
  }

  // helpers
  const percentage = profile.completion;
  const circumference = 2 * Math.PI * 44; // r=44
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <View style="pv-container">
      <View style="pv-top">
        <View style="pv-header">
          <h2>Profiles views</h2>
          <View style="pv-month-dropdown">
            <button
              style="pv-dropdown-toggle"
              onClick={toggleDropdown}
              aria-haspopup="listbox"
              aria-expanded={dropdownOpen}
            >
              <Text>{selectedMonth}</Text>
              <FiChevronDown style="pv-chevron" />
            </button>

            {dropdownOpen && (
              <ul style="pv-dropdown-list" role="listbox">
                {MONTHS.map((m) => (
                  <li
                    key={m}
                    style={`pv-dropdown-item ${m === selectedMonth ? "selected" : ""
                      }`}
                    onClick={() => selectMonth(m)}
                  >
                    {m}
                  </li>
                ))}
              </ul>
            )}
          </View>
        </View>

        <View style="pv-chart-card">
          <View style="pv-chart-left">
            <View style="pv-chart-stats">
              <View style="pv-stat-number">
                {chartData.reduce((acc, cur) => acc + cur.views, 0)}
              </View>
              <View style="pv-stat-label">Total profile views</View>
              <View style="pv-stat-month">{selectedMonth}</View>
            </View>
          </View>

          <View style="pv-chart-right">
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="#2e7d32"
                  strokeWidth={3}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </View>

          {/* plant decoration image bottom-right */}
          <img
            src="/images/plant.png"
            alt="plant decoration"
            style="pv-plant"
            onError={(e) => {
              // fallback: hide if not present
              e.currentTarget.style.display = "none";
            }}
          />
        </View>
      </View>

      <View style="pv-bottom">
        <View style="pv-profile-card">
          <View style="pv-profile-top">
            <View style="pv-profile-photo-wrap">
              {myProfile?.updatePhoto ? (
                // blurred photo for privacy in main card
                <img
                  src={myProfile?.updatePhoto ? myProfile.updatePhoto : myProfile?.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png"}
                  alt={myProfile?.firstName}
                  style="pv-profile-photo"
                  onError={(e) => {
                    e.currentTarget.src =
                      myProfile?.gender === "Female"
                        ? "/placeholder_girl.png"
                        : "/placeholder_boy.png";
                  }}
                />
              ) : (
                <View style="pv-profile-placeholder">
                  <Text>Photo</Text>
                </View>
              )}
            </View>

            <View style="pv-profile-actions">
              <h3 style="pv-profile-name">{myProfile?.firstName + " " + myProfile?.lastName}</h3>
              <button style="pv-edit-btn" onClick={() => { navigate("/dashboard/editProfile") }}>
                <FiEdit /> EDIT PROFILE
              </button>
            </View>
          </View>

          <View style="pv-profile-body">
            <p style="pv-profile-desc">
              {myProfile?.aboutYourself || "No description provided."}
            </p>
            <View style="pv-profile-footer">
              <View style="pv-small-metric">
                <strong>{profile.metrics.views}</strong>
                <Text>Profile Views</Text>
              </View>
              <View style="pv-small-metric">
                <strong>{profile.metrics.likes}</strong>
                <Text>Likes</Text>
              </View>
              <View style="pv-small-metric">
                <strong>{profile.metrics.interests}</strong>
                <Text>Interests</Text>
              </View>
            </View>
          </View>
        </View>

        <View style="pv-status-card">
          <View style="pv-completion-row">
            <View style="pv-completion-left">
              <View style="pv-circle-wrap">
                <svg style="pv-circle" width="110" height="110">
                  <defs>
                    <linearGradient id="grad" x1="0" x2="1">
                      <stop offset="0%" stopColor="#8fd19e" />
                      <stop offset="100%" stopColor="#2e7d32" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="55"
                    cy="55"
                    r="44"
                    stroke="#e6f4ea"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="55"
                    cy="55"
                    r="44"
                    stroke="url(#grad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    transform="rotate(-90 55 55)"
                  />
                  <text
                    x="50%"
                    y="50%"
                    dominantBaseline="middle"
                    textAnchor="middle"
                    style="pv-percent-text"
                  >
                    {percentage}%
                  </text>
                </svg>
              </View>
              <View style="pv-completion-labels">
                <View style="pv-completion-title">Profile completion</View>
                <View style="pv-completion-sub">
                  Complete your profile to get more matches and views
                </View>
              </View>
            </View>
          </View>

          <View style="pv-metrics-list">
            <View style="pv-metric-row">
              <View style="pv-metric-icon likes">
                <FaHeart />
              </View>
              <View style="pv-metric-meta">
                <View style="pv-metric-title">Likes</View>
                <View style="pv-metric-value">{profile.metrics.likes}</View>
              </View>
            </View>

            <View style="pv-metric-row">
              <View style="pv-metric-icon views">
                <FaEye />
              </View>
              <View style="pv-metric-meta">
                <View style="pv-metric-title">Views</View>
                <View style="pv-metric-value">{profile.metrics.views}</View>
              </View>
            </View>

            <View style="pv-metric-row">
              <View style="pv-metric-icon interests">
                <FaHandshake />
              </View>
              <View style="pv-metric-meta">
                <View style="pv-metric-title">Interests</View>
                <View style="pv-metric-value">
                  {profile.metrics.interests}
                </View>
              </View>
            </View>

            <View style="pv-metric-row">
              <View style="pv-metric-icon clicks">
                <FaMousePointer />
              </View>
              <View style="pv-metric-meta">
                <View style="pv-metric-title">Clicks</View>
                <View style="pv-metric-value">{profile.metrics.clicks}</View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};
