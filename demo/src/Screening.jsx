
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Upload,
  ImagePlus,
  User,
  Eye,
  FileImage,
  X,
  CheckCircle,
  ShieldCheck,
  BrainCircuit,
  AlertCircle,
} from "lucide-react";

import "./Screening.css";

function Screening({ patients = [], onBack, setScreenings }) {
  const [selectedPatient, setSelectedPatient] = useState("");
  const [eye, setEye] = useState("Right");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const handleFile = (e) => {
    const uploadedFile = e.target.files?.[0];

    setError("");
    setResult(null);

    if (!uploadedFile) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(uploadedFile.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      setFile(null);
      setPreview("");
      e.target.value = "";
      return;
    }

    if (uploadedFile.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      setFile(null);
      setPreview("");
      e.target.value = "";
      return;
    }

    setFile(uploadedFile);
    setPreview(URL.createObjectURL(uploadedFile));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (requestRef.current) return;

    const patient = patients.find(({ id }) => id === selectedPatient);
    if (!patient) {
      setError("Please select a registered patient.");
      return;
    }

    if (!file) {
      setError("Please upload a fundus image.");
      return;
    }

    setError("");
    setResult(null);
    setBusy(true);
    const controller = new AbortController();
    requestRef.current = controller;
    const data = new FormData();
    data.append("image", file);

    try {
      const response = await fetch("/api/screen", {
        method: "POST",
        body: data,
        signal: controller.signal,
      });
      const prediction = await response.json().catch(() => null);
      if (!response.ok || !prediction) {
        throw new Error(prediction?.error || "CataNet is unavailable. Check the local server and try again.");
      }

      const label = prediction.prediction === "cataract_flagged"
        ? "Cataract flagged"
        : "Below cataract threshold";
      setResult({ ...prediction, label });
      setScreenings((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          patientId: patient.id,
          patientName: patient.name,
          date: new Date().toLocaleDateString(),
          result: label,
        },
      ]);
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof TypeError
          ? "Could not reach CataNet. Check the local server and try again."
          : error.message);
      }
    } finally {
      requestRef.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setPreview("");
    setResult(null);
    setError("");
  };

  return (
    <div className="screening-page">

      {/* HEADER */}

      <header className="screening-header">

        <div className="screening-brand">
          <div className="screening-logo">
            <Eye size={24} />
          </div>

          <div>
            <h2>CataSaarthi <span>AI</span></h2>
            <p>AI-assisted Eye Screening</p>
          </div>
        </div>

        <button className="screening-back" onClick={onBack}>
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

      </header>

      {/* TITLE */}

      <section className="screening-heading">
        <span>AI SCREENING MODULE</span>
        <h1>New Eye Screening</h1>
        <p>
          Upload a retinal fundus image to run CataNet-Scratch.
        </p>
      </section>

      {/* MAIN CONTENT */}

      <div className="screening-layout">

        <section className="screening-form-card">

          <div className="screening-card-heading">
            <div className="screening-heading-icon">
              <ImagePlus size={22} />
            </div>

            <div>
              <h3>Screening Details</h3>
              <p>Select patient and upload retinal image</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            {/* PATIENT SELECTION */}

            <div className="screening-field">
              <label>
                Select Registered Patient *
              </label>

              <div className="screening-select-wrap">
                <User size={18} />

                <select
                  value={selectedPatient}
                  onChange={(e) => {
                    setSelectedPatient(e.target.value);
                    setResult(null);
                  }}
                  disabled={busy}
                  required
                >
                  <option value="">Choose a patient</option>

                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name} ({patient.id})
                    </option>
                  ))}
                </select>
              </div>

              {patients.length === 0 && (
                <p className="screening-hint">
                  No patients registered. Please register a patient first.
                </p>
              )}
            </div>

            {/* EYE SELECTION */}

            <div className="screening-field">
              <label>Eye to be Screened *</label>

              <div className="eye-options">

                <button
                  type="button"
                  disabled={busy}
                  className={eye === "Right" ? "eye-option selected" : "eye-option"}
                  onClick={() => {
                    setEye("Right");
                    setResult(null);
                  }}
                >
                  <Eye size={18} />
                  Right Eye
                </button>

                <button
                  type="button"
                  disabled={busy}
                  className={eye === "Left" ? "eye-option selected" : "eye-option"}
                  onClick={() => {
                    setEye("Left");
                    setResult(null);
                  }}
                >
                  <Eye size={18} />
                  Left Eye
                </button>

              </div>
            </div>

            {/* IMAGE UPLOAD */}

            <div className="screening-field">
              <label>Upload Fundus Image *</label>

              {!preview ? (

                <label htmlFor="fundus-file" className="upload-area">

                  <div className="upload-icon">
                    <Upload size={27} />
                  </div>

                  <h4>Upload Retinal Fundus Image</h4>

                  <p>
                    Click to browse or choose an image from your computer
                  </p>

                  <span>
                    Supported formats: JPG, PNG, WEBP · Maximum 10 MB
                  </span>

                  <input
                    id="fundus-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFile}
                    disabled={busy}
                    hidden
                  />

                </label>

              ) : (

                <div className="image-preview-card">

                  <div className="preview-top">
                    <span>
                      <FileImage size={17} />
                      Image Preview
                    </span>

                    <button
                      type="button"
                      onClick={resetUpload}
                      disabled={busy}
                      aria-label="Remove uploaded image"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <img
                    src={preview}
                    alt="Uploaded fundus image preview"
                  />

                  <div className="file-information">
                    <CheckCircle size={17} />
                    <div>
                      <strong>{file.name}</strong>
                      <small>
                        {(file.size / (1024 * 1024)).toFixed(2)} MB
                      </small>
                    </div>
                  </div>

                </div>

              )}
            </div>

            {/* ERROR */}

            {error && (
              <div className="screening-error" role="alert">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {result && (
              <div className={result.prediction === "cataract_flagged"
                ? "screening-warning" : "screening-success"} role="status">
                {result.prediction === "cataract_flagged"
                  ? <AlertCircle size={19} /> : <CheckCircle size={19} />}
                <div>
                  <strong>{result.label}</strong>
                  <p>
                    {eye} eye · Model score {result.score.toFixed(4)} ·
                    Cutoff {result.threshold.toFixed(4)}
                  </p>
                  <p>CataNet-Scratch screening demo</p>
                </div>
              </div>
            )}

            {/* ACTIONS */}

            <div className="screening-actions">

              <button
                type="submit"
                className="screening-submit"
                disabled={busy || patients.length === 0 || !file}
              >
                <BrainCircuit size={19} />
                {busy ? "Analyzing…" : "Run CataNet Screening"}
              </button>

              <button
                type="button"
                className="screening-clear"
                disabled={busy}
                onClick={resetUpload}
              >
                Clear Image
              </button>

            </div>

          </form>

        </section>

        {/* SIDE INFORMATION */}

        <aside className="screening-info-card">

          <div className="screening-info-icon">
            <ShieldCheck size={28} />
          </div>

          <h3>Responsible AI Screening</h3>

          <p>
            CataSaarthi AI is designed to support preliminary
            cataract screening, not replace professional diagnosis.
          </p>

          <div className="screening-info-divider"></div>

          <div className="screening-info-point">
            <CheckCircle size={17} />
            <span>Use clear retinal fundus photographs.</span>
          </div>

          <div className="screening-info-point">
            <CheckCircle size={17} />
            <span>Verify the correct patient and eye.</span>
          </div>

          <div className="screening-info-point">
            <CheckCircle size={17} />
            <span>Obtain appropriate patient consent.</span>
          </div>

          <div className="screening-warning">
            <AlertCircle size={18} />
            <span>
              Use labeled demo fundus images. The model score is
              uncalibrated and the cutoff was selected on validation data.
            </span>
          </div>

          <div className="model-status">
            <span className="status-dot"></span>
            AI Model: CataNet-Scratch
          </div>

        </aside>

      </div>

      <footer className="screening-footer">
        © 2026 CataSaarthi AI · Responsible AI-assisted screening support
      </footer>

    </div>
  );
}

export default Screening;
