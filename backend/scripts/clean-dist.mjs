import { rm } from 'node:fs/promises';
// Somente saída gerada pelo compilador, relativa a este script.
await rm(new URL('../dist/', import.meta.url), { recursive: true, force: true });
