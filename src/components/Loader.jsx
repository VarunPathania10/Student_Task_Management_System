// =====================================================
// Loader  -  the themed loading screen
// Plays ONCE when the website is first opened in a browser tab (about 3 seconds:
// the bar fills for 2.5s, then the screen fades out for 0.5s).
// After that it never plays again in this tab. Closing the tab resets it.
// =====================================================
import { useEffect, useState } from "react";

export default function Loader({ text }) {
  // show it only if it has not played in this tab yet
  const [visible, setVisible] = useState(function () {
    return !sessionStorage.getItem("folioLoaderShown");
  });

  // remember that it played, and hide it after 3 seconds
  // (the cleanup stops the timer if the component goes away first)
  useEffect(function () {
    if (!visible) return;
    sessionStorage.setItem("folioLoaderShown", "yes");
    const timer = setTimeout(function () {
      setVisible(false);
    }, 3000);
    return function () { clearTimeout(timer); };
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <div className="loader-screen" id="loader">
      <div className="loader-inner">
        <div className="loader-mark">F</div>
        <h1 className="loader-title">FOLIO</h1>
        <p className="loader-subtitle">Student Task Management System</p>
        <div className="loader-progress"><div className="loader-progress-bar"></div></div>
        <p className="loader-text">{text}<span className="dots">...</span></p>
      </div>
    </div>
  );
}
