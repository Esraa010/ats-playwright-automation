// Demo ATS used as the system under test. No dependencies; data lives in memory.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const PORT = 4173;
const USER = { email: 'recruiter@example.com', password: 'demo-pass-123' };
const NEXT_STAGES = {
  Applied: ['Screening', 'Rejected'],
  Screening: ['Interview', 'Rejected'],
  Interview: ['Offer', 'Rejected'],
  Offer: ['Hired', 'Rejected'],
  Hired: [],
  Rejected: [],
};
const sessions = new Set();
const jobs = [
  { id: randomUUID(), title: 'Frontend Developer', department: 'Engineering' },
  { id: randomUUID(), title: 'HR Specialist', department: 'People' },
];
const candidates = [];

const page = (name) => fs.readFileSync(path.join(__dirname, 'public', name));

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(body === undefined ? '' : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => (data += chunk));
    req.on('end', () => {
      try {
        const body = JSON.parse(data || '{}');
        if (body === null || typeof body !== 'object') throw new Error();
        resolve(body);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const withNext = (c) => ({ ...c, nextStages: NEXT_STAGES[c.stage] });

async function api(req, res, route, session) {
  const key = `${req.method} ${route}`;
  if (key === 'POST /api/login') {
    const { email, password } = await readBody(req);
    if (email !== USER.email || password !== USER.password) {
      return send(res, 401, { error: 'Invalid email or password' });
    }
    const id = randomUUID();
    sessions.add(id);
    return send(res, 200, { email }, { 'Set-Cookie': `session=${id}; HttpOnly; Path=/; SameSite=Lax` });
  }
  if (!sessions.has(session)) return send(res, 401, { error: 'Not signed in' });

  if (key === 'POST /api/logout') {
    sessions.delete(session);
    return send(res, 204);
  }
  if (key === 'GET /api/jobs') return send(res, 200, jobs);
  if (key === 'POST /api/jobs') {
    const body = await readBody(req);
    const title = text(body.title);
    const department = text(body.department);
    if (!title) return send(res, 400, { error: 'Job title is required' });
    if (!department) return send(res, 400, { error: 'Department is required' });
    const job = { id: randomUUID(), title, department };
    jobs.push(job);
    return send(res, 201, job);
  }
  if (key === 'GET /api/candidates') return send(res, 200, candidates.map(withNext));
  if (key === 'POST /api/candidates') {
    const body = await readBody(req);
    const name = text(body.name);
    const email = text(body.email).toLowerCase();
    if (!name) return send(res, 400, { error: 'Candidate name is required' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(res, 400, { error: 'A valid email is required' });
    if (!jobs.some((j) => j.id === body.jobId)) return send(res, 400, { error: 'Select a job' });
    if (candidates.some((c) => c.email === email && c.jobId === body.jobId)) {
      return send(res, 409, { error: 'This candidate already applied for this job' });
    }
    const candidate = { id: randomUUID(), name, email, jobId: body.jobId, stage: 'Applied' };
    candidates.push(candidate);
    return send(res, 201, withNext(candidate));
  }
  const match = route.match(/^\/api\/candidates\/([^/]+)$/);
  if (match && req.method === 'PATCH') {
    const candidate = candidates.find((c) => c.id === match[1]);
    if (!candidate) return send(res, 404, { error: 'Candidate not found' });
    const { stage } = await readBody(req);
    if (!NEXT_STAGES[candidate.stage].includes(stage)) {
      return send(res, 422, { error: `Cannot move from ${candidate.stage} to ${stage}` });
    }
    candidate.stage = stage;
    return send(res, 200, withNext(candidate));
  }
  return send(res, 404, { error: 'Not found' });
}

http
  .createServer(async (req, res) => {
    const route = new URL(req.url, 'http://localhost').pathname;
    const session = /(?:^|;\s*)session=([^;]+)/.exec(req.headers.cookie || '')?.[1];
    try {
      if (route.startsWith('/api/')) return await api(req, res, route, session);
      if (route === '/style.css') {
        res.writeHead(200, { 'Content-Type': 'text/css' });
        return res.end(page('style.css'));
      }
      const pages = { '/login': 'login.html', '/jobs': 'jobs.html', '/candidates': 'candidates.html' };
      if (route !== '/login' && !sessions.has(session)) {
        res.writeHead(302, { Location: '/login' });
        return res.end();
      }
      if (route === '/') {
        res.writeHead(302, { Location: '/jobs' });
        return res.end();
      }
      if (!pages[route]) return send(res, 404, { error: 'Not found' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(page(pages[route]));
    } catch (error) {
      return send(res, 400, { error: error.message });
    }
  })
  .listen(PORT, () => console.log(`Demo ATS running on http://localhost:${PORT}`));
