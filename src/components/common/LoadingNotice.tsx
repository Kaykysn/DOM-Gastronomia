import { useEffect, useState } from 'react';

export function LoadingNotice({ label }: { label: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return <div role="status"><p>{label}</p>{slow && <p className="mt-3 text-xs">Está demorando um pouco mais. Aguarde enquanto buscamos as informações.</p>}</div>;
}
