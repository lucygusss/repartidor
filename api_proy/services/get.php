<?php
// Endpoints utilizados por la aplicación de repartidores.
if ($recurso === 'repartidor' && $param === 'perfil') {
  $repartidorId = isset($_GET['id']) ? (int) $_GET['id'] : 2;
  $stmt = $conn->prepare(
    'SELECT u.id, u.nombre, u.apellido, u.email, u.telefono,
            r.nombre AS rol, v.patente, v.tipo
     FROM usuarios u
     JOIN roles r ON r.id = u.rol_id
     LEFT JOIN vehiculos v ON v.repartidor_id = u.id
     WHERE u.id = ? AND r.nombre = ?'
  );
  $rol = 'repartidor';
  $stmt->bind_param('is', $repartidorId, $rol);
  $stmt->execute();
  $perfil = $stmt->get_result()->fetch_assoc();
  if (!$perfil) error("Repartidor no encontrado", 404);
  responder(array(
    'id' => (int) $perfil['id'],
    'nombre' => trim($perfil['nombre'] . ' ' . $perfil['apellido']),
    'email' => $perfil['email'],
    'telefono' => $perfil['telefono'],
    'vehiculo' => $perfil['tipo']
      ? ucfirst($perfil['tipo']) . ($perfil['patente'] ? ' - ' . $perfil['patente'] : '')
      : null,
  ));
}

if ($recurso === 'repartidor' && $param === 'pedidos') {
  $repartidorId = isset($_GET['id']) ? (int) $_GET['id'] : 2;
  $tipo = $_GET['tipo'] ?? 'pendientes';
  $estadoCompletado = $tipo === 'completados';

  $sql = $estadoCompletado
    ? 'SELECT e.id, e.codigo_seguimiento, e.estado, e.fecha_entrega,
              c.comprador_id, u.nombre AS cliente_nombre, u.apellido AS cliente_apellido,
              u.telefono AS cliente_telefono, u.email AS cliente_email,
              d.calle, d.numero, d.piso_depto, d.ciudad, d.provincia,
              d.codigo_postal, d.referencias
       FROM envios e
       JOIN compras c ON c.id = e.compra_id
       JOIN usuarios u ON u.id = c.comprador_id
       JOIN direcciones d ON d.id = e.direccion_id
       WHERE e.estado = ? AND (e.repartidor_id = ? OR e.repartidor_id IS NULL)
       ORDER BY COALESCE(e.fecha_entrega, e.actualizado_en) DESC, e.id DESC'
    : 'SELECT e.id, e.codigo_seguimiento, e.estado, e.fecha_ruta,
              c.comprador_id, u.nombre AS cliente_nombre, u.apellido AS cliente_apellido,
              u.telefono AS cliente_telefono, u.email AS cliente_email,
              d.calle, d.numero, d.piso_depto, d.ciudad, d.provincia,
              d.codigo_postal, d.referencias
       FROM envios e
       JOIN compras c ON c.id = e.compra_id
       JOIN usuarios u ON u.id = c.comprador_id
       JOIN direcciones d ON d.id = e.direccion_id
       WHERE e.estado <> ? AND (e.repartidor_id = ? OR e.repartidor_id IS NULL)
       ORDER BY e.actualizado_en ASC, e.id ASC';

  $estado = $estadoCompletado ? 'Entregado' : 'Entregado';
  $stmt = $conn->prepare($sql);
  if ($estadoCompletado) {
    $stmt->bind_param('si', $estado, $repartidorId);
  } else {
    $stmt->bind_param('si', $estado, $repartidorId);
  }
  $stmt->execute();
  $pedidos = [];
  foreach ($stmt->get_result() as $fila) {
    $pedidos[] = formatoPedidoRepartidor($conn, $fila);
  }
  responder($pedidos);
}

if ($recurso === 'repartidor' && $param === 'pedido' && ctype_digit($_GET['id'] ?? '')) {
  $pedidoId = (int) $_GET['id'];
  $stmt = $conn->prepare(
    'SELECT e.id, e.codigo_seguimiento, e.estado, e.fecha_ruta, e.fecha_entrega,
            c.comprador_id, u.nombre AS cliente_nombre, u.apellido AS cliente_apellido,
            u.telefono AS cliente_telefono, u.email AS cliente_email,
            d.calle, d.numero, d.piso_depto, d.ciudad, d.provincia,
            d.codigo_postal, d.referencias
     FROM envios e
     JOIN compras c ON c.id = e.compra_id
     JOIN usuarios u ON u.id = c.comprador_id
     JOIN direcciones d ON d.id = e.direccion_id
     WHERE e.id = ?'
  );
  $stmt->bind_param('i', $pedidoId);
  $stmt->execute();
  $fila = $stmt->get_result()->fetch_assoc();
  if (!$fila) error("Pedido no encontrado", 404);
  responder(formatoPedidoRepartidor($conn, $fila));
}

if ($recurso === 'repartidor' && $param === 'seguimiento') {
  $codigo = trim($_GET['codigo'] ?? '');
  if ($codigo === '') error("Ingresá un código de seguimiento", 422);

  $stmt = $conn->prepare(
    'SELECT id, codigo_seguimiento, estado, repartidor_id,
            fecha_ruta, fecha_entrega, actualizado_en
     FROM envios WHERE codigo_seguimiento = ?'
  );
  $stmt->bind_param('s', $codigo);
  $stmt->execute();
  $envio = $stmt->get_result()->fetch_assoc();
  if (!$envio) error("Envío no encontrado", 404);

  $stmt = $conn->prepare(
    'SELECT estado, descripcion, fecha
     FROM historial_envio
     WHERE envio_id = ?
     ORDER BY fecha ASC, id ASC'
  );
  $stmt->bind_param('i', $envio['id']);
  $stmt->execute();
  $historial = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

  responder(array(
    'id' => (int) $envio['id'],
    'codigo_seguimiento' => $envio['codigo_seguimiento'],
    'estado' => $envio['estado'],
    'repartidor_id' => $envio['repartidor_id'] !== null ? (int) $envio['repartidor_id'] : null,
    'fecha_ruta' => $envio['fecha_ruta'],
    'fecha_entrega' => $envio['fecha_entrega'],
    'historial' => $historial,
  ));
}
if ($recurso === '') {
  responder(array("api" => "Mercado Envios", "estado" => "ok"));
}

if ($recurso === 'compras') {
  $usuario = requerirRol(['comprador']);

  $sql = 'SELECT c.id, DATE(c.fecha) AS fecha, c.total,
                 GROUP_CONCAT(p.titulo SEPARATOR ", ") AS titulo,
                 e.codigo_seguimiento, e.estado
          FROM compras c
          JOIN envios e ON e.compra_id = c.id
          LEFT JOIN compra_items ci ON ci.compra_id = c.id
          LEFT JOIN productos p ON p.id = ci.producto_id
          WHERE c.comprador_id = ?
          GROUP BY c.id, e.id
          ORDER BY c.fecha DESC, c.id DESC
          LIMIT 20';
  $stmt = $conn->prepare($sql);
  $stmt->bind_param('i', $usuario['id']);
  $stmt->execute();

  $compras = [];
  foreach ($stmt->get_result() as $fila) {
    $fila['id'] = (int) $fila['id'];
    $fila['total'] = (float) $fila['total'];
    $compras[] = $fila;
  }
  responder($compras);
}

if ($recurso === 'envios' && $param !== null) {
  $usuario = requerirRol(['comprador']);

  $stmt = $conn->prepare(
    'SELECT e.id, e.codigo_seguimiento, e.estado
     FROM envios e JOIN compras c ON c.id = e.compra_id
     WHERE e.codigo_seguimiento = ? AND c.comprador_id = ?'
  );
  $stmt->bind_param('si', $param, $usuario['id']);
  $stmt->execute();
  $envio = $stmt->get_result()->fetch_assoc();
  if (!$envio) {
    error("Envío no encontrado", 404);
  }

  $stmt = $conn->prepare(
    'SELECT estado, descripcion, DATE_FORMAT(fecha, "%Y-%m-%d %H:%i") AS fecha
     FROM historial_envio WHERE envio_id = ? ORDER BY fecha ASC, id ASC'
  );
  $stmt->bind_param('i', $envio['id']);
  $stmt->execute();
  $historial = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

  responder(array(
    "codigo_seguimiento" => $envio['codigo_seguimiento'],
    "estado" => $envio['estado'],
    "historial" => $historial
  ));
}

if ($recurso === 'reclamos' && $param === null) {
  $usuario = requerirRol(['comprador']);

  $stmt = $conn->prepare('SELECT id FROM reclamos WHERE comprador_id = ? ORDER BY creado_en DESC, id DESC');
  $stmt->bind_param('i', $usuario['id']);
  $stmt->execute();

  $reclamos = [];
  foreach ($stmt->get_result() as $fila) {
    $reclamos[] = reclamoCompleto($conn, (int) $fila['id']);
  }
  responder($reclamos);
}

// GET /productos - Listar productos disponibles (público, sin autenticación)
if ($recurso === 'productos') {
  $limite = intval($_GET['limite'] ?? 100);
  $offset = intval($_GET['offset'] ?? 0);
  $buscar = trim($_GET['buscar'] ?? '');

  $sql = 'SELECT id, titulo, descripcion, precio, imagen_url FROM productos WHERE 1=1';
  $params = [];
  $types = '';

  if ($buscar !== '') {
    $sql .= ' AND (titulo LIKE ? OR descripcion LIKE ?)';
    $like = '%' . $buscar . '%';
    $params[] = $like;
    $params[] = $like;
    $types .= 'ss';
  }

  $sql .= ' ORDER BY id ASC LIMIT ? OFFSET ?';
  $params[] = $limite;
  $params[] = $offset;
  $types .= 'ii';

  $stmt = $conn->prepare($sql);
  if ($types !== '') {
    $stmt->bind_param($types, ...$params);
  }
  $stmt->execute();

  $productos = [];
  foreach ($stmt->get_result() as $fila) {
    $fila['id'] = (int) $fila['id'];
    $fila['precio'] = (float) $fila['precio'];
    $productos[] = $fila;
  }
  responder($productos);
}

// GET /productos/{id} - Obtener un producto por su ID
if ($recurso === 'productos' && $param !== null && ctype_digit($param)) {
  $stmt = $conn->prepare('SELECT id, titulo, descripcion, precio, imagen_url FROM productos WHERE id = ?');
  $stmt->bind_param('i', $param);
  $stmt->execute();
  $producto = $stmt->get_result()->fetch_assoc();
  if (!$producto) {
    error("Producto no encontrado", 404);
  }
  $producto['id'] = (int) $producto['id'];
  $producto['precio'] = (float) $producto['precio'];
  responder($producto);
}
?>