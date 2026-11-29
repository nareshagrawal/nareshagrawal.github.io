import Section from "./Section.jsx";
import Icon from "./Icon.jsx";
import { profile } from "../data/profile.js";

export default function Contact() {
  return (
    <Section id="contact" eyebrow="05 · Contact" title="Let's talk shop" className="section--alt">
      <div className="contact">
        <p className="contact__lead">
          Reliability, platform engineering, Kubernetes, or a good on-call war story: I'm always happy to
          compare notes. The fastest way to reach me is email or LinkedIn.
        </p>
        <div className="contact__actions">
          <a className="btn btn--primary" href={`mailto:${profile.email}`}>
            <Icon name="mail" /> {profile.email}
          </a>
          <a className="btn btn--outline" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
            <Icon name="linkedin" /> LinkedIn
          </a>
          <a className="btn btn--outline" href={profile.links.github} target="_blank" rel="noopener noreferrer">
            <Icon name="github" /> GitHub
          </a>
        </div>
      </div>
    </Section>
  );
}
