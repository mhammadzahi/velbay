import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** Starts the built site on a spare port and resolves once it answers. */
export async function serve(port) {
  const base = `http://localhost:${port}`;
  if (await fetch(base).then(() => true, () => false)) throw new Error(`Port ${port} is in use. Set PORT to another one.`);
  const child = spawn(process.execPath, [fileURLToPath(new URL('../server.mjs', import.meta.url))], { env: { ...process.env, PORT: String(port), HOST: 'localhost' }, stdio: ['ignore', 'ignore', 'inherit'] });
  process.on('exit', () => child.kill());
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error('The server stopped. Run "npm run build" first.');
    if (await fetch(base).then((r) => r.ok, () => false)) return { base, stop: () => child.kill() };
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('The server did not start.');
}
