import { View, Text } from 'react-native';
import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { FaUser, FaUserFriends, FaMapMarkerAlt, FaBriefcase, FaGraduationCap, FaRing, FaBookOpen, FaUserCheck } from "react-icons/fa";
import "../styleSheets/register.css";
import axios from "axios";
import backendIP from "../api/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

/* -------------------------------------------------------------
   INITIAL VALUES
------------------------------------------------------------- */
const initialValues = {
  profileFor: "",
  gender: "",
  firstName: "",
  lastName: "",
  dobDay: "",
  dobMonth: "",
  dobYear: "",
  dateOfBirth: "",
  age: "",
  religion: "",
  caste: "",
  subCaste: "",
  motherTongue: "",
  country: "",
  city: "",
  maritalStatus: "",
  noOfChildren: "",
  height: "",
  highestEducation: "",
  collegeName: "",
  sector: "",
  occupation: "",
  companyName: "",
  annualIncome: "",
  workLocation: "",
  emailId: "",
  mobileNumber: "",
  createPassword: "",
  role: "user",
};

/* -------------------------------------------------------------
   STEP-WISE VALIDATION
------------------------------------------------------------- */
const validationSchemas = [
  // STEP 1
  Yup.object({
    profileFor: Yup.string().required("Select one"),

    gender: Yup.string()
      .nullable()
      .when("profileFor", (profileFor, schema) => {
        if (
          profileFor === "Myself" ||
          profileFor === "My Friend" ||
          profileFor === "My Relative"
        ) {
          return schema.required("Select gender");
        }
        return schema.notRequired();
      }),
  }),

  // STEP 2
  Yup.object({
    firstName: Yup.string().required("First name is Required"),
    lastName: Yup.string().required("Last name is Required"),
    age: Yup.number().typeError("Age must be a number").required("Age is required")
      .min(18, "Minimum age is 18").max(60, "Maximum age is 60"),
    dobDay: Yup.number().typeError("Date must be a number").required("Date is required")
      .min(1, "Minimum date is 1").max(31, "Maximum date is 31"),
    dobMonth: Yup.number().typeError("Month must be a number").required("Month is required")
      .min(1, "Minimum month is 1").max(12, "Maximum month is 12"),
    dobYear: Yup.number().typeError("Year must be a number").required("Year is required"),
  }),

  // STEP 3
  Yup.object({
    religion: Yup.string().required("Religion is required"),
    caste: Yup.string().required("Caste is required"),
    subCaste: Yup.string().required("Sub-Caste is required"),
  }),

  // STEP 4
  Yup.object({
    country: Yup.string().required("Country is required"),
    city: Yup.string().required("City is required"),
  }),

  // STEP 5
  Yup.object({
    maritalStatus: Yup.string().required("marital Status required"),
    height: Yup.string().required("Height is required"),
  }),

  // STEP 6
  Yup.object({
    highestEducation: Yup.string().required("Required"),
    collegeName: Yup.string().required("Required"),
  }),

  // STEP 7
  Yup.object({
    sector: Yup.string().required("Required"),
    occupation: Yup.string().required("Required"),
    companyName: Yup.string().required("Required"),
  }),

  // STEP 8
  Yup.object({
    emailId: Yup.string().email("Invalid emailId").required("Email is Required"),
    mobileNumber: Yup.string()
      .matches(/^\d{10}$/, "Enter 10-digit mobile")
      .required("Required"),
    createPassword: Yup.string().required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        "Password must contain uppercase, lowercase, number, and special character"
      ),
  }),

  // STEP 9 (NO validation)
  Yup.object({}),
];

const Register = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 9;
  const navigate = useNavigate();

  const [emailVerified, setEmailVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  /* -------------------------------------------------------------
     NEXT STEP HANDLER
  ------------------------------------------------------------- */
  const nextStep = async (validateForm, setTouched) => {
    const allErrors = await validateForm();

    // Get only fields of current step
    const stepFields = Object.keys(validationSchemas[step - 1].fields);

    const stepErrors = {};
    stepFields.forEach((field) => {
      if (allErrors[field]) stepErrors[field] = allErrors[field];
    });

    // If current step has errors → touch only those
    if (Object.keys(stepErrors).length > 0) {
      const touchedFields = {};
      stepFields.forEach((field) => {
        touchedFields[field] = true;
      });

      setTouched((prev) => ({ ...prev, ...touchedFields }));
      return;
    }

    // Move to next step
    if (step < totalSteps) setStep(step + 1);
  };

  /* -------------------------------------------------------------
     PREVIOUS STEP
  ------------------------------------------------------------- */
  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = (values) => {
    // build ISO date
    const dateOfBirthStr = `${values.dobYear}-${values.dobMonth.padStart(2, "0")}-${values.dobDay.padStart(2, "0")}`;

    // Choose only the fields your backend expects — avoid sending empty strings
    const payload = {
      profileFor: values.profileFor || null,
      gender: values.gender || null,
      firstName: values.firstName || null,
      lastName: values.lastName || null,
      age: values.age ? Number(values.age) : null,
      dateOfBirth: dateOfBirthStr || null,
      religion: values.religion || null,
      caste: values.caste || null,
      subCaste: values.subCaste || null,
      motherTongue: values.motherTongue || null,
      country: values.country || null,
      city: values.city || null,
      maritalStatus: values.maritalStatus || null,
      noOfChildren: values.noOfChildren ? Number(values.noOfChildren) : null,
      height: values.height || null,
      highestEducation: values.highestEducation || null,
      collegeName: values.collegeName || null,
      sector: values.sector || null,
      occupation: values.occupation || null,
      companyName: values.companyName || null,
      annualIncome: values.annualIncome || null,
      workLocation: values.workLocation || null,
      emailId: values.emailId || null,
      mobileNumber: values.mobileNumber || null,
      createPassword: values.createPassword || null,
      role: values.role || "user"
    };

    console.log("Payload to server:", payload);

    axios.post(`${backendIP}/profiles/register`, payload)
      .then((response) => {
        console.log("Server Response:", response.data);
        toast.success("Registration successfull");
        navigate("/registration-success");
      })
      .catch((error) => {
        console.error("There was an error!", error.response ? error.response.data : error.message);
        toast.error("Registration failed");
      });
  };

  const sendEmailOtp = async (email) => {
    try {
      setLoading(true);
      await axios.post(`${backendIP}/auth/register/send-otp`, { email });
      setOtpSent(true);
      toast.success("OTP sent to your email");
    } catch (err) {
      toast.error("Failed to send OTP");
      console.log("error : ", err);
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailOtp = async (email) => {
    try {
      setLoading(true);

      const res = await axios.post(`${backendIP}/auth/register/verify-otp`,
        {
          email: email,
          otp: Number(otp)
        }
      );
      console.log("OTP verification response:", email, otp, res.data);

      if (res.data === "Email verified successfully") {
        setEmailVerified(true);
        toast.success("Email verified successfully");
      } else {
        toast.error("Invalid OTP");
      }
    } catch (err) {
      toast.error("OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------------------------------------
     RENDER STEP CONTENT
  ------------------------------------------------------------- */
  const renderStep = (values, setFieldValue, setTouched) => {
    switch (step) {
      /* ---------------------- STEP 1 ----------------------- */
      case 1:
        return (
          <>
            <View style="step-icon"><FaUserFriends /></View>
            <h2>This profile is for</h2>

            {/* PROFILE FOR OPTIONS */}
            <View style="option-group">
              {["Myself", "My Son", "My Daughter", "My Brother", "My Sister", "My Friend", "My Relative",].map((option) => (
                <button
                  type="button"
                  key={option}
                  style={`option-btn ${values.profileFor === option ? "selected" : ""
                    }`}
                  onClick={() => {
                    setFieldValue("profileFor", option);
                    setTouched({ profileFor: true });

                    // AUTO-SET GENDER LOGIC
                    if (option === "My Son" || option === "My Brother") {
                      setFieldValue("gender", "Male");
                      setTouched({ gender: true });
                    } else if (option === "My Daughter" || option === "My Sister") {
                      setFieldValue("gender", "Female");
                      setTouched({ gender: true });
                    } else {
                      // For Myself / My Friend / My Relative → Manual gender selection
                      setFieldValue("gender", "");
                    }
                  }}
                >
                  {option}
                </button>
              ))}
            </View>

            <ErrorMessage name="profileFor" component="View" style="error-text" />

            {/* MANUAL GENDER SELECTION ONLY FOR THESE */}
            {["Myself", "My Friend", "My Relative"].includes(values.profileFor) && (
              <>
                <h3 style="mt-3">
                  {values.profileFor === "My Friend"
                    ? "Is your friend Male or Female?"
                    : values.profileFor === "My Relative"
                      ? "Is your relative Male or Female?"
                      : "Are you Male or Female?"}
                </h3>

                <View style="option-group">
                  {["Male", "Female"].map((g) => (
                    <button
                      type="button"
                      key={g}
                      style={`option-btn ${values.gender === g ? "selected" : ""
                        }`}
                      onClick={() => {
                        setFieldValue("gender", g);
                        setTouched({ gender: true });
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </View>

                <ErrorMessage name="gender" component="View" style="error-text" />
              </>
            )}
          </>
        );

      /* ---------------------- STEP 2 ----------------------- */
      case 2:
        return (
          <>
            <View style="step-icon"><FaUser /></View>
            <h2>Tell us about you</h2>

            <Field style="form-input" name="firstName" placeholder="First Name" />
            <ErrorMessage name="firstName" component="View" style="error-text" />

            <Field style="form-input" name="lastName" placeholder="Last Name" />
            <ErrorMessage name="lastName" component="View" style="error-text" />

            <Field style="form-input" name="age" placeholder="Enter your Age" />
            <ErrorMessage name="age" component="View" style="error-text" />

            <label style="form-label">Date of Birth</label>
            <View style="dob-fields">
              <Field name="dobDay" placeholder="DD" style="form-input dobInput" />
              <Field name="dobMonth" placeholder="MM" style="form-input dobInput" />
              <Field name="dobYear" placeholder="YYYY" style="form-input dobInput" />
            </View>

            <ErrorMessage name="dobDay" component="View" style="error-text" />
            <ErrorMessage name="dobMonth" component="View" style="error-text" />
            <ErrorMessage name="dobYear" component="View" style="error-text" />
          </>
        );

      /* ---------------------- STEP 3 ----------------------- */
      case 3:
        return (
          <>
            <View style="step-icon"><FaBookOpen /></View>
            <h2>Religion & Community</h2>

            <Field as="select" name="religion" style="form-select">
              <option value="" disabled>Select your Religion</option>
              <option value={"Christian"}>Christian</option>
              <option value={"Hindu"}>Hindu</option>
              <option value={"Muslim"}>Muslim</option>
              <option value={"Sikh"}>Sikh</option>
            </Field>

            <ErrorMessage name="religion" component="View" style="error-text" />

            <Field as="select" name="motherTongue" style="form-select">
              <option value="" disabled>Select your Mother Tongue</option>
              <option value={"English"}>English</option>
              <option value={"Hindi"}>Hindi</option>
              <option value={"Kannada"}>Kannada</option>
              <option value={"Malayali"}>Malayali</option>
              <option value={"Marathi"}>Marathi</option>
              <option value={"Punjabi"}>Punjabi</option>
              <option value={"Tamil"}>Tamil</option>
              <option value={"Telugu"}>Telugu</option>
            </Field>

            <ErrorMessage name="motherTongue" component="View" style="error-text" />

            <Field as="select" name="caste" style="form-select">
              <option value="" disabled>Select your Caste</option>
              <option value={"BC"}>BC</option>
              <option value={"OC"}>OC</option>
              <option value={"SC & ST"}>SC & ST</option>
              <option value={"OBC"}>OBC</option>
            </Field>

            <ErrorMessage name="caste" component="View" style="error-text" />

            <Field name="subCaste" style="form-input" placeholder="Sub-community *" />
            <ErrorMessage name="subCaste" component="View" style="error-text" />
          </>
        );

      /* ---------------------- STEP 4 ----------------------- */
      case 4:
        return (
          <>
            <View style="step-icon"><FaMapMarkerAlt /></View>
            <h2>Where do you live?</h2>

            <Field as="select" name="country" style="form-select">
              <option value={""} disabled>Select your Country</option>
              <option value={"India"}>India</option>
              <option value={"USA"}>USA</option>
              <option value={"UK"}>UK</option>
              <option value={"Canada"}>Canada</option>
              <option value={"Australia"}>Australia</option>
            </Field>

            <Field name="city" style="form-input" placeholder="City" />
            <ErrorMessage name="city" component="View" style="error-text" />
          </>
        );

      /* ---------------------- STEP 5 ----------------------- */
      case 5:
        return (
          <>
            <View style="step-icon"><FaUserCheck /></View>
            <h2>Marital Status & Height</h2>
            <Field as="select" name="maritalStatus" style="form-select">
              <option value={""} disabled>Select your Marital Status</option>
              <option value={"Single"}>Single</option>
              <option value={"Divorced"}>Divorced</option>
              <option value={"Widowed"}>Widowed</option>
            </Field>

            <Field name="noOfChildren" style="form-input" placeholder="Number Of Childern (Optional)" />

            <Field as="select" name="height" style="form-select">
              <option value={""} disabled>Select your Height</option>
              <option value={"4 ft 5 in (134 cm)"}>4 ft 5 in (134 cm)</option>
              <option value={"5 ft 0 in (152 cm)"}>5 ft 0 in (152 cm)</option>
              <option value={"5 ft 5 in (165 cm)"}>5 ft 5 in (165 cm)</option>
              <option value={"6 ft 0 in (183 cm)"}>6 ft 0 in (183 cm)</option>
              <option value={"6 ft 5 in (196 cm)"}>6 ft 5 in (196 cm)</option>
            </Field>
          </>
        )

      /* ---------------------- STEP 6 ----------------------- */
      case 6:
        return (
          <>
            <View style="step-icon"><FaGraduationCap /></View>
            <h2>Education</h2>

            <Field as="select" name="highestEducation" style="form-select">
              <option value={""} disabled>Select your higher Qualification</option>
              <option value={"B.E / B.Tech"}>B.E / B.Tech</option>
              <option value={"Degree"}>Degree</option>
              <option value={"Intermediate"}>Intermediate</option>
              <option value={"M.E / M.Tech"}>M.E / M.Tech</option>
              <option value={"MBA"}>MBA</option>
              <option value={"PhD"}>PhD</option>
              <option value={"Tenth"}>Tenth</option>
            </Field>

            <Field name="collegeName" style="form-input" placeholder="College / University Name" />
            <ErrorMessage name="collegeName" component="View" style="error-text" />
          </>
        );

      /* ---------------------- STEP 7 ----------------------- */
      case 7:
        return (
          <>
            <View style="step-icon"><FaBriefcase /></View>
            <h2>Career Details</h2>

            <Field as="select" name="sector" placeholder="Sector" style="form-select">
              <option value={""} disabled>Select your sector</option>
              <option value={"Bussiness"}>Bussiness</option>
              <option value={"Government"}>Government</option>
              <option value={"Private"}>Private</option>
              <option value={"Self Employeed"}>Self Employeed</option>
              <option value={"Not Working"}>Not Working</option>
            </Field>

            <Field name="occupation" style="form-input" placeholder="Your Profession" />
            <ErrorMessage name="occupation" component="View" style="error-text" />

            <Field name="companyName" style="form-input" placeholder="Company Name" />
            <ErrorMessage name="companyName" component="View" style="error-text" />

            <Field name="workLocation" style="form-input" placeholder="Enter your working Location" />

            <Field as="select" name="annualIncome" style="form-select">
              <option value={""} disabled>Select your yearly Income</option>
              <option value={"Below ₹ 1 Lakh yearly"}>Below ₹ 1 Lakh yearly</option>
              <option value={"₹ 1 to 3 Lakh yearly"}>₹ 1 to 3 Lakh yearly</option>
              <option value={"₹ 3 to 5 Lakh yearly"}>₹ 3 to 5 Lakh yearly</option>
              <option value={"₹ 5 to 7 Lakh yearly"}>₹ 5 to 7 Lakh yearly</option>
              <option value={"₹ 7 to 10 Lakh yearly"}>₹ 7 to 10 Lakh yearly</option>
              <option value={"₹ 10 to 15 Lakh yearly"}>₹ 10 to 15 Lakh yearly</option>
              <option value={"Above ₹ 15 Lakh yearly"}>Above ₹ 15 Lakh yearly</option>
            </Field>
          </>
        );

      /* ---------------------- STEP 8 ----------------------- */
      case 8:
        return (
          <>
            <View style="step-icon"><FaUser /></View>
            <h2>Contact Information</h2>

            {/* EMAIL */}
            <View style="email-verify-box">
              <Field
                name="emailId"
                style="form-input"
                placeholder="Email Address"
                disabled={emailVerified}
                onChange={(e) => { setFieldValue("emailId", e.target.value); }}
              />

              {!emailVerified && (
                <button
                  type="button"
                  style="verify-btn"
                  disabled={!values.emailId || loading}
                  onClick={() => sendEmailOtp(values.emailId)}
                >
                  {
                    loading ? (
                      <Text style="btn-loader" />
                    ) : otpSent ? ("Resend OTP") : ("Verify Email")
                  }
                </button>
              )}

              {emailVerified && (
                <Text style="verified-text">✅ Verified</Text>
              )}
            </View>

            <ErrorMessage name="emailId" component="View" style="error-text" />

            {/* OTP */}
            {otpSent && !emailVerified && (
              <View style="otp-box">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                  style="form-input"
                />
                <button
                  type="button"
                  style="verify-btn"
                  disabled={!otp || loading}
                  onClick={() => verifyEmailOtp(values.emailId)}
                >
                  Confirm OTP
                </button>
              </View>
            )}

            <Field name="mobileNumber" style="form-input" placeholder="Mobile Number" />
            <ErrorMessage name="mobileNumber" component="View" style="error-text" />

            <Field name="createPassword" style="form-input" placeholder="Create Password" />
            <ErrorMessage name="createPassword" component="View" style="error-text" />
          </>
        );

      /* ---------------------- STEP 9 ----------------------- */
      case 9:
        return (
          <>
            <View style="step-icon"><FaRing /></View>
            <h2>Confirm & Submit</h2>
            <p>Please review your details and submit your profile.</p>

            <button type="submit" style="submit-btn">
              Create My Profile
            </button>
          </>
        );

      default:
        return null;
    }
  };

  /* -------------------------------------------------------------
     MAIN RETURN
  ------------------------------------------------------------- */
  return (
    <View style="matrimony-container">
      <View style="form-wrapper">

        {/* PROGRESS BAR */}
        <View style="progress-bar-container">
          <View
            style="progress-bar"
            style={{ width: `${(step / totalSteps) * 100}%` }}
          ></View>
        </View>

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchemas[step - 1]}
          onSubmit={handleSubmit}
        >
          {({ values, validateForm, setTouched, setFieldValue }) => (
            <Form style="fade-in">

              {renderStep(values, setFieldValue, setTouched)}

              {/* NAVIGATION BUTTONS */}
              <View style="nav-buttons d-flex justify-content-evenly" style={{ marginTop: 25 }}>
                {step > 1 && (
                  <button type="button" style="back-btn" onClick={prevStep}>
                    Back
                  </button>
                )}
                {step < totalSteps && (
                  <button
                    type="button"
                    style="next-btn"
                    disabled={step === 8 && !emailVerified}
                    onClick={() => nextStep(validateForm, setTouched)}
                  >
                    NEXT
                  </button>
                )}
              </View>

            </Form>
          )}
        </Formik>
      </View>
    </View>
  );
};

export default Register;