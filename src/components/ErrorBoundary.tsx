import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'Terjadi gangguan tak terduga saat memuat data perpustakaan.';
    try {
      const parsed = JSON.parse(error.message) as {
        error?: string;
        operationType?: string;
        path?: string;
      };
      if (parsed.error && parsed.operationType) {
        if (parsed.error.toLowerCase().includes('quota')) {
          friendly =
            'Kuota harian basis data telah tercapai. Kuota akan direset otomatis pada hari berikutnya.';
        } else if (parsed.error.toLowerCase().includes('permission')) {
          friendly =
            'Akses ditolak oleh aturan keamanan basis data. Pastikan akun Anda telah masuk dengan peran yang sesuai.';
        } else {
          friendly = `Gagal memproses operasi ${parsed.operationType} pada ${parsed.path ?? 'basis data'}.`;
        }
      }
    } catch {
      if (error.message) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught application error:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F9FC] dark:bg-[#0B1524] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-xl p-6 sm:p-8 space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-lg bg-[#E8F1FA] dark:bg-[#182B47] text-[#245B91] dark:text-sky-300 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-lg font-bold text-[#142B4A] dark:text-white">
              Gangguan Layanan Sementara
            </h1>
            <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#142B4A] hover:bg-[#245B91] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Muat Ulang Tampilan</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
