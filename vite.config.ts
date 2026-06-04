import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'robinhood-mcp-api',
      configureServer(server) {
        server.middlewares.use('/api/robinhood/portfolio', async (_request, response) => {
          response.setHeader('Content-Type', 'application/json');

          try {
            const localCachePath = path.resolve(server.config.root, 'data/robinhood-portfolio.local.json');
            const committedCachePath = path.resolve(server.config.root, 'data/robinhood-portfolio.json');
            const stdout = await readFile(localCachePath, 'utf8').catch(() => readFile(committedCachePath, 'utf8'));
            response.statusCode = 200;
            response.end(stdout);
          } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            response.statusCode = 502;
            response.end(JSON.stringify({ error: 'Robinhood cache read failed', detail: message }));
          }
        });
      },
    },
  ],
});
