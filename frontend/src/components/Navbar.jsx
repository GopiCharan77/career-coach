import { NavLink } from "react-router-dom";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/skill-gap", label: "Skill Gap" },
  { to: "/compare", label: "Compare" },
];

export default function Navbar() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; }

        .nav {
          font-family: 'Sora', sans-serif;
          position: sticky;
          top: 0;
          z-index: 400;
          width: 100%;
          height: 66px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 52px;
          background: rgba(10, 8, 32, 0.82);
          border-bottom: 1px solid rgba(139, 92, 246, 0.18);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          flex-shrink: 0;
        }

        .nav-logo-mark {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.5px;
          flex-shrink: 0;
          box-shadow: 0 0 18px rgba(124, 58, 237, 0.4);
        }

        .nav-logo-name {
          font-size: 19px;
          font-weight: 800;
          color: #fff;
          letter-spacing: -0.6px;
          line-height: 1;
        }

        .nav-logo-accent {
          background: linear-gradient(135deg, #a78bfa, #818cf8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .nav-logo-badge {
          font-size: 9.5px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #a78bfa;
          background: rgba(139, 92, 246, 0.14);
          border: 1px solid rgba(139, 92, 246, 0.32);
          border-radius: 5px;
          padding: 2px 7px;
          margin-left: 2px;
          line-height: 1.6;
        }

        .nav-right {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 2px;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .nav-link {
          display: block;
          color: rgba(255, 255, 255, 0.46);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          padding: 7px 15px;
          border-radius: 9px;
          white-space: nowrap;
          transition: color 0.15s, background 0.15s;
          position: relative;
        }

        .nav-link:hover {
          color: rgba(255, 255, 255, 0.86);
          background: rgba(255, 255, 255, 0.06);
        }

        .nav-link.active {
          color: #c4b5fd;
          font-weight: 600;
          background: rgba(139, 92, 246, 0.16);
        }

        .nav-link.active::after {
          content: '';
          position: absolute;
          bottom: 5px;
          left: 50%;
          transform: translateX(-50%);
          width: 16px;
          height: 2px;
          border-radius: 999px;
          background: linear-gradient(90deg, #7c3aed, #818cf8);
        }

        .nav-sep {
          width: 1px;
          height: 22px;
          background: rgba(255, 255, 255, 0.1);
          margin: 0 16px;
          flex-shrink: 0;
        }

        .nav-cta {
          font-family: 'Sora', sans-serif;
          font-size: 13.5px;
          font-weight: 600;
          color: #fff;
          background: linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%);
          border: none;
          padding: 9px 22px;
          border-radius: 10px;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          letter-spacing: 0.01em;
          transition: opacity 0.15s, transform 0.12s, box-shadow 0.15s;
        }

        .nav-cta:hover {
          opacity: 0.88;
          transform: translateY(-1px);
          box-shadow: 0 6px 22px rgba(124, 58, 237, 0.38);
        }

        .nav-cta:active { transform: translateY(0); box-shadow: none; }

        @media (max-width: 860px) {
          .nav { padding: 0 22px; }
          .nav-logo-badge { display: none; }
        }
        @media (max-width: 640px) {
          .nav-link { font-size: 13px; padding: 6px 10px; }
          .nav-cta { padding: 8px 15px; }
          .nav-sep { margin: 0 8px; }
        }
      `}</style>

      <nav className="nav">
        <a href="/" className="nav-logo">
          <div className="nav-logo-mark">CX</div>
          <span className="nav-logo-name">
            Career<span className="nav-logo-accent">XAI</span>
          </span>
          <span className="nav-logo-badge">Beta</span>
        </a>

        <div className="nav-right">
          <ul className="nav-links">
            {NAV_ITEMS.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " active" : ""}`
                  }
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav-sep" />
          <button className="nav-cta">Get Started</button>
        </div>
      </nav>
    </>
  );
}
