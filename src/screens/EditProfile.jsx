import { View, Text } from 'react-native';
import React, { useState, useEffect, useRef } from "react";
import "../styleSheets/EditProfile.css";
import { FaCamera, FaChevronRight, FaEdit, FaPlus } from "react-icons/fa";
import backendIP from "../api/api";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyProfile } from "../redux/thunk/myProfileThunk";
import imageCompression from "browser-image-compression";
import api from "../api/axiosInstance";
import { toast } from "react-toastify";

export default function EditProfile() {
  const { id, myProfile } = useSelector(state => state.auth);
  const dispatch = useDispatch();

  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState({});
  const [photo, setPhoto] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [openModal, setOpenModal] = useState(null);
  const [editBuffer, setEditBuffer] = useState({});

  const fileInputRef = useRef(null);

  console.log("profileData, id : ", profileData, id);

  /* ------------------ GET PROFILE ------------------ */
  useEffect(() => {
    if (!id) return;

    setLoading(true);

    dispatch(fetchMyProfile(id))
      .then((data) => {
        setProfileData(data.payload);
        const remotePhoto =
          data.payload?.updatePhoto ||
          data.payload?.photoUrl ||
          data.payload?.image ||
          data.payload?.avatar ||
          null;
        if (remotePhoto) {
          setPhoto(remotePhoto);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });

  }, [id, dispatch]);

  /* ------------------ Modal open ------------------ */
  const openSectionModal = (sectionKey) => {
    const sectionMap = {
      personal: {
        firstName: profileData.firstName || "",
        lastName: profileData.lastName || "",
        mobileNumber: profileData.mobileNumber || "",
        dateOfBirth: profileData.dateOfBirth || profileData.dob || "",
        gender: profileData.gender || "",
        motherTongue: profileData.motherTongue || "",
        maritalStatus: profileData.maritalStatus || "",
        location: profileData.location || "",
        about: profileData.about || "",
        state: profileData.state || "",
        sports: profileData.sports || "",
        aboutYourself: profileData.aboutYourself || "",
        isChildrenLivingWithYou: profileData.isChildrenLivingWithYou ? "true" : "false" || "",
      },
      basics: {
        height: profileData.height || "",
        weight: profileData.weight || "",
        bodyType: profileData.bodyType || "",
        complexion: profileData.complexion || ""
      },
      educationCareer: {
        highestEducation: profileData.highestEducation || "",
        collegeName: profileData.collegeName || "",
        // employedIn: profileData.employedIn || "",
        sector: profileData.sector || "",
        occupation: profileData.occupation || "",
        companyName: profileData.companyName || "",
        annualIncome: profileData.annualIncome || "",
        workLocation: profileData.workLocation || "",
        country: profileData.country || "",
        city: profileData.city || ""
      },
      family: {
        fatherName: profileData.fatherName || "",
        motherName: profileData.motherName || "",
        numberOfBrothers: profileData.numberOfBrothers || "",
        numberOfSisters: profileData.numberOfSisters || "",
        familyStatus: profileData.familyStatus || "",
        familyType: profileData.familyType || ""
      },
      astro: {
        rashi: profileData.rashi || "",
        nakshatra: profileData.nakshatra || "",
        dosham: profileData.dosham || "",
        ascendant: profileData.ascendant || "",
        basicPlanetaryPosition: profileData.basicPlanetaryPosition || ""
      },
      partnerPrefs: {
        ageRange: profileData.partnerAgeRange || "",
        religion: profileData.partnerReligion || "",
        education: profileData.partnerEducation || "",
        work: profileData.partnerWork || "",
        hobbies: Array.isArray(profileData.partnerHobbies) ? profileData.partnerHobbies : (profileData.partnerHobbies?.split?.(",") || [])
      }
    };

    setEditBuffer(sectionMap[sectionKey] || {});
    setOpenModal(sectionKey);
  };

  /* ------------------ Save edited section ------------------ */
  const saveSection = async () => {
    try {
      const updatedProfile = { ...profileData, ...editBuffer, id }; // ✅ fixed

      if (Array.isArray(updatedProfile.hobbies)) {
        updatedProfile.hobbies = updatedProfile.hobbies.join(",");
      }

      if (Array.isArray(updatedProfile.partnerHobbies)) {
        updatedProfile.partnerHobbies = updatedProfile.partnerHobbies.join(",");
      }

      const res = await api.put(`/admin/update/${id}`, updatedProfile);

      setProfileData(updatedProfile);
      setOpenModal(null);
      setEditBuffer({});
      toast.success("Save updated successfully");

    } catch (err) {
      console.error("Error saving section:", err);
      toast.error("Failed to save changes");
    }
  };

  const cancelEdit = () => {
    setOpenModal(null);
    setEditBuffer({});
  };

  const handleEditInput = (key, value) =>
    setEditBuffer((p) => ({ ...p, [key]: value }));

  /* ------------------ Photo upload (preview only) ------------------ */
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // optional: limit max selected file size client side
    const MAX_ALLOWED_MB = 10; // you can change to 5 or 2
    if (file.size / (1024 * 1024) > MAX_ALLOWED_MB) {
      if (!window.confirm(`Selected file is > ${MAX_ALLOWED_MB}MB. Continue and compress?`)) {
        return;
      }
    }

    try {
      // compress
      const options = {
        maxSizeMB: 1,            // final max size in MB (tune as needed)
        maxWidthOrHeight: 1024,  // scale down big images
        useWebWorker: true,
        maxIteration: 10
      };
      const compressedFile = await imageCompression(file, options);

      // show preview from compressed blob (faster and smaller)
      const previewUrl = URL.createObjectURL(compressedFile);
      setPhoto(previewUrl); // temporary preview

      // upload compressed file
      await uploadPhoto(compressedFile);
    } catch (err) {
      console.error("Compression/upload failed", err);
      toast.error("Failed to compress or upload image");
    }
  };

  const uploadPhoto = async (file) => {
    if (!file || !id) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploadProgress(0);

      const res = await api.put(`/admin/photo/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.lengthComputable) return;
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percent);
        },
        timeout: 120000
      });

      // IMPORTANT: Prefer a response that returns a URL to the stored image (not Base64)
      // e.g. { photoUrl: "/uploads/users/123.jpg" } or full absolute url
      const payload = res?.data || {};
      const newUrlRaw = payload.updatePhoto || payload.photoUrl || payload.image || payload.avatar ||
        (payload.fileName ? `/profile-photos/${payload.fileName}` : null);

      if (newUrlRaw) {
        const img = new Image();
        img.src = newUrlRaw;

        img.onload = () => {
          setPhoto(newUrlRaw);
          setProfileData(p => ({ ...p, updatePhoto: newUrlRaw }));
        };

        // img.onerror = () => {
        //   toast.error("Image failed to load");
        // };
      }
      else {
        console.warn("Upload success but no returned URL from server. Using preview until refresh.");
      }

      toast.success("Photo uploaded successfully");

    } catch (err) {
      console.error("Photo upload failed:", err);
      toast.error("Photo upload failed");
    } finally {
      setUploadProgress(0);
    }
  };
  // console.log("updatePhoto : ", profileData.updatePhoto);

  const getProfileImage = () => {
    if (photo) return photo;

    if (profileData?.updatePhoto) return profileData.updatePhoto;

    return profileData?.gender === "Female" ? "/placeholder_girl.png" : "/placeholder_boy.png";
  };

  const Row = ({ label, value, onAction, actionText }) => (
    <View style="row">
      <View style="label">{label}</View>
      <View style="value">
        <View style="value-text">
          {Array.isArray(value) ? value.join(", ") : value || <em style="muted">Not specified</em>}
        </View>
        {actionText && (
          <button style="action-link" onClick={onAction}>
            {actionText} <FaChevronRight style="chev" />
          </button>
        )}
      </View>
    </View>
  );

  if (loading) return <View>Loading profile...</View>;

  return (
    <View style="edit-profile-page">
      <h3>Edit Profile</h3>

      <main style="page-content">
        <aside style="left-column">
          <View style="photo-card">
            <View style="photo-box">
              <img
                key={photo}
                src={getProfileImage()}
                alt="Profile"
                style="photo-preview"
              />

              <View
                style="camera-action"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                <FaCamera /> <Text>Change</Text>
              </View>

              <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileChange} />

              {/* ✅ Show upload progress while uploading */}
              {
                uploadProgress > 0 && uploadProgress < 100 && (
                  <View style="upload-progress">
                    Uploading... {uploadProgress}%
                  </View>
                )
              }
            </View>

            <View style="photo-caption">
              <View style="photo-name">{profileData?.fullName || `${profileData?.firstName || ""} ${profileData?.lastName || "Null"}`}</View>
              <View style="photo-sub">Active member • Verified</View>
            </View>
          </View>

          <View style="boxed small-box">
            <View style="box-header red">
              Basics & Lifestyle
              <button style="edit-inline" onClick={() => openSectionModal("basics")}>
                <FaEdit /> Edit
              </button>
            </View>
            <View style="box-body">
              <Row label="Height" value={profileData?.height} />
              <Row label="Weight" value={profileData.weight} />
              <Row label="Body Type" value={profileData.bodyType} />
              <Row label="Complexion" value={profileData.complexion} />
            </View>
          </View>

          <View style="boxed small-box">
            <View style="box-header red">
              Astrology
              <button style="edit-inline" onClick={() => openSectionModal("astro")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body">
              <Row label="Rashi" value={profileData.rashi} />
              <Row label="Nakshatra" value={profileData.nakshatra} />
              <Row label="Dosham" value={profileData.dosham} />
              <Row label="Ascendant" value={profileData.ascendant} />
              <Row label="Basic planetary position" value={profileData.basicPlanetaryPosition} />
            </View>
          </View>

          <View style="boxed small-box">
            <View style="box-header red">
              Family Details
              <button style="edit-inline" onClick={() => openSectionModal("family")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body">
              <Row label="Father Name" value={profileData.fatherName} />
              <Row label="Mother Name" value={profileData.motherName} />
              <Row label="Number of Brothers" value={profileData.numberOfBrothers} />
              <Row label="Number of Sisters" value={profileData.numberOfSisters} />
              <Row label="Family Status" value={profileData.familyStatus} />
              <Row label="Family Type" value={profileData.familyType} />
            </View>
          </View>
        </aside>

        <section style="right-column">
          <View style="main-card boxed">
            <View style="box-header red">
              Personal Details
              <button style="edit-inline" onClick={() => openSectionModal("personal")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body two-col">
              <View style="left-col underlined-block">
                <Row label="First Name" value={profileData.firstName} />
                <Row label="Last Name" value={profileData.lastName} />
                <Row label="Mobile Number" value={profileData.mobileNumber} />
                <Row label="Date of Birth" value={profileData.dateOfBirth || profileData.dob} />
                <Row label="Gender" value={profileData.gender} />
                <Row label="Mother Tongue" value={profileData.motherTongue} />
                <Row label="Marital Status" value={profileData.maritalStatus} />
                <Row label="Location" value={profileData.location} />
              </View>

              <View style="right-col underlined-block">
                <Row label="Highest Education" value={profileData.highestEducation} />
                <Row label="Occupation" value={profileData.occupation} />
                <Row label="Company" value={profileData.companyName} />
                <Row label="Experience" value={profileData.experience} />
                <Row label="Sector" value={profileData.sector} />
                <Row label="Sports " value={profileData.sports} />
                <Row label="Living with Childrens" value={profileData.isChildrenLivingWithYou ? "Yes" : "No"} />
                <Row label="State" value={profileData.state} />
              </View>
            </View>
          </View>

          <View style="boxed">
            <View style="box-header red">
              Education & Career
              <button style="edit-inline" onClick={() => openSectionModal("educationCareer")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body two-col">
              <View style="left-col underlined-block">
                <Row label="Highest Education" value={profileData.highestEducation} />
                <Row label="College Name" value={profileData.collegeName} />
                {/* <Row label="Employed In" value={profileData.employedIn} /> */}
                <Row label="Sector" value={profileData.sector} />
              </View>
              <View style="right-col underlined-block">
                <Row label="Occupation" value={profileData.occupation} />
                <Row label="Company Name" value={profileData.companyName} />
                <Row label="Annual Income" value={profileData.annualIncome} />
                <Row label="Work Location" value={profileData.workLocation} />
                <Row label="Present Country" value={profileData.country} />
                <Row label="Present City" value={profileData.city} />
              </View>
            </View>
          </View>

          <View style="boxed">
            <View style="box-header red">
              Hobbies
              <button style="edit-inline" onClick={() => openSectionModal("personal")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body underlined-block">
              <Row label="Your Hobbies" value={(profileData.hobbies && profileData.hobbies.split?.(",")) || profileData.hobbies} />
            </View>
          </View>

          <View style="boxed">
            <View style="box-header red">
              Partner Preferences
              <button style="edit-inline" onClick={() => openSectionModal("partnerPrefs")}><FaEdit /> Edit</button>
            </View>
            <View style="box-body two-col">
              <View style="left-col underlined-block">
                <Row label="Age Range" value={profileData.partnerAgeRange} />
                <Row label="Religion" value={profileData.partnerReligion} />
              </View>
              <View style="right-col underlined-block">
                <Row label="Education" value={profileData.partnerEducation} />
                <Row label="Work" value={profileData.partnerWork} />
                <Row label="Partner Hobbies" value={(profileData.partnerHobbies && profileData.partnerHobbies.split?.(",")) || profileData.partnerHobbies} />
              </View>
            </View>
          </View>
        </section>
      </main>

      {/* ------------------ Modal ------------------ */}
      {openModal && (
        <View style="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && cancelEdit()}>
          <View style="modal-card">
            <View style="modal-header">
              <h3>Edit {modalTitleForKey(openModal)}</h3>
              <button style="modal-close" onClick={cancelEdit}>✕</button>
            </View>

            <View style="modal-body">
              {renderModalForm(openModal, editBuffer, handleEditInput)}
            </View>

            <View style="modal-footer">
              <button style="btn-outline" onClick={cancelEdit}>Cancel</button>
              <button style="btn-primary" onClick={saveSection}>Save</button>
            </View>
          </View>
        </View>
      )}
    </View>
  );

  /* ------------------ helpers ------------------ */

  function modalTitleForKey(key) {
    const titles = {
      personal: "Personal Details",
      basics: "Basics & Lifestyle",
      educationCareer: "Education & Career",
      family: "Family Details",
      astro: "Astro / Religious",
      partnerPrefs: "Partner Preferences",
    };
    return titles[key] || "Details";
  }

  function addHobbyToBuffer(field = "hobbies") {
    setEditBuffer((p) => ({ ...p, [field]: [...(p[field] || []), ""] }));
  }

  function updateHobbyInBuffer(field, idx, val) {
    const arr = [...(editBuffer[field] || [])];
    arr[idx] = val;
    setEditBuffer((p) => ({ ...p, [field]: arr }));
  }

  function renderModalForm(key, buffer, handleEditInputLocal) {
    // Use buffer to render, handleEditInputLocal to update single key
    switch (key) {
      case "basics":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Height</View>
              <input value={buffer.height || ""} onChange={(e) => handleEditInputLocal("height", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Weight</View>
              <input value={buffer.weight || ""} onChange={(e) => handleEditInputLocal("weight", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Body Type</View>
              <input value={buffer.bodyType || ""} onChange={(e) => handleEditInputLocal("bodyType", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Complexion</View>
              <input value={buffer.complexion || ""} onChange={(e) => handleEditInputLocal("complexion", e.target.value)} placeholder="Skin tone..."/>
            </label>
          </View>
        );

      case "family":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Father's Name</View>
              <input value={buffer.fatherName || ""} onChange={(e) => handleEditInputLocal("fatherName", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Mother's Name</View>
              <input value={buffer.motherName || ""} onChange={(e) => handleEditInputLocal("motherName", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Number of Brothers</View>
              <input value={buffer.numberOfBrothers || ""} onChange={(e) => handleEditInputLocal("numberOfBrothers", e.target.value)} placeholder="leave if no brothers..." />
            </label><label style="field"><View style="field-label">Number of Sisters</View>
              <input value={buffer.numberOfSisters || ""} onChange={(e) => handleEditInputLocal("numberOfSisters", e.target.value)} placeholder="leave if no sisters..." />
            </label>
            <label style="field"><View style="field-label">Family Status</View>
              <input value={buffer.familyStatus || ""} onChange={(e) => handleEditInputLocal("familyStatus", e.target.value)} placeholder="below or middle or above middle class..." />
            </label>
            <label style="field"><View style="field-label">Family Type</View>
              <input value={buffer.familyType || ""} onChange={(e) => handleEditInputLocal("familyType", e.target.value)} placeholder="nuclear or joint..." />
            </label>
          </View>
        );

      case "educationCareer":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Highest Education</View>
              <input value={buffer.highestEducation || ""} onChange={(e) => handleEditInputLocal("highestEducation", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">College Name</View>
              <input value={buffer.collegeName || ""} onChange={(e) => handleEditInputLocal("collegeName", e.target.value)} />
            </label>

            {/* <label style="field"><View style="field-label">Employed In</View>
              <input value={buffer.employedIn || ""} onChange={(e) => handleEditInputLocal("employedIn", e.target.value)} />
            </label> */}

            <label style="field"><View style="field-label">Sector</View>
              <input value={buffer.sector || ""} onChange={(e) => handleEditInputLocal("sector", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Occupation</View>
              <input value={buffer.occupation || ""} onChange={(e) => handleEditInputLocal("occupation", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Company Name</View>
              <input value={buffer.companyName || ""} onChange={(e) => handleEditInputLocal("companyName", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Annual Income</View>
              <input value={buffer.annualIncome || ""} onChange={(e) => handleEditInputLocal("annualIncome", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Work Location</View>
              <input value={buffer.workLocation || ""} onChange={(e) => handleEditInputLocal("workLocation", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Present City</View>
              <input value={buffer.city || ""} onChange={(e) => handleEditInputLocal("city", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Present Country</View>
              <input value={buffer.country || ""} onChange={(e) => handleEditInputLocal("country", e.target.value)} />
            </label>
          </View>
        );

      case "astro":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Rashi</View>
              <input value={buffer.rashi || ""} onChange={(e) => handleEditInputLocal("rashi", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Nakshatra</View>
              <input value={buffer.nakshatra || ""} onChange={(e) => handleEditInputLocal("nakshatra", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Dosham</View>
              <input value={buffer.dosham || ""} onChange={(e) => handleEditInputLocal("dosham", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Ascendant</View>
              <input value={buffer.ascendant || ""} onChange={(e) => handleEditInputLocal("ascendant", e.target.value)} />
            </label>
            <label style="field"><View style="field-label">Basic planetary position</View>
              <textarea rows="3" value={buffer.basicPlanetaryPosition || ""} onChange={(e) => handleEditInputLocal("basicPlanetaryPosition", e.target.value)} />
            </label>
          </View>
        );

      case "personal":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Full Name</View>
              <input value={buffer.fullName || `${buffer.firstName || ""} ${buffer.lastName || ""}`} onChange={(e) => handleEditInputLocal("fullName", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">First Name</View>
              <input value={buffer.firstName || ""} onChange={(e) => handleEditInputLocal("firstName", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Last Name</View>
              <input value={buffer.lastName || ""} onChange={(e) => handleEditInputLocal("lastName", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Mobile Number</View>
              <input value={buffer.mobileNumber || ""} onChange={(e) => handleEditInputLocal("mobileNumber", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Date of Birth</View>
              <input type="date" value={buffer.dateOfBirth || ""} disabled onChange={(e) => handleEditInputLocal("dateOfBirth", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Gender</View>
              <input value={buffer.gender || ""} onChange={(e) => handleEditInputLocal("gender", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Mother Tongue</View>
              <input value={buffer.motherTongue || ""} onChange={(e) => handleEditInputLocal("motherTongue", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Location</View>
              <input value={buffer.location || ""} onChange={(e) => handleEditInputLocal("location", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">State</View>
              <input value={buffer.state || ""} onChange={(e) => handleEditInputLocal("state", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Sports</View>
              <input value={buffer.sports || ""} onChange={(e) => handleEditInputLocal("sports", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">About Yourself</View>
              <textarea rows="4" value={buffer.aboutYourself || ""} onChange={(e) => handleEditInputLocal("aboutYourself", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Living with Childrens</View>
              <input value={buffer.isChildrenLivingWithYou || ""} onChange={(e) => handleEditInputLocal("isChildrenLivingWithYou", e.target.value)} placeholder="If Vieworced or widow have childern with you type true or false..." />
            </label>

            <View style="field">
              <View style="field-label">Hobbies</View>
              {(buffer.hobbies || []).map((h, i) => (
                <input key={i} style="hobby-input" value={h} onChange={(e) => updateHobbyInBuffer("hobbies", i, e.target.value)} placeholder={`Hobby ${i + 1}`} />
              ))}
              <button type="button" style="add-hobby-btn" onClick={() => addHobbyToBuffer("hobbies")}><FaPlus /> Add Hobby</button>
            </View>
          </View>
        );

      case "partnerPrefs":
        return (
          <View style="modal-form">
            <label style="field"><View style="field-label">Age Range</View>
              <input value={buffer.partnerAgeRange || ""} onChange={(e) => handleEditInputLocal("partnerAgeRange", e.target.value)} placeholder="type like 18 - 25 etc..."/>
            </label>

            <label style="field"><View style="field-label">Religion</View>
              <input value={buffer.partnerReligion || ""} onChange={(e) => handleEditInputLocal("partnerReligion", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Education</View>
              <input value={buffer.partnerEducation || ""} onChange={(e) => handleEditInputLocal("partnerEducation", e.target.value)} />
            </label>

            <label style="field"><View style="field-label">Work</View>
              <input value={buffer.partnerWork || ""} onChange={(e) => handleEditInputLocal("partnerWork", e.target.value)} />
            </label>

            <View style="field">
              <View style="field-label">Partner Hobbies</View>
              {(buffer.partnerHobbies || []).map((h, i) => (
                <input key={i} style="hobby-input" value={h} onChange={(e) => updateHobbyInBuffer("partnerHobbies", i, e.target.value)} placeholder={`Partner Hobby ${i + 1}`} />
              ))}
              <button type="button" style="add-hobby-btn" onClick={() => addHobbyToBuffer("partnerHobbies")}><FaPlus /> Add Hobby</button>
            </View>
          </View>
        );

      default:
        return <View>Editing not supported</View>;
    }
  }
};