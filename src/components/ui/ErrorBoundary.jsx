import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('FitWithAj ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0A0A0F] p-6 text-white">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.05] p-8 text-center shadow-2xl backdrop-blur-xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
              <AlertTriangle className="h-7 w-7" strokeWidth={1.5} />
            </div>
            <h1 className="font-heading mt-4 text-xl font-bold">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              FitWithAj hit an unexpected error. Your local data is safe.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C6FF3D] px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.02]"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
