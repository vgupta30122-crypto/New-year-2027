import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error) {
    console.error('HELLO 2027 Scene Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="fixed inset-0 flex items-center justify-center bg-[#03040a] text-center px-6">
          <div className="space-y-4">
            <h1 className="cinematic-title text-3xl text-amber-200">HELLO 2027</h1>
            <p className="text-sm text-white/65">
              Something interrupted the 3D scene. Reload to restart the journey.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full border border-amber-300/60 px-6 py-2 text-xs tracking-[0.25em] uppercase text-amber-200"
            >
              Reload Experience
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
