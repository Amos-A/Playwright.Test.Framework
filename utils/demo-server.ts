import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { loadDemoUsers } from '@data/users';
import { z } from 'zod';

const html = await readFile(new URL('../data/demo.html', import.meta.url), 'utf8');
const signInTemplate = await readFile(new URL('../data/sign-in.html', import.meta.url), 'utf8');
const users = await loadDemoUsers();
const demoHeadlines = [
  { title: 'Communities come together to restore local woodland', category: 'Environment' },
  { title: 'New satellite project offers a different view of our planet', category: 'Science' },
  { title: 'Libraries open their doors for a weekend of local stories', category: 'Culture' },
];
const apiCredentialsSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
}).strict();
const headlineUpdateSchema = z.object({
  category: z.string().min(1),
  title: z.string().min(1),
}).strict();

const signInForm = `
  <h1>Sign in</h1>
  <form action="/sign-in" method="post">
    <label for="username">Username</label>
    <input id="username" name="username" autocomplete="username" required>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required>
    <button type="submit">Sign in</button>
  </form>
  <form action="/forgot-password" method="get">
    <button class="secondary" type="submit">Forgot password</button>
  </form>`;

const resultPages = new Map([
  ['/sign-in-success', '<h1>Sign in successful</h1>'],
  ['/sign-in-failed', '<h1>Sign in failed</h1><a class="retry" href="/sign-in">Try again</a>'],
  ['/forgot-password', '<h1>We are sorry you lost your credentials.</h1><a class="retry" href="/sign-in">Return to sign in</a>'],
]);

const server = createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  const pathname = new URL(request.url ?? '/', 'http://127.0.0.1:4173').pathname;

  try {
    if (request.method === 'GET' && pathname === '/api/headlines') {
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ headlines: demoHeadlines }));
      return;
    }

    if (request.method === 'PATCH' && pathname === '/api/headlines') {
      const contentType = request.headers['content-type']?.split(';')[0];
      if (contentType !== 'application/json') {
        response.writeHead(415, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'unsupported_media_type' }));
        return;
      }

      let body = '';
      request.setEncoding('utf8');
      for await (const chunk of request) {
        body += chunk;
        if (Buffer.byteLength(body) > 8192) {
          response.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
          response.end(JSON.stringify({ error: 'request_too_large' }));
          return;
        }
      }

      let update: unknown;
      try {
        update = JSON.parse(body);
      } catch {
        response.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'invalid_request' }));
        return;
      }

      const parsedUpdate = headlineUpdateSchema.safeParse(update);
      if (!parsedUpdate.success) {
        response.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'invalid_request' }));
        return;
      }

      const headline = demoHeadlines.find(item => item.category === parsedUpdate.data.category);
      if (!headline) {
        response.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'headline_not_found' }));
        return;
      }

      headline.title = parsedUpdate.data.title;
      response.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ headline }));
      return;
    }

    if (request.method === 'POST' && pathname === '/api/sign-in') {
      const contentType = request.headers['content-type']?.split(';')[0];
      if (contentType !== 'application/json') {
        response.writeHead(415, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'unsupported_media_type' }));
        return;
      }

      let body = '';
      request.setEncoding('utf8');
      for await (const chunk of request) {
        body += chunk;
        if (Buffer.byteLength(body) > 8192) {
          response.writeHead(413, { 'Content-Type': 'application/json; charset=utf-8' });
          response.end(JSON.stringify({ error: 'request_too_large' }));
          return;
        }
      }

      let credentials: unknown;
      try {
        credentials = JSON.parse(body);
      } catch {
        response.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'invalid_request' }));
        return;
      }

      const parsedCredentials = apiCredentialsSchema.safeParse(credentials);
      if (!parsedCredentials.success) {
        response.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        response.end(JSON.stringify({ error: 'invalid_request' }));
        return;
      }

      const authenticated = users.some(user =>
        user.username === parsedCredentials.data.username && user.password === parsedCredentials.data.password,
      );
      response.writeHead(authenticated ? 200 : 401, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ authenticated }));
      return;
    }

    if (request.method === 'POST' && pathname === '/sign-in') {
      if (request.headers['content-type']?.split(';')[0] !== 'application/x-www-form-urlencoded') {
        response.writeHead(415).end('Unsupported form content type');
        return;
      }
      let body = '';
      request.setEncoding('utf8');
      for await (const chunk of request) {
        body += chunk;
        if (Buffer.byteLength(body) > 8192) {
          response.writeHead(413).end('Form submission too large');
          return;
        }
      }
      const credentials = new URLSearchParams(body);
      const username = credentials.get('username');
      const password = credentials.get('password');
      const valid = users.some(user => user.username === username && user.password === password);
      response.writeHead(303, { Location: valid ? '/sign-in-success' : '/sign-in-failed' });
      response.end();
      return;
    }

    if (request.method !== 'GET') {
      response.writeHead(405, { Allow: pathname === '/sign-in' ? 'GET, POST' : 'GET' }).end('Method not allowed');
      return;
    }
    if (pathname === '/') {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      return;
    }
    const content = pathname === '/sign-in' ? signInForm : resultPages.get(pathname);
    if (content) {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(signInTemplate.replace('{{CONTENT}}', content));
      return;
    }
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  } catch {
    if (!response.headersSent) response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Unable to process the request');
  }
});

server.on('error', error => {
  console.error('Unable to start the demo application:', error);
  process.exitCode = 1;
});
server.listen(4173, '127.0.0.1', () => {
  console.log('Demo application ready at http://127.0.0.1:4173');
});

process.on('SIGINT', () => server.close());
process.on('SIGTERM', () => server.close());
