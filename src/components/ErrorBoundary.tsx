import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('GSM Simulator ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full flex items-center justify-center bg-[#0F141B] text-slate-100 p-4">
          <div className="max-w-md w-full rounded-2xl border border-amber-400/35 bg-[#151D28] p-5 space-y-3 text-center shadow-2xl">
            <h1 className="text-base font-extrabold text-amber-300">
              GSM Simulator · Geçici Bir Hata Oluştu
            </h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              Oyun kaydın cihazda ve bağlıysa bulutta güvende. Aşağıdaki butona
              dokunarak oyunu yeniden başlatabilirsin.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full rounded-xl bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 cursor-pointer"
            >
              Oyunu Yeniden Yükle
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
