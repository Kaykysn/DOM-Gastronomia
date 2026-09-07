import { inject } from 'vitest';
declare module 'vitest' { export interface ProvidedContext { testDatabaseUrl: string; } }
process.env.DATABASE_URL = inject('testDatabaseUrl');
