// shown for an address that does not exist
import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found — Folio");
  return (
    <section className="page-hero">
      <div className="container">
        <h1>Page not found</h1>
        <p>This page does not exist.</p>
        <div style={{ marginTop: "20px" }}><Link to="/" className="btn btn-primary">Back to Folio →</Link></div>
      </div>
    </section>
  );
}
