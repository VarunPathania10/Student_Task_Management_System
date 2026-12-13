// the round progress ring (the CSS draws it from the --pct value)
export default function Ring({ percent, text, note }) {
  return (
    <div className="ring-wrap">
      <div className="ring" style={{ "--pct": percent }}>
        <div className="ring-inner"><strong>{text}</strong><span>{note}</span></div>
      </div>
    </div>
  );
}
