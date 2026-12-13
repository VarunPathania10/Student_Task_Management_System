// =====================================================
// ErrorBoundary  -  if a page crashes, show a friendly message instead of a blank screen
// (error boundaries must be class components in React)
// =====================================================
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Folio crashed:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container section-tight">
          <div className="state-box state-error" role="alert">
            <p>Something went wrong on this page.</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={function () { window.location.reload(); }}>Reload</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
