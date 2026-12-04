import { Link } from "react-router-dom";
import "../styles/auth-pages.css";
import alpineBackground from "../assets/images/aegis-alpine-background.webp";

function AegisSymbol() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 3 45 42H34L24 23 14 42H3L24 3Z" fill="currentColor" />
      <path d="m24 23 10 19H23l-5-9 6-10Z" fill="#75B9F5" />
    </svg>
  );
}

function SecurityArtwork() {
  return (
    <div className="aegis-security-art" aria-hidden="true">
      <div className="aegis-security-orbit aegis-orbit-one" />
      <div className="aegis-security-orbit aegis-orbit-two" />
      <div className="aegis-security-glass">
        <div className="aegis-security-shield">
          <svg viewBox="0 0 64 72" fill="none">
            <path d="M32 3 57 13V32C57 49 46 61 32 68 18 61 7 49 7 32V13L32 3Z"
              fill="#1266BD" stroke="#D9F0FF" strokeWidth="2.5"/>
            <rect x="22" y="30" width="20" height="17" rx="4"
              fill="white"/>
            <path d="M26 30V24a6 6 0 0 1 12 0v6"
              stroke="white" strokeWidth="4" strokeLinecap="round"/>
            <circle cx="32" cy="38" r="2" fill="#1266BD"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function AuthLayout({
  children,
  eyebrow = "DIGITAL SAFETY FOR EVERYONE",
  headline = "Your digital safety companion.",
  description = "Build skills. Stay aware. Be secure.",
  highlights = [],
  variant = "login",
  securityArtwork = false,
}) {
  return (
    <main className={`aegis-auth aegis-auth-${variant}`}>
      <div
        className="aegis-auth-landscape"
        style={{ backgroundImage: `url(${alpineBackground})` }}
        aria-hidden="true"
      >
        <div className="aegis-auth-light" />
        <div className="aegis-auth-cloud-layer aegis-cloud-back" />
        <div className="aegis-auth-cloud-layer aegis-cloud-front" />
        <div className="aegis-auth-image-shade" />
      </div>

      <header className="aegis-auth-header">
        <Link to="/login" className="aegis-auth-brand" aria-label="Aegis">
          <span className="aegis-auth-brand-icon"><AegisSymbol /></span>
          <span>Aegis</span>
        </Link>

        <nav className="aegis-auth-header-note" aria-label="Aegis">
          <span>Learn</span><i />
          <span>Practice</span><i />
          <span>Stay secure</span>
        </nav>

        <button
          className="aegis-mobile-menu"
          type="button"
          aria-label="Authentication navigation"
          onClick={() => window.location.assign("/login")}
        >
          <span /><span /><span />
        </button>
      </header>

      <div className="aegis-auth-content">
        <section className={`aegis-auth-story ${variant === "reset" ? "aegis-reset-story" : ""}`}>
          <div className="aegis-auth-story-copy">
            <p className="aegis-auth-eyebrow">{eyebrow}</p>
            <h1>{headline}</h1>
            <p className="aegis-auth-description">{description}</p>

            {highlights.length > 0 && (
              <ul className="aegis-auth-highlights">
                {highlights.map((item) => (
                  <li key={item}>
                    <span className="aegis-auth-highlight-icon">✦</span>
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {securityArtwork && <SecurityArtwork />}

          <div className="aegis-auth-landscape-caption">
            <span className="aegis-auth-caption-mark"><AegisSymbol /></span>
            <span>Aegis</span>
            <span>·</span>
            <span>Digital Safety Ecosystem</span>
          </div>
        </section>

        <section className="aegis-auth-form-area">
          <div className="aegis-auth-form-card">{children}</div>
          <p className="aegis-auth-mobile-caption">
            <span className="aegis-mobile-caption-mark"><AegisSymbol /></span>
            Aegis <span>·</span> Digital Safety Ecosystem
          </p>
        </section>
      </div>
    </main>
  );
}
