import apiClient from './client';

export const signupApi = async (payload) => {
  const { data } = await apiClient.post('/auth/signup', payload);
  return data;
};

export const loginApi = async (payload) => {
  const { data } = await apiClient.post('/auth/login', payload);
  return data;
};

export const getMeApi = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data;
};

export const changePasswordApi = async (payload) => {
  const { data } = await apiClient.patch('/auth/password', payload);
  return data;
};

export const updateAvatarApi = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);
  const { data } = await apiClient.patch('/auth/avatar', formData);
  return data;
};
