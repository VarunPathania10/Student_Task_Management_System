// one big number with a small label under it
export default function StatsCard({ value, label, accent }) {
  return (
    <div className="stat-card">
      <span className={"stat-num" + (accent ? " accent-" + accent : "")}>{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}
