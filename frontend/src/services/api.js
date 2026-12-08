// api: tiny fetch wrapper around the MediSlot backend.
// Central place for the base URL and JSON handling so every service
// (auth, doctors, appointments) shares it.

const BASE_URL = 'http://localhost:5000/api/v1';

// Low-level request helper.
// - Adds JSON headers
// - Attaches the Bearer token when one is stored
// - Parses the JSON body
// - Throws an Error carrying the server's message on failure
async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  const stored = token ?? localStorage.getItem('medislot_token');
  if (stored) headers.Authorization = `Bearer ${stored}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. server down)
  }

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status; // lets callers react to 401 (session expired)
    throw error;
  }

  return data;
}

export default {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
};
