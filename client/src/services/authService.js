import api, { setAuthToken, setCsrfToken } from './api';

export async function loginStudent({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
  if (data.token) setAuthToken(data.token);
  if (data.csrfToken) setCsrfToken(data.csrfToken);
  return data.user;
}

export async function registerStudent({ name, email, password, confirmPassword, skillLevel }) {
  const { data } = await api.post('/auth/register', {
    name,
    email,
    password,
    confirmPassword,
    skillLevel,
  });
  if (data.token) setAuthToken(data.token);
  if (data.csrfToken) setCsrfToken(data.csrfToken);
  return data.user;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  if (data.csrfToken) setCsrfToken(data.csrfToken);
  return data.user;
}

export async function logoutStudent() {
  try {
    await api.post('/auth/logout');
  } finally {
    setAuthToken('');
    setCsrfToken('');
  }
}

export async function updateStudentProfile(updates) {
  const { data } = await api.put('/users/profile', updates);
  return data.user;
}

export async function requestPasswordReset(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function validatePasswordResetToken(token) {
  const { data } = await api.get(`/auth/reset-password/validate?token=${encodeURIComponent(token)}`);
  return data;
}

export async function resetPasswordWithToken({ token, password, confirmPassword }) {
  const { data } = await api.post('/auth/reset-password', {
    token,
    password,
    confirmPassword,
  });
  return data;
}
