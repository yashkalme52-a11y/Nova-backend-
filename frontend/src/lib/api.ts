import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const uploadFile = async (file: File, onProgress: (progress: number) => void) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

export const getJobStatus = async (jobId: string) => {
  const response = await axios.get(`${API_BASE_URL}/status/${jobId}`);
  return response.data;
};

export const getDownloadUrl = (filename: string) => {
  return `${API_BASE_URL}/download/${filename}`;
};

export const getUsageData = async () => {
  const response = await axios.get(`${API_BASE_URL}/usage`);
  return response.data;
};

export const getHistoryData = async () => {
  const response = await axios.get(`${API_BASE_URL}/history`);
  return response.data;
};
