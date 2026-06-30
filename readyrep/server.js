import http from 'http';
import { parse } from 'url';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import next from 'next';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const envLocalPath = path.resolve(projectRoot, '.env.local');
const envPath = path.resolve(projectRoot, '.env');

dotenv.config({ path: envPath });
dotenv.config({ path: envLocalPath, override: true });

if (!process.env.NEXT_API_TOKEN) {
  console.error('NEXT_API_TOKEN missing at startup');
}

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev, dir: projectRoot });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http.createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(process.env.PORT || 3000, err => {
    if (err) throw err;
    console.log('> Server started on http://localhost:3000');
  });
});
