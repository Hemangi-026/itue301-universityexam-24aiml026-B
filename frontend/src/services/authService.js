// authService: authentication API calls.
import api from './api';

// POST /auth/login — returns { success, message, token, user }
const login = async (email, password) => {
  const data = await api.post('/auth/login', { email, password });
  return data; // { token, user, ... }
};

// POST /auth/register — returns { success, message, token, user }
const register = async (name, email, phone, password) => {
  const data = await api.post('/auth/register', {
    name, email, phone, password,
  });
  return data;
};

export default { login, register };
