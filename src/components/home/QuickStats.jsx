// ---------- 3. Quick statistics ----------
import StatsCard from "../StatsCard";

export default function QuickStats({ counts }) {
  // one array of cards, drawn with map()
  const cards = [
    { label: "Total tasks", value: counts.total, accent: "" },
    { label: "Completed", value: counts.done, accent: "teal" },
    { label: "Pending", value: counts.pending, accent: "gold" },
    { label: "Overdue", value: counts.overdue, accent: "rose" }
  ];
  return (
    <section className="section-tight">
      <div className="container">
        <div className="section-heading"><h2>Quick statistics</h2></div>
        <div className="grid grid-4">
          {cards.map(function (card) {
            return <StatsCard key={card.label} value={card.value} label={card.label} accent={card.accent} />;
          })}
        </div>
      </div>
    </section>
  );
}
