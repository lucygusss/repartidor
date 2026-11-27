/**
 * Capa de comunicación con la API de Mercado Envios
 * Base URL: http://localhost/proyecto-react/api_proy/index.php/
 */

const API_BASE = 'http://localhost/proyecto-react/api_proy/index.php';

const api = {
  /**
   * Realiza una petición a la API y devuelve los datos JSON
   * @param {string} endpoint - Ruta del endpoint (ej: /productos, /envios)
   * @param {string} method - Método HTTP (GET, POST, PUT, DELETE)
   * @param {object} body - Datos a enviar en el cuerpo (POST/PUT)
   * @returns {Promise<any>}
   */
  async request(endpoint, method = 'GET', body = null) {
    const url = API_BASE + endpoint;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };

    if (body && (method === 'POST' || method === 'PUT')) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, options);

      // Si la respuesta no es OK, intentar leer el mensaje de error
      if (!response.ok) {
        let errorMsg = `Error ${response.status}`;
        try {
          const errorData = await response.json();
          errorMsg = errorData.error || errorMsg;
        } catch (e) {
          // Ignorar si no se puede parsear el error
        }
        throw new Error(errorMsg);
      }

      // Respuesta vacía (204 No Content)
      if (response.status === 204) {
        return null;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('No se puede conectar con el servidor. Verifique que XAMPP esté ejecutándose.');
      }
      throw error;
    }
  },

  // ============ PRODUCTOS ============

  /** GET /productos - Listar productos */
  async obtenerProductos(limite = 100, offset = 0, buscar = '') {
    const qs = new URLSearchParams({ limite, offset, buscar });
    return this.request(`/productos?${qs}`, 'GET');
  },

  /** GET /productos/{id} - Obtener un producto */
  async obtenerProducto(id) {
    return this.request(`/productos/${id}`, 'GET');
  },

  // ============ ENVÍOS ============

  /** POST /envios - Crear un nuevo envío */
  async crearEnvio(datos) {
    return this.request('/envios', 'POST', datos);
  },

  /** GET /envios - Listar envíos (requiere autenticación) */
  async obtenerEnvios() {
    return this.request('/envios', 'GET');
  },

  /** PUT /envios/{id} - Actualizar estado de envío */
  async actualizarEstadoEnvio(id, estado, descripcion = '') {
    return this.request(`/envios/${id}`, 'PUT', { estado, descripcion });
  },

  // ============ AUTENTICACIÓN ============

  /** POST /auth/login - Iniciar sesión */
  async login(email, password) {
    return this.request('/auth/login', 'POST', { email, password });
  },

  /** POST /auth/register - Registrar usuario */
  async registrar(datos) {
    return this.request('/auth/register', 'POST', datos);
  },

  // ============ COMPRAS ============

  /** GET /compras - Listar compras del usuario autenticado */
  async obtenerCompras() {
    return this.request('/compras', 'GET');
  },

  // ============ SEGUIMIENTO ============

  /** GET /envios/{codigo} - Obtener detalle y historial de un envío por código */
  async obtenerEnvioPorCodigo(codigo) {
    return this.request(`/envios/${codigo}`, 'GET');
  }
};
