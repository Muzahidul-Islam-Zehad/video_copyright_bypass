import axios from 'axios';

const API_URL = 'http://localhost:5000';

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('video', file);
  const response = await axios.post(`${API_URL}/upload`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data.file_id;
};

export const processVideo = async (fileId, methods, strengths) => {
  const response = await axios.post(`${API_URL}/process`, {
    file_id: fileId,
    methods,
    strengths
  });
  return response.data;
};

export const getStatus = async (fileId) => {
  const response = await axios.get(`${API_URL}/status/${fileId}`);
  return response.data;
};

export const getDownloadUrl = (fileId) => {
  return `${API_URL}/download/${fileId}`;
};
