import { useEffect, useState } from "react";
import Icon from "./Icon.jsx";
import { profile } from "../data/profile.js";
import { useActiveSection } from "../hooks/useActiveSection.js";

const SECTIONS = [
  { id: "about", label: "About" },
  { id: "focus", label: "What I do" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

// Also watch the sections without a nav link, so scrolling into them clears the highlight
// instead of leaving the previous link lit.
const OBSERVED = ["top", ...SECTIONS.map((s) => s.id), "projects"];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection(OBSERVED);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav ${scrolled || open ? "nav--solid" : ""} ${open ? "nav--open" : ""}`}>
      <nav className="nav__inner container" aria-label="Primary">
        <a className="nav__brand" href="#top" onClick={() => setOpen(false)}>
          <span className="nav__prompt" aria-hidden="true">~/</span>
          {profile.firstName.toLowerCase()}
        </a>
        <button
          type="button"
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? "close" : "menu"} size={22} />
        </button>
        <ul id="nav-menu" className={`nav__links ${open ? "is-open" : ""}`}>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <a
              className="nav__cta"
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume
              <span className="visually-hidden"> (LinkedIn, opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
