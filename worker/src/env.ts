// Load worker/.env for local runs (GitHub Actions passes real env vars).
try {
  process.loadEnvFile(new URL('../.env', import.meta.url).pathname);
} catch {
  // no .env file — fine
}
