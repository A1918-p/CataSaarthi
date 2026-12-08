
import { useState } from "react";
import {
  Eye,
  ShieldCheck,
  Activity,
  LockKeyhole,
  Mail,
  ArrowRight,
  HeartPulse,
} from "lucide-react";
import "./App.css";
import Dashboard from "./Dashboard";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
  e.preventDefault();
  setIsLoggedIn(true);
};
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  if (isLoggedIn) {
  return <Dashboard onLogout={() => setIsLoggedIn(false)} />;
}

  return (
    <div className="app">
      <div className="login-container">

        <section className="left-panel">
          <div className="brand">
            <div className="brand-icon">
              <Eye size={27} />
            </div>
            <span>CataSaarthi <b>AI</b></span>
          </div>

          <div className="hero-content">
            <span className="tagline">
              <Activity size={15} /> AI-POWERED EYE HEALTH SUPPORT
            </span>

            <h1>
              A clearer vision
              <br />
              starts with <span>care.</span>
            </h1>

            <p>
              An intelligent screening assistant designed to
              support early cataract screening through AI-powered
              insights and responsible healthcare technology.
            </p>

            <div className="feature-list">
              <div>
                <ShieldCheck />
                <span>Responsible AI screening support</span>
              </div>
              <div>
                <Eye />
                <span>AI-assisted retinal image analysis</span>
              </div>
              <div>
                <HeartPulse />
                <span>Specialist review and guidance</span>
              </div>
            </div>
          </div>

          <p className="left-footer">
            Technology with care. Vision with hope.
          </p>
        </section>

        <section className="right-panel">
          <div className="mobile-brand">
            <Eye size={25} /> CataSaarthi AI
          </div>

          <div className="form-wrapper">
            <div className="welcome-icon">
              <LockKeyhole size={25} />
            </div>

            <span className="welcome-label">WELCOME BACK</span>
            <h2>Open the local demo</h2>
            <p className="form-description">
              Use a demo email and password to open the dashboard.
            </p>

            <form onSubmit={handleLogin}>
              <label>Email address</label>
              <div className="input-wrapper">
                <Mail size={18} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <label>Password</label>
              <div className="input-wrapper">
                <LockKeyhole size={18} />
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="login-button">
                Sign In <ArrowRight size={18} />
              </button>
            </form>

            <div className="security-note">
              <ShieldCheck size={17} />
              Your information deserves privacy and care.
            </div>

            <p className="disclaimer">
              CataSaarthi AI is a screening support tool, not a
              substitute for professional medical diagnosis.
            </p>
          </div>

          <p className="right-footer">
            © 2026 CataSaarthi AI. All rights reserved.
          </p>
        </section>

      </div>
    </div>
  );
}

export default App;
