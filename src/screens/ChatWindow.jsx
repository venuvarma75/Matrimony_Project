import { View, Text } from 'react-native';
import React, { useState, useRef, useEffect } from "react";
import backendIP from "../api/api";
import { FiSend, FiSearch } from "react-icons/fi";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import "../styleSheets/chatWindow.css";
import { fetchMyProfile } from "../redux/thunk/myProfileThunk";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { fetchUserProfiles } from "../redux/thunk/profileThunk";
import api from "../api/axiosInstance";

const ChatWindow = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { profiles } = useSelector((state) => state.profiles);
  const { id: myId, token, role } = useSelector((state) => state.auth);

  const [acceptedList, setAcceptedList] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isPremium, setIsPremium] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState(false);

  const messagesEndRef = useRef(null);
  const stompClientRef = useRef(null);
  const activeChatUserRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages]);

  useEffect(() => {
    activeChatUserRef.current = Number(userId);
  }, [userId]);

  useEffect(() => {
    setMessages([]); // ✅ CLEAR OLD CHAT
  }, [userId]);

  useEffect(() => {
    if (role[0].toUpperCase() === "USER") {
      dispatch(fetchUserProfiles());
    };
  }, [dispatch, role]);

  // user online or offline
  useEffect(() => {
    if (!selectedUser || !myId) return;

    const otherUserId =
      Number(selectedUser.senderId) === Number(myId)
        ? Number(selectedUser.receiverId)
        : Number(selectedUser.senderId);

    api.get("/chat/online")
      .then(res => {
        const onlineUsers = (res.data || []).map(id => Number(id));

        console.log("all online (normalized):", onlineUsers);
        console.log("checking for:", otherUserId);

        const isOnline = onlineUsers.includes(otherUserId);
        setOnlineStatus(isOnline);
      })
      .catch(() => setOnlineStatus(false));

  }, [selectedUser, myId]);
  console.log("online : ", onlineStatus);

  /* FETCH ACCEPTED USERS */
  useEffect(() => {
    if (!myId) return;

    const fetchAcceptedRequests = async () => {
      try {
        const received = await api.get(`/friends/accepted/received/${myId}`);
        const sent = await api.get(`/friends/accepted/sent/${myId}`);

        const merged = [...received.data, ...sent.data];
        setAcceptedList(merged);

        if (merged.length > 0 && (!userId || isNaN(Number(userId)))) {
          const first = merged[0];
          const otherId =
            Number(first.senderId) === Number(myId)
              ? first.receiverId
              : first.senderId;

          navigate(`/dashboard/messages/${otherId}`);
        }

        const selected = merged.find(
          (c) =>
            Number(c.senderId) === Number(userId) ||
            Number(c.receiverId) === Number(userId)
        );
        setSelectedUser(selected || null);
      } catch (err) {
        console.error("Error fetching accepted list:", err);
      }
    };

    fetchAcceptedRequests();
  }, [myId, userId, navigate]);

  /* LOAD CHAT HISTORY */
  useEffect(() => {
    if (!myId) return;
    if (!userId || isNaN(Number(userId))) return;

    api.get(`/chat/conversation/${myId}/${Number(userId)}`)
      .then((res) => {
        setMessages(res.data.content || []);
      })
      .catch((err) => console.error("Error loading messages:", err));
  }, [myId, userId]);

  /* CHECK PREMIUM */
  useEffect(() => {
    if (!myId) return;

    dispatch(fetchMyProfile(myId))
      .then((data) => {
        setIsPremium(Boolean(data.payload?.premium));
      })
      .catch(() => setIsPremium(false));
  }, [myId, dispatch]);

  /* === FIXED WEBSOCKET === */
  useEffect(() => {
    if (!myId) return;

    console.log("🔄 Initializing WebSocket for user:", myId);

    if (!stompClientRef.current) {
      const wsUrl = backendIP.replace("/api", "") + `/ws-chat?userId=${myId}`;
      console.log("🌐 Connecting to:", wsUrl);

      const sock = new SockJS(wsUrl);

      const client = new Client({
        webSocketFactory: () => sock,
        reconnectDelay: 5000,
        connectHeaders: {
          Authorization: `Bearer ${token}`
        },

        onConnect: () => {
          console.log("🟢 STOMP Connected as:", myId);

          // SUBSCRIBE HERE (IMPORTANT)
          const subscription = client.subscribe(
            "/user/queue/messages",
            (msg) => {
              console.log("📩 Live message received:", msg.body);
              handleIncoming(JSON.parse(msg.body));
            },
            { id: "chat-sub" }
          );

          console.log("📡 Subscribed to /user/queue/messages:", subscription);
        },

        onStompError: (frame) => {
          console.error("❌ STOMP Error:", frame.headers["message"]);
          console.error("➡️ Details:", frame.body);
        },

        onWebSocketClose: () => {
          console.warn("⚠️ Chat WebSocket closed. Attempting reconnection...");
        },

        onWebSocketError: (err) => {
          console.error("🚫 WebSocket Error:", err);
        }
      });

      client.activate();
      stompClientRef.current = client;
    }

    return () => {
      if (stompClientRef.current) {
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
    };

  }, [myId]);

  /* SEND MESSAGE */
  const handleSend = () => {
    if (!message.trim() || !selectedUser) return;

    const receiverId =
      Number(selectedUser.senderId) === Number(myId)
        ? selectedUser.receiverId
        : selectedUser.senderId;

    const msgBody = {
      senderId: myId,
      receiverId,
      message,
      timestamp: new Date().toISOString(),
    };

    console.log("📤 Sending message:", msgBody);

    setMessages((prev) => [...prev, msgBody]);
    setMessage("");

    if (stompClientRef.current?.connected) {
      stompClientRef.current.publish({
        destination: `/app/chat.send/${receiverId}`,
        body: JSON.stringify(msgBody),
      });

      console.log(
        `🚀 Published to /app/chat.send/${receiverId}`,
        JSON.stringify(msgBody)
      );
    } else {
      console.error("❌ Cannot send — STOMP is NOT connected");
    }
  };

  /* FILTER CONTACTS */
  const filteredContacts = acceptedList.filter((c) => {
    const name =
      Number(c.senderId) === Number(myId)
        ? c.receiverName
        : c.senderName;

    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleIncoming = (body) => {
    if (!body || !body.senderId || !body.receiverId) return;

    const sender = Number(body.senderId);
    const receiver = Number(body.receiverId);
    const me = Number(myId);
    const activeUser = activeChatUserRef.current;

    const isThisChat =
      (sender === me && receiver === activeUser) ||
      (sender === activeUser && receiver === me);

    if (!isThisChat) {
      // Message belongs to another chat → ignore in UI
      return;
    }

    setMessages((prev) => [...prev, body]);
  };

  const getUserImageById = (id) => {
    if (!profiles || profiles.length === 0) return "/default-avatar.png";

    const user = profiles.find((p) => Number(p.id) === Number(id));

    if (!user || !user.updatePhoto) {
      return "/default-avatar.png";
    }
    return user.updatePhoto ? user.updatePhoto : user.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png";
  };

  return (
    <View style="chatpage-container">
      {/* LEFT PANEL */}
      <View style="chatlist-container">
        <View style="chatlist-header d-flex justify-content-center align-items-center">
          <img src="/saathjanam_logo.png" alt="" height="50" />
          <h3>SaathJanam</h3>
        </View>

        <View style="search-container">
          <FiSearch size={18} color="#666" />
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style="search-input"
          />
        </View>

        <View style="chatlist-scroll">
          {filteredContacts.length > 0 ? (
            filteredContacts.map((c) => {
              const otherId =
                Number(c.senderId) === Number(myId)
                  ? c.receiverId
                  : c.senderId;
              const name =
                Number(c.senderId) === Number(myId)
                  ? c.receiverName
                  : c.senderName;
              const img =
                Number(c.senderId) === Number(myId)
                  ? c.receiverImage
                  : c.senderImage;

              return (
                <View
                  key={c.requestId}
                  style={`chatlist-item ${Number(otherId) === Number(userId)
                    ? "active-contact"
                    : ""
                    }`}
                  onClick={() =>
                    navigate(`/dashboard/messages/${otherId}`)
                  }
                >
                  {/* <img
                    src={img}
                    alt={name}
                    style="chatlist-avatar"
                  /> */}
                  <img
                    src={getUserImageById(otherId)}
                    alt={name}
                    style="chatlist-avatar"
                    onError={(e) => (e.target.src = "/default-avatar.png")}
                  />
                  <View>
                    <h4>{name}</h4>
                    <p>Click to chat</p>
                  </View>
                </View>
              );
            })
          ) : (
            <p style="no-contacts">No contacts found</p>
          )}
        </View>
      </View>

      {/* RIGHT PANEL */}
      <View style="chatwindow-container">
        {selectedUser ? (
          <View style="chatwindow-header">
            <View style="chatwindow-user">
              {/* <img
                src={
                  Number(selectedUser.senderId) === Number(myId) ? selectedUser.receiverImage : selectedUser.senderImage
                }
                alt=""
                style="chatwindow-avatar"
              /> */}
              <img
                src={getUserImageById(
                  Number(selectedUser.senderId) === Number(myId) ? selectedUser.receiverId : selectedUser.senderId
                )}
                alt="User"
                style="chatwindow-avatar"
                onError={(e) => (e.target.src = "/default-avatar.png")}
              />

              <View>
                <h4>
                  {Number(selectedUser.senderId) === Number(myId)
                    ? selectedUser.receiverName
                    : selectedUser.senderName}
                </h4>
                <Text
                  style={`active-status ${onlineStatus ? "online" : "offline"}`}
                >
                  {onlineStatus ? "Online" : "Offline"}
                </Text>
                {/* <Text style="active-status">Active now</Text> */}
              </View>
            </View>
          </View>
        ) : (
          <View style="select-user">Select a user to start chatting</View>
        )}

        <View style="chatwindow-messages">
          {messages.map((msg, idx) => (
            <View
              key={idx}
              style={`chat-bubble ${Number(msg.senderId) === Number(myId)
                ? "my-message"
                : "their-message"
                }`}
            >
              <View style={!isPremium && Number(msg.senderId) !== Number(myId) ? "blur-message" : ""}>
                {!isPremium && Number(msg.senderId) !== Number(myId) ? "Premium message" : msg.message}
              </View>

              <View style="chat-time">
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </View>
            </View>
          ))}
          <View ref={messagesEndRef} />
        </View>

        <View style="chatwindow-input">
          {isPremium ? (
            <View style="chat-input-box">
              <input
                type="text"
                placeholder="Write a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                style="msg-input"
              />
              <button onClick={handleSend} style="send-button">
                <FiSend size={18} />
              </button>
            </View>
          ) : (
            <View style="premium-warning">
              You need a Premium Subscription to send messages.
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default ChatWindow;