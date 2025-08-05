import React from 'react';
import { Button } from "@/components/ui/button";
import { RefreshCw, AlertCircle } from "lucide-react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    // Force a page reload to reset the app state
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 text-center p-4">
          <div className="max-w-md">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-red-700 mb-2">Something went wrong</h2>
            <p className="text-red-600 mb-6">
              The app encountered an unexpected error. This is usually a temporary issue with our servers.
            </p>
            <div className="space-y-3">
              <Button
                onClick={this.handleRetry}
                className="bg-red-600 hover:bg-red-700 w-full"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Restart App
              </Button>
              <p className="text-xs text-gray-500">
                If the problem persists, please try again in a few minutes.
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;