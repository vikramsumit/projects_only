import { Component } from "react";
import { Button } from "./Button";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-ink-50 p-6 dark:bg-ink-900">
          <div className="surface max-w-md rounded-lg p-6 text-center">
            <h1 className="text-xl font-semibold">
              Something broke in this view.
            </h1>
            <p className="muted-text mt-2 text-sm">
              Refresh the page or return to the dashboard.
            </p>
            <Button
              className="mt-5"
              onClick={() => window.location.assign("/app")}
            >
              Go to dashboard
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
