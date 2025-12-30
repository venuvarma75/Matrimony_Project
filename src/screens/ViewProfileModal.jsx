import { View, Text } from 'react-native';
import React, { useEffect } from "react";
import "../styleSheets/ViewProfileModal.css";
import backendIP from "../api/api";

export default function ViewProfileModal({ profile = {}, onClose = () => {}, anchorRect = null }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!profile) return null;

  // destructure safely, fallbacks are "—"
  const {
    firstName = "—",
    lastName = "—",
    age,
    gender = "—",
    height = "—",
    religion = "",
    community = "",
    motherTongue = "—",
    maritalStatus = "—",
    siblings = "—",
    highestEducation = "—",
    occupation = "—",
    annualIncome = "—",
    city = "—",
    state = "—",
    country = "—",
    family = {},
    bio = "",
    photos = [],
    phone = "",
    email = "",
    id,
    updatePhoto : image,
  } = profile;

  const imgSrc = `${backendIP.replace("/api", "")}/profile-photos/${image}` || photos[0] || "/mnt/data/Screenshot 2025-11-21 110558.png";
  // console.log("ViewProfileModal imgSrc:", imgSrc);

  const handleBackdrop = (e) => {
    if (e.target.classList && (e.target.classList.contains("vp-backdrop") || e.target.classList.contains("vp-pop-backdrop"))) {
      onClose();
    }
  };

  // anchored small popover rendering (uses fixed positioning - viewport coords)
  const renderPopover = () => {
    if (!anchorRect) return null;

    const popupH = 340;
    const popupW = 500;
    const pad = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = anchorRect.right + pad;
    let top = anchorRect.top;

    if (left + popupW > vw - 12) left = anchorRect.left - popupW - pad;
    if (top + popupH > vh - 12) top = Math.max(12, vh - popupH - 12);

    left = Math.max(8, Math.min(left, vw - popupW - 8));
    top = Math.max(8, Math.min(top, vh - 80));

    return (
      <View style="vp-pop-backdrop" onClick={handleBackdrop}>
        <View
          style="vp-popover vp-popover-expanded"
          style={{ position: "fixed", left, top, width: popupW, maxHeight: popupH, zIndex: 2000,}}
          onClick={(e) => e.stopPropagation()}
        >
          <button style="vp-close-small" onClick={onClose} aria-label="Close">✕</button>

          <View style="vp-pop-row">
            <View style="vp-passport-small">
              <img src={imgSrc} alt={firstName} />
            </View>

            <View style="vp-info-small vp-info-scroll">
              <View style="vp-name-small">{firstName + " " + lastName} <Text style="vp-age-small">{age ? `${age} yrs` : ""}</Text></View>
              <View style="vp-subline-small">{gender} {height ? ` • ${height}` : ""}</View>

              <View style="vp-meta-small">
                <View><strong>Religion / Community:</strong> {religion || community || "—"}</View>
                <View><strong>Mother Tongue:</strong> {motherTongue}</View>
                <View><strong>Marital Status:</strong> {maritalStatus}</View>
                <View><strong>Siblings:</strong> {siblings}</View>
                <View><strong>Education:</strong> {highestEducation}</View>
                <View><strong>Occupation:</strong> {occupation}</View>
                <View><strong>Income:</strong> {annualIncome}</View>
                <View><strong>Location:</strong> {city}{state ? `, ${state}` : ""}{country ? `, ${country}` : ""}</View>
              </View>

              {bio && (
                <View style="vp-section-small">
                  <strong>About:</strong>
                  <View style="vp-bio-small">{bio}</View>
                </View>
              )}

              {family && Object.keys(family).length > 0 && (
                <View style="vp-section-small">
                  <strong>Family:</strong>
                  <ul style="vp-list-small">
                    {Object.entries(family).map(([k,v]) => (
                      <li key={k}><strong>{k}:</strong> {String(v)}</li>
                    ))}
                  </ul>
                </View>
              )}

              <View style="vp-contact-small">
                {phone && <View><strong>Phone:</strong> <a href={`tel:${phone}`}>{phone}</a></View>}
                {email && <View><strong>Email:</strong> <a href={`mailto:${email}`}>{email}</a></View>}
                {/* <View><strong>Profile ID:</strong> {id || "—"}</View> */}
              </View>

              <View style="vp-actions-small">
                <button style="connect-btn" onClick={() => alert("Send Request (mock)")}>Send Request</button>
                <button style="connect-btn secondary" onClick={() => alert("Message (mock)")}>Message</button>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderCentered = () => (
    <View style="vp-backdrop" onClick={handleBackdrop}>
      <View style="vp-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button style="vp-close" onClick={onClose} aria-label="Close">✕</button>

        <View style="vp-grid">
          <View style="vp-left">
            <View style="vp-main-image"><img src={imgSrc} alt={name} /></View>
            {photos && photos.length > 1 && (
              <View style="vp-photos-row">
                {photos.slice(0,6).map((p, i) => <img key={i} src={p} alt={`${name}-${i}`} style="vp-thumb" />)}
              </View>
            )}
          </View>

          <View style="vp-right">
            <h2 style="vp-name">{name} <Text style="vp-age">{age ? `${age} yrs` : ""}</Text></h2>

            <View style="vp-meta">
              <View><strong>Gender:</strong> {gender}</View>
              <View><strong>Height:</strong> {height}</View>
              <View><strong>Religion / Community:</strong> {religion || community || "—"}</View>
              <View><strong>Mother Tongue:</strong> {motherTongue}</View>
              <View><strong>Marital Status:</strong> {maritalStatus}</View>
              <View><strong>Siblings:</strong> {siblings}</View>
              <View><strong>Education:</strong> {highestEducation}</View>
              <View><strong>Occupation:</strong> {occupation}</View>
              <View><strong>Income:</strong> {annualIncome}</View>
              <View><strong>Location:</strong> {city}{state ? `, ${state}` : ""}{country ? `, ${country}` : ""}</View>
            </View>

            {bio && (
              <View style="vp-section">
                <h4>About</h4>
                <p style="vp-bio">{bio}</p>
              </View>
            )}

            {family && Object.keys(family).length > 0 && (
              <View style="vp-section">
                <h4>Family</h4>
                <ul style="vp-list">
                  {Object.entries(family).map(([k,v]) => <li key={k}><strong>{k}:</strong> {v}</li>)}
                </ul>
              </View>
            )}

            <View style="vp-contact">
              {phone && <View><strong>Phone:</strong> <a href={`tel:${phone}`}>{phone}</a></View>}
              {email && <View><strong>Email:</strong> <a href={`mailto:${email}`}>{email}</a></View>}
              {/* <View><strong>Profile ID:</strong> {id || "—"}</View> */}
            </View>

            <View style="vp-actions">
              <button style="connect-btn" onClick={() => alert("Send Request (mock)")}>Send Request</button>
              <button style="connect-btn secondary" onClick={() => alert("Message (mock)")}>Message</button>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  return anchorRect ? renderPopover() : renderCentered();
}
