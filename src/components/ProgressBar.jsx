// a labelled progress bar, e.g. "Overall completion ........ 40%"
// fillStyle is the extra CSS text some subjects use (e.g. a violet gradient)
function styleFromText(text) {
  const style = {};
  (text || "").split(";").forEach(function (rule) {
    const index = rule.indexOf(":");
    if (index > 0) {
      const name = rule.slice(0, index).trim().replace(/-([a-z])/g, function (m, c) { return c.toUpperCase(); });
      style[name] = rule.slice(index + 1).trim();
    }
  });
  return style;
}

export default function ProgressBar({ label, valueText, percent, fillClass, fillStyle }) {
  return (
    <div>
      {label !== undefined && (
        <div className="progress-row"><span>{label}</span><span>{valueText}</span></div>
      )}
      <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className={"progress-fill " + (fillClass || "")} style={{ width: percent + "%", ...styleFromText(fillStyle) }}></div>
      </div>
    </div>
  );
}
