import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 8000,
});

export const cameraService = {
  getCameras: () => api.get('/cameras').then(res => res.data),
  movePtz: (id, pan, tilt, zoom = 0) => api.post(`/cameras/${id}/ptz/move`, { pan, tilt, zoom }).then(res => res.data),
  stopPtz: (id) => api.post(`/cameras/${id}/ptz/stop`).then(res => res.data),
};

export const streamService = {
  getStatus: () => api.get('/stream/status').then(res => res.data),
};

export const recordingService = {
  getRecordings: (cameraId) => api.get('/recordings', { params: { cameraId } }).then(res => res.data),
};

export const aiService = {
  askScene: (question, cameraId = 'okam-3038-default') =>
    api.post('/ai/ask', { question, camera_id: cameraId }).then(res => res.data),
};

export default api;
