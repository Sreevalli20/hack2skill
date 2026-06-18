/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Uncaught error inside Which State Am I applet:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div 
          className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6 font-sans text-slate-800 dark:text-slate-100"
          id="error-boundary-container"
        >
          <div 
            className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-rose-100 dark:border-rose-950/30 p-8 text-center"
            id="error-boundary-card"
          >
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-900/30 text-rose-500 rounded-full">
                <AlertCircle size={40} />
              </div>
            </div>
            
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">
              Whoops! Something went wrong.
            </h1>
            
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              An error occurred during game runtime. Try resetting the application below to return to the challenge.
            </p>

            {this.state.error && (
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-lg text-left text-xs font-mono text-rose-600 dark:text-rose-400 overflow-auto max-h-32 mb-6 border border-slate-100 dark:border-slate-800">
                {this.state.error.toString()}
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="w-full inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-medium py-3 px-6 rounded-xl shadow-lg shadow-rose-600/10 transition-colors focus:ring-2 focus:ring-rose-500 focus:outline-none"
              id="error-reset-button"
            >
              <RefreshCw size={18} />
              Reset Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
