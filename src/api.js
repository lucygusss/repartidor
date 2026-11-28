import { API_URL, REPARTIDOR_ID } from './config';

async function request(ruta, opciones = {}) {
  const respuesta = await fetch(`${API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(opciones.headers || {}),
    },
  });
  const texto = await respuesta.text();
  const datos = texto
    ? JSON.parse(texto.replace(/^\uFEFF/, '').trim())
    : {};
  if (!respuesta.ok) {
    throw new Error(datos.error || 'No se pudo conectar con la API');
  }
  return datos;
}

export function iniciarSesion(email, password) {
  return request('auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function obtenerPerfil(repartidorId = REPARTIDOR_ID) {
  return request(`repartidor/perfil?id=${repartidorId}`);
}

export function obtenerPedidos(tipo = 'pendientes', repartidorId = REPARTIDOR_ID) {
  return request(`repartidor/pedidos?id=${repartidorId}&tipo=${tipo}`);
}

export function obtenerPedido(id) {
  return request(`repartidor/pedido?id=${encodeURIComponent(id)}`);
}

export function consultarSeguimiento(codigo) {
  return request(`repartidor/seguimiento?codigo=${encodeURIComponent(codigo)}`);
}

export function crearPedido(datos) {
  return request('repartidor/pedidos', {
    method: 'POST',
    body: JSON.stringify({
      repartidor_id: REPARTIDOR_ID,
      ...datos,
    }),
  });
}

export function entregarPedido(id) {
  return request(`repartidor/pedido?id=${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify({
      estado: 'Entregado',
      repartidor_id: REPARTIDOR_ID,
    }),
  });
}

export function eliminarPedido(id) {
  return request(`repartidor/pedidos?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
