import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur: ajouter le token JWT automatiquement
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur: gérer les erreurs 401 (token expiré)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('utilisateur');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth Service ───────────────────────────────────────────────────
export const authService = {
  connexion: (data) => api.post('/auth/connexion', data),
  inscription: (data) => api.post('/auth/inscription', data),
  getProfil: () => api.get('/auth/profil'),
  modifierProfil: (data) => api.put('/auth/profil', data),
};

// ─── Restaurant Service ─────────────────────────────────────────────
export const restaurantService = {
  getAll: (params) => api.get('/restaurants', { params }),
  getById: (id) => api.get(`/restaurants/${id}`),
  getMenus: (id, params) => api.get(`/restaurants/${id}/menus`, { params }),
  creer: (data) => api.post('/restaurants', data),
  modifier: (id, data) => api.put(`/restaurants/${id}`, data),
  supprimer: (id) => api.delete(`/restaurants/${id}`),
  toggleOuverture: (id) => api.patch(`/restaurants/${id}/toggle`),
};

// ─── Menu Service ───────────────────────────────────────────────────
export const menuService = {
  getAll: (params) => api.get('/menus', { params }),
  getById: (id) => api.get(`/menus/${id}`),
  creer: (data) => api.post('/menus', data),
  modifier: (id, data) => api.put(`/menus/${id}`, data),
  supprimer: (id) => api.delete(`/menus/${id}`),
};

// ─── Reservation Service ────────────────────────────────────────────
export const reservationService = {
  creer: (data) => api.post('/reservations', data),
  getMesReservations: (params) => api.get('/reservations/mes-reservations', { params }),
  getById: (id) => api.get(`/reservations/${id}`),
  modifier: (id, data) => api.put(`/reservations/${id}`, data),
  annuler: (id) => api.patch(`/reservations/${id}/annuler`),
  // Admin
  getAll: (params) => api.get('/reservations', { params }),
  getStats: () => api.get('/reservations/admin/stats'),
  valider: (id) => api.patch(`/reservations/${id}/valider`),
};

// ─── Paiement Service ───────────────────────────────────────────────
export const paiementService = {
  getMesPaiements: () => api.get('/paiements/mes-paiements'),
  getRecu: (id) => api.get(`/paiements/${id}/recu`),
  getAll: (params) => api.get('/paiements', { params }),
  rembourser: (id) => api.patch(`/paiements/${id}/rembourser`),
};

// ─── Notification Service ───────────────────────────────────────────
export const notificationService = {
  getMesNotifications: (params) => api.get('/notifications/mes-notifications', { params }),
  countNonLues: () => api.get('/notifications/non-lues/count'),
  marquerCommeLue: (id) => api.patch(`/notifications/${id}/lue`),
  toutMarquerCommeLue: () => api.patch('/notifications/tout-lire'),
  envoyer: (data) => api.post('/notifications', data),
};

// ─── QRCode Service ─────────────────────────────────────────────────
export const qrcodeService = {
  getByReservation: (resId) => api.get(`/qrcodes/reservation/${resId}`),
  valider: (code) => api.get(`/qrcodes/valider/${code}`),
  scanner: (code) => api.patch(`/qrcodes/scanner/${code}`),
};

// ─── Utilisateur Service (Admin) ────────────────────────────────────
export const utilisateurService = {
  getAll: (params) => api.get('/utilisateurs', { params }),
  getById: (id) => api.get(`/utilisateurs/${id}`),
  supprimer: (id) => api.delete(`/utilisateurs/${id}`),
};

export default api;
