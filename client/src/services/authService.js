import api from './api';

export async function loginStudent({ email, password }) {
  const { data } = await api.post('/auth/login', { email, password });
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
  return data.user;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function logoutStudent() {
  await api.post('/auth/logout');
}

export async function updateStudentProfile(updates) {
  const { data } = await api.put('/users/profile', updates);
  return data.user;
}
