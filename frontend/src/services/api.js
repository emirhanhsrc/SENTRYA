import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 8000,
});

export const cameraService = {
  getCameras: () => api.get('/cameras').then(res => res.data),
  movePtz: (id, pan, tilt, zoom = 0) => api.post(`/cameras/${id}/ptz/move`, { pan, tilt, zoom }).then(res => res.data),
  relativePtz: (id, pan, tilt) => api.post(`/cameras/${id}/ptz/relative`, { pan, tilt, zoom: 0 }).then(res => res.data),
  zoomPtz: (id, step) => api.post(`/cameras/${id}/ptz/zoom`, { step }).then(res => res.data),
  stopPtz: (id) => api.post(`/cameras/${id}/ptz/stop`).then(res => res.data),
  gotoHome: (id) => api.post(`/cameras/${id}/ptz/home`).then(res => res.data),
  setHome: (id) => api.post(`/cameras/${id}/ptz/set-home`).then(res => res.data),
  savePreset: (id, name) => api.post(`/cameras/${id}/ptz/presets/save`, { name }).then(res => res.data),
  gotoPreset: (id, token) => api.post(`/cameras/${id}/ptz/presets/goto`, { token }).then(res => res.data),
  getPresets: (id) => api.get(`/cameras/${id}/ptz/presets`).then(res => res.data),
  getImaging: (id) => api.get(`/cameras/${id}/imaging`).then(res => res.data),
  setIrCut: (id, mode) => api.post(`/cameras/${id}/imaging/ir-cut`, { mode }).then(res => res.data),
  setBacklight: (id, enabled) => api.post(`/cameras/${id}/imaging/backlight`, { enabled }).then(res => res.data),
  setParameters: (id, brightness, contrast, saturation) =>
    api.post(`/cameras/${id}/imaging/parameters`, { brightness, contrast, saturation }).then(res => res.data),
  triggerSiren: (id, active = true) =>
    api.post(`/cameras/${id}/siren`, { active }).then(res => res.data),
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
