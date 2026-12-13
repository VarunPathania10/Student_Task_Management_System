// the title area at the top of each inside page
export default function PageHero({ chip, title, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="eyebrow-row"><span className="chip chip-medium">{chip}</span></div>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}
