import { Component, type ReactNode } from 'react';

export class AppErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="min-h-screen bg-[#080604] text-[#FFF6E6] flex flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-xl">Não foi possível abrir esta página</h1>
      <p role="alert">Recarregue a página para tentar novamente.</p>
      <button className="border border-[#E2E580] px-4 py-2" onClick={() => window.location.reload()}>Recarregar</button>
      <a href="/">Voltar ao site</a>
    </main>;
  }
}
