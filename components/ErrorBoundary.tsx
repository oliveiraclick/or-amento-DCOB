import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    private handleReset = () => {
        localStorage.clear();
        window.location.reload();
    };

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
                    <div className="bg-white p-8 rounded-xl shadow-xl max-w-md w-full text-center border border-red-100">
                        <div className="flex justify-center mb-4">
                            <div className="bg-red-100 p-3 rounded-full text-red-600">
                                <AlertTriangle className="w-10 h-10" />
                            </div>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-800 mb-2">Ops! Algo deu errado.</h1>
                        <p className="text-slate-500 mb-6">
                            Ocorreu um erro ao carregar seus dados. Isso pode acontecer devido a uma atualização recente.
                        </p>

                        <div className="bg-slate-50 p-3 rounded text-left text-xs text-red-500 font-mono mb-6 overflow-auto max-h-32 border border-slate-200">
                            {this.state.error?.message}
                        </div>

                        <button
                            onClick={this.handleReset}
                            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                        >
                            <RotateCcw className="w-4 h-4" />
                            Resetar Todos os Dados
                        </button>
                        <p className="text-xs text-slate-400 mt-4">
                            * Isso apagará seus orçamentos salvos e restaurará o app.
                        </p>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
