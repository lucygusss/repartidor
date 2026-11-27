<?php
function responder($datos, $codigo = 200) {
  http_response_code($codigo);
  echo json_encode($datos, JSON_UNESCAPED_UNICODE);
  exit;
}

function error($mensaje, $codigo = 400) {
  responder(array("error" => $mensaje), $codigo);
}

// Lee el JSON que manda la app en el body (POST / PUT)
function cuerpoJson() {
  $datos = json_decode(file_get_contents('php://input'), true);
  return is_array($datos) ? $datos : array();
}

// Un token son 3 partes en base64: encabezado.datos.firma
function b64url_encode($datos) {
  return rtrim(strtr(base64_encode($datos), '+/', '-_'), '=');
}

function b64url_decode($datos) {
  return base64_decode(strtr($datos, '-_', '+/'));
}

function crearJwt($payload, $secreto, $horas) {
  $payload['exp'] = time() + $horas * 3600;
  $h = b64url_encode(json_encode(array('alg' => 'HS256', 'typ' => 'JWT')));
  $p = b64url_encode(json_encode($payload));
  $firma = b64url_encode(hash_hmac('sha256', "$h.$p", $secreto, true));
  return "$h.$p.$firma";
}

// Devuelve los datos del token si es válido y no venció; si no, null
function verificarJwt($token, $secreto) {
  $partes = explode('.', $token);
  if (count($partes) !== 3) return null;
  list($h, $p, $firma) = $partes;
  $esperada = b64url_encode(hash_hmac('sha256', "$h.$p", $secreto, true));
  if (!hash_equals($esperada, $firma)) return null;
  $payload = json_decode(b64url_decode($p), true);
  if (!is_array($payload) || ($payload['exp'] ?? 0) < time()) return null;
  return $payload;
}

// Lee el header "Authorization: Bearer <token>"
function obtenerBearer() {
  $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? null;
  if (!$header && function_exists('getallheaders')) {
    foreach (getallheaders() as $nombre => $valor) {
      if (strtolower($nombre) === 'authorization') $header = $valor;
    }
  }
  if ($header && preg_match('/^Bearer\s+(.+)$/i', $header, $m)) return $m[1];
  return null;
}

// CONTROL DE ACCESOS: exige token válido y que el rol esté permitido.
//  - sin token o token inválido -> 401
//  - token válido pero rol no permitido (ej: repartidor en ruta de comprador) -> 403
// Devuelve array('id' => ..., 'rol' => ...) del usuario del token.
function requerirRol($rolesPermitidos) {
  global $jwt_secret;
  $token = obtenerBearer();
  if (!$token) error("Falta el token de autorización", 401);
  $payload = verificarJwt($token, $jwt_secret);
  if (!$payload) error("Token inválido o vencido", 401);
  if (!in_array($payload['rol'], $rolesPermitidos, true)) {
    error("No tenés permiso para acceder a este recurso", 403);
  }
  return array('id' => (int) $payload['sub'], 'rol' => $payload['rol']);
}

// Un reclamo con el título del producto y el código de envío (formato que espera la app)
function reclamoCompleto($conn, $id) {
  $stmt = $conn->prepare(
    'SELECT r.id, e.codigo_seguimiento, r.motivo, r.descripcion, r.estado,
            DATE(r.creado_en) AS creado_en,
            (SELECT GROUP_CONCAT(p.titulo SEPARATOR ", ")
               FROM compra_items ci JOIN productos p ON p.id = ci.producto_id
              WHERE ci.compra_id = e.compra_id) AS titulo
     FROM reclamos r JOIN envios e ON e.id = r.envio_id
     WHERE r.id = ?'
  );
  $stmt->bind_param('i', $id);
  $stmt->execute();
  $fila = $stmt->get_result()->fetch_assoc();
  $fila['id'] = (int) $fila['id'];
  return $fila;
}

// Busca un reclamo SOLO si pertenece al comprador del token (si no, 404)
function buscarReclamoPropio($conn, $id, $compradorId) {
  $stmt = $conn->prepare('SELECT id, estado FROM reclamos WHERE id = ? AND comprador_id = ?');
  $stmt->bind_param('ii', $id, $compradorId);
  $stmt->execute();
  $reclamo = $stmt->get_result()->fetch_assoc();
  if (!$reclamo) error("Reclamo no encontrado", 404);
  return $reclamo;
}

function formatoPedidoRepartidor($conn, $envio) {
  $stmt = $conn->prepare(
    'SELECT p.titulo AS nombre, ci.cantidad, ci.precio_unitario
     FROM compra_items ci JOIN productos p ON p.id = ci.producto_id
     WHERE ci.compra_id = (
       SELECT compra_id FROM envios WHERE id = ?
     )
     ORDER BY ci.id'
  );
  $stmt->bind_param('i', $envio['id']);
  $stmt->execute();
  $productos = [];
  foreach ($stmt->get_result() as $producto) {
    $productos[] = array(
      'nombre' => $producto['nombre'],
      'cantidad' => (int) $producto['cantidad'],
      'precio' => (float) $producto['precio_unitario'],
    );
  }

  $direccionCompleta = trim(implode(', ', array_filter(array(
    $envio['calle'] . ' ' . $envio['numero'],
    $envio['piso_depto'],
    $envio['ciudad'],
    $envio['provincia'],
    $envio['codigo_postal'],
  ))));

  return array(
    'id' => (int) $envio['id'],
    'codigoSeguimiento' => $envio['codigo_seguimiento'],
    'estado' => strtolower($envio['estado']) === 'entregado' ? 'completado' : 'pendiente',
    'estadoDb' => $envio['estado'],
    'fecha' => ($envio['fecha_entrega'] ?? null) ?: ($envio['fecha_ruta'] ?? null),
    'cliente' => array(
      'nombre' => $envio['cliente_nombre'],
      'apellido' => $envio['cliente_apellido'],
      'telefono' => $envio['cliente_telefono'],
      'email' => $envio['cliente_email'],
    ),
    'direccion' => array(
      'calle' => $envio['calle'],
      'numero' => $envio['numero'],
      'piso' => $envio['piso_depto'],
      'ciudad' => $envio['ciudad'],
      'provincia' => $envio['provincia'],
      'codigoPostal' => $envio['codigo_postal'],
      'referencia' => $envio['referencias'],
      'completa' => $direccionCompleta,
    ),
    'productos' => $productos,
  );
}
?>