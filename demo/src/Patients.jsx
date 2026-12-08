
import { useState } from "react";
import {
  ArrowLeft,
  UserPlus,
  Users,
  Search,
  User,
  Calendar,
  Phone,
  FileText,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";

import "./Patients.css";

function Patients({
  onBack,
  patients = [],
  setPatients,
}) {
  const [search, setSearch] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    phone: "",
    history: "",
    consent: false,
  });

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Reset registration form
  const resetForm = () => {
    setForm({
      name: "",
      age: "",
      gender: "",
      phone: "",
      history: "",
      consent: false,
    });
  };

  // Register new patient
  const handleSubmit = (e) => {
    e.preventDefault();

    if (typeof setPatients !== "function") {
      setSuccess("Patient storage is not connected. Please check Dashboard.jsx.");
      return;
    }

    const newPatient = {
      id: `PAT-${Date.now()}`,
      name: form.name.trim(),
      age: form.age,
      gender: form.gender,
      phone: form.phone,
      history: form.history,
      consent: form.consent,
    };

    setPatients((previous) => [
      ...previous,
      newPatient,
    ]);

    resetForm();

    setSuccess("Patient registered successfully!");

    setTimeout(() => {
      setSuccess("");
    }, 3000);
  };

  // Search patients
  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(search.toLowerCase()) ||
    patient.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="patients-page">

      {/* HEADER */}
      <header className="patients-header">

        <div className="patients-brand">
          <div className="patients-logo">
            <Users size={23} />
          </div>

          <div>
            <h2>
              CataSaarthi <span>AI</span>
            </h2>
            <p>Patient Management</p>
          </div>
        </div>

        <button
          className="back-button"
          onClick={onBack}
          type="button"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

      </header>

      {/* PAGE TITLE */}
      <section className="patients-heading">

        <span className="patients-label">
          PATIENT MANAGEMENT
        </span>

        <h1>Patient Registration</h1>

        <p>
          Register patient details before starting an AI-assisted screening.
        </p>

      </section>

      <div className="patients-layout">

        {/* REGISTRATION FORM */}
        <section className="registration-card">

          <div className="card-heading">

            <div className="heading-icon">
              <UserPlus size={21} />
            </div>

            <div>
              <h3>New Patient Details</h3>
              <p>Enter the patient's basic information</p>
            </div>

          </div>

          {/* SUCCESS MESSAGE */}
          {success && (
            <div className="success-message">
              <CheckCircle size={18} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* FULL NAME */}
            <div className="form-field">

              <label>Full Name *</label>

              <div className="patient-input">
                <User size={18} />

                <input
                  type="text"
                  name="name"
                  placeholder="Enter patient's full name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            {/* AGE AND GENDER */}
            <div className="form-row">

              <div className="form-field">

                <label>Age *</label>

                <div className="patient-input">
                  <Calendar size={18} />

                  <input
                    type="number"
                    name="age"
                    placeholder="Age"
                    min="1"
                    max="120"
                    value={form.age}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="form-field">

                <label>Gender *</label>

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>

              </div>

            </div>

            {/* PHONE */}
            <div className="form-field">

              <label>Contact Number</label>

              <div className="patient-input">
                <Phone size={18} />

                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter contact number"
                  pattern="[0-9]{10}"
                  maxLength="10"
                  value={form.phone}
                  onChange={handleChange}
                />
              </div>

            </div>

            {/* MEDICAL HISTORY */}
            <div className="form-field">

              <label>Relevant Medical History</label>

              <div className="textarea-wrapper">
                <FileText size={18} />

                <textarea
                  name="history"
                  placeholder="Enter relevant medical history (optional)"
                  rows="4"
                  value={form.history}
                  onChange={handleChange}
                />
              </div>

            </div>

            {/* CONSENT */}
            <label className="consent-label">

              <input
                type="checkbox"
                name="consent"
                checked={form.consent}
                onChange={handleChange}
                required
              />

              <span>
                I confirm that appropriate patient consent has been obtained
                for recording these details and proceeding with screening.
              </span>

            </label>

            {/* BUTTONS */}
            <div className="form-actions">

              <button
                type="submit"
                className="register-button"
              >
                <UserPlus size={18} />
                Register Patient
              </button>

              <button
                type="button"
                className="clear-button"
                onClick={resetForm}
              >
                Clear Form
              </button>

            </div>

          </form>

        </section>

        {/* INFORMATION CARD */}
        <aside className="patient-info-card">

          <div className="info-icon">
            <ShieldCheck size={27} />
          </div>

          <h3>Patient Information</h3>

          <p>
            Patient details help maintain organized screening records
            and support the healthcare review process.
          </p>

          <div className="info-divider"></div>

          <div className="info-point">
            <CheckCircle size={17} />
            <span>Maintain accurate patient information.</span>
          </div>

          <div className="info-point">
            <CheckCircle size={17} />
            <span>Obtain appropriate patient consent.</span>
          </div>

          <div className="info-point">
            <CheckCircle size={17} />
            <span>Protect patient confidentiality.</span>
          </div>

          <div className="privacy-note">
            <ShieldCheck size={17} />
            <span>
              Demo mode: do not enter real patient information until
              secure backend storage and access controls are implemented.
            </span>
          </div>

        </aside>

      </div>

      {/* REGISTERED PATIENTS */}
      <section className="registered-section">

        <div className="registered-heading">

          <div>
            <h3>Registered Patients</h3>
            <p>Patient records added during this session</p>
          </div>

          <div className="patient-count">
            <Users size={17} />
            {patients.length} Patients
          </div>

        </div>

        {/* SEARCH */}
        <div className="patient-search">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* EMPTY STATE OR PATIENT TABLE */}
        {filteredPatients.length === 0 ? (

          <div className="empty-patients">

            <div className="empty-patient-icon">
              <Users size={30} />
            </div>

            <h4>
              {patients.length === 0
                ? "No patients registered yet"
                : "No matching patients found"}
            </h4>

            <p>
              {patients.length === 0
                ? "Registered patient details will appear here."
                : "Try searching with a different name or patient ID."}
            </p>

          </div>

        ) : (

          <div className="registered-table-wrapper">

            <table className="registered-table">

              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Contact</th>
                </tr>
              </thead>

              <tbody>

                {filteredPatients.map((patient) => (

                  <tr key={patient.id}>

                    <td className="registered-id">
                      {patient.id}
                    </td>

                    <td>{patient.name}</td>
                    <td>{patient.age}</td>
                    <td>{patient.gender}</td>

                    <td>
                      {patient.phone || "Not provided"}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {/* FOOTER */}
      <footer className="patients-footer">
        © 2026 CataSaarthi AI · Responsible AI-assisted screening support
      </footer>

    </div>
  );
}

export default Patients;
