export default function Section({ id, eyebrow, title, children, className = "" }) {
  return (
    <section id={id} className={`section ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <div className="container">
        <header className="section__header">
          <p className="section__eyebrow">{eyebrow}</p>
          <h2 id={`${id}-title`} className="section__title">
            {title}
          </h2>
        </header>
        {children}
      </div>
    </section>
  );
}
