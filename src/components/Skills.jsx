import Section from "./Section.jsx";
import { skills } from "../data/profile.js";

export default function Skills() {
  return (
    <Section id="skills" eyebrow="04 · Skills" title="Toolbox">
      <div className="skills">
        {skills.map(({ group, items }) => (
          <div key={group} className="skills__group">
            <h3>{group}</h3>
            <ul className="tags">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
