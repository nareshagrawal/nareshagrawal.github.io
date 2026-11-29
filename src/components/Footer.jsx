import { profile } from "../data/profile.js";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        {/* Year is baked in at build time; the daily rebuild keeps it current. */}
        <span suppressHydrationWarning>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href={`${profile.links.github}/nareshagrawal.github.io`} target="_blank" rel="noopener noreferrer">
          Source on GitHub
        </a>
      </div>
    </footer>
  );
}
