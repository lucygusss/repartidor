import axios from 'axios';
import { API_URL, USAR_MOCK } from '../config';
import { obtenerToken } from '../storage';

const api = axios.create({ baseURL: API_URL });

// Interceptor para agregar el token si el usuario está logueado
api.interceptors.request.use(async (config) => {
  const token = await obtenerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para estandarizar errores
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const mensaje = error.response?.data?.error || 'No se pudo conectar con el servidor';
    return Promise.reject(new Error(mensaje));
  }
);

export const apiService = {
  // ============ AUTENTICACIÓN ============
  async login(email, password) {
    const respuesta = await api.post('/auth/login', { email, password });
    return respuesta.data;
  },

  async registrar(datos) {
    const respuesta = await api.post('/auth/register', datos);
    return respuesta.data;
  },

  // ============ PRODUCTOS ============
  async obtenerProductos(limite = 50, offset = 0, buscar = '') {
    const respuesta = await api.get(`/productos?limite=${limite}&offset=${offset}&buscar=${encodeURIComponent(buscar)}`);
    return respuesta.data;
  },

  async obtenerProducto(id) {
    const respuesta = await api.get(`/productos/${id}`);
    return respuesta.data;
  },

  // ============ ENVÍOS ============
  async crearEnvio(datos) {
    const respuesta = await api.post('/envios', datos);
    return respuesta.data;
  },

  async obtenerEnvios() {
    const respuesta = await api.get('/envios');
    return respuesta.data;
  },

  async actualizarEstadoEnvio(id, estado, descripcion = '') {
    const respuesta = await api.put(`/envios/${id}`, { estado, descripcion });
    return respuesta.data;
  },

  async obtenerEnvioPorCodigo(codigo) {
    const respuesta = await api.get(`/envios/${codigo}`);
    return respuesta.data;
  },

  // ============ COMPRAS ============
  async obtenerCompras() {
    const respuesta = await api.get('/compras');
    return respuesta.data;
  },
};

export default api;
