import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Upload,
  ImagePlus,
  User,
  Eye,
  FileImage,
  CheckCircle,
  ShieldCheck,
  BrainCircuit,
  AlertCircle,
} from "lucide-react";

import "./Screening.css";

const EYES = { left: "Left eye", right: "Right eye" };
const SIDES = Object.keys(EYES);
const LABELS = {
  cataract_flagged: "Cataract flagged",
  below_threshold: "Below cataract threshold",
};
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function EyeUpload({ side, upload, result, busy, onChange }) {
  const label = EYES[side];
  const inputId = `fundus-${side}`;
  const preview = upload?.preview;

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

  return (
    <div className="eye-upload">
      <h4>{label}</h4>
      <input
        className="screening-file-input"
        id={inputId}
        type="file"
        aria-label={`${label} fundus image`}
        accept={IMAGE_TYPES.join(",")}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) onChange(side, file);
        }}
        disabled={busy}
      />

      {upload ? (
        <div className="image-preview-card">
          <img src={preview} alt={`${label} fundus preview`} />
          <div className="file-information">
            <FileImage size={17} />
            <strong>{upload.file.name}</strong>
          </div>
          <label htmlFor={inputId} className="screening-retake">Retake image</label>
        </div>
      ) : (
        <label htmlFor={inputId} className="upload-area">
          <span className="upload-icon"><Upload size={25} /></span>
          <strong>Choose fundus image</strong>
          <span>JPG, PNG, WEBP · Up to 10 MB</span>
        </label>
      )}

      {result?.error && (
        <div className="screening-error" role="alert">
          <AlertCircle size={17} />
          <div>
            <strong>Retake required</strong>
            <p>{result.error}</p>
          </div>
        </div>
      )}

      {result?.prediction && (
        <div
          className={result.prediction === "cataract_flagged"
            ? "screening-warning eye-result" : "screening-success eye-result"}
          role="status"
        >
          {result.prediction === "cataract_flagged"
            ? <AlertCircle size={17} /> : <CheckCircle size={17} />}
          <div>
            <strong>{LABELS[result.prediction]}</strong>
            <p>Model score {result.score.toFixed(6)} · Cutoff {result.threshold.toFixed(6)}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Screening({ patients = [], onBack, setScreenings }) {
  const [selectedPatient, setSelectedPatient] = useState("");
  const [uploads, setUploads] = useState({});
  const [results, setResults] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  const handleFile = (side, file) => {
    setError("");
    let fileError;
    if (file.type && !IMAGE_TYPES.includes(file.type)) {
      fileError = "Please upload a JPG, PNG, or WEBP image.";
    } else if (!file.size) {
      fileError = "The image is empty. Choose another image.";
    } else if (file.size > MAX_IMAGE_BYTES) {
      fileError = "Image size must be 10 MB or less.";
    }

    const upload = fileError ? null : { file, preview: URL.createObjectURL(file) };
    setUploads((previous) => ({ ...previous, [side]: upload }));
    setResults((previous) => ({
      ...previous,
      [side]: fileError ? { error: fileError } : null,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (requestRef.current) return;

    const patient = patients.find(({ id }) => id === selectedPatient);
    if (!patient) {
      setError("Please select a registered patient.");
      return;
    }

    if (!SIDES.every((side) => uploads[side])) {
      setError("Please upload a fundus image for each eye.");
      return;
    }

    const data = new FormData();
    for (const side of SIDES) {
      data.append(`${side}_image`, uploads[side].file);
    }

    setError("");
    setResults({});
    setBusy(true);
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await fetch("/api/screen/both", {
        method: "POST",
        body: data,
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.eyes?.left || !payload?.eyes?.right) {
        throw new Error(payload?.error || "Screening is unavailable. Check the local server and try again.");
      }
      if (controller.signal.aborted) return;

      const eyes = payload.eyes;
      setResults(eyes);
      if (SIDES.every((side) => eyes[side].prediction)) {
        const flagged = SIDES.some((side) => eyes[side].prediction === "cataract_flagged");
        const screening = {
          id: crypto.randomUUID(),
          patientId: patient.id,
          patientName: patient.name,
          date: new Date().toLocaleDateString(),
          result: flagged ? LABELS.cataract_flagged : LABELS.below_threshold,
          eyeResults: SIDES.map((side) => ({
            eye: EYES[side],
            label: LABELS[eyes[side].prediction],
          })),
        };
        setScreenings((previous) => [...previous, screening]);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof TypeError
          ? "Could not reach the screening server. Check that it is running and try again."
          : error.message);
      }
    } finally {
      requestRef.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const flaggedEyes = SIDES.filter((side) => results[side]?.prediction === "cataract_flagged");
  const followUp = flaggedEyes.length === 1 && SIDES.every((side) => results[side]?.prediction);
  const flaggedEye = flaggedEyes[0];
  const fellowEye = SIDES.find((side) => side !== flaggedEye);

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
        <h1>New Eye Screening</h1>
        <p>
          Upload one retinal fundus image per eye to screen both together.
        </p>
      </section>

      {/* MAIN CONTENT */}

      <div className="screening-layout">

        <section className="screening-form-card">

          <div className="screening-card-heading">
            <div className="screening-heading-icon">
              <ImagePlus size={22} />
            </div>

            <h3>Screening Details</h3>
          </div>

          <form onSubmit={handleSubmit}>

            {/* PATIENT SELECTION */}

            <div className="screening-field">
              <label htmlFor="screening-patient">
                Select Registered Patient *
              </label>

              <div className="screening-select-wrap">
                <User size={18} />

                <select
                  id="screening-patient"
                  value={selectedPatient}
                  onChange={(e) => {
                    setSelectedPatient(e.target.value);
                    setResults({});
                    setError("");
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

            <div className="eye-uploads">
              {SIDES.map((side) => (
                <EyeUpload
                  key={side}
                  side={side}
                  upload={uploads[side]}
                  result={results[side]}
                  onChange={handleFile}
                  busy={busy}
                />
              ))}
            </div>

            {error && (
              <div className="screening-error" role="alert">
                <AlertCircle size={17} />
                {error}
              </div>
            )}

            {followUp && (
              <div className="screening-warning follow-up" role="status">
                <AlertCircle size={18} />
                <div>
                  <strong>Fellow-eye follow-up</strong>
                  <p>
                    {EYES[flaggedEye]} was flagged. Ask an eye care professional
                    about follow-up for the {EYES[fellowEye].toLowerCase()}.
                  </p>
                </div>
              </div>
            )}

            <div className="screening-actions">
              <button
                type="submit"
                className="screening-submit"
                disabled={busy || !selectedPatient || !SIDES.every((side) => uploads[side])}
              >
                <BrainCircuit size={19} />
                {busy ? "Analyzing…" : "Run Screening"}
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
            <span>Verify the patient and match each image to its eye.</span>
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
            AI Model: ResNet18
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
