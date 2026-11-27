<?php
// Actualización utilizada por la App 2 (repartidor).
if ($recurso === 'repartidor' && $param === 'pedido' && ctype_digit($_GET['id'] ?? '')) {
  $id = (int) $_GET['id'];
  $d = cuerpoJson();
  if (($d['estado'] ?? '') !== 'Entregado') {
    error("Solo se permite marcar el pedido como Entregado", 422);
  }

  $repartidorId = isset($d['repartidor_id']) ? (int) $d['repartidor_id'] : 2;
  $stmt = $conn->prepare('SELECT id, estado FROM envios WHERE id = ?');
  $stmt->bind_param('i', $id);
  $stmt->execute();
  $envio = $stmt->get_result()->fetch_assoc();
  if (!$envio) error("Pedido no encontrado", 404);

  $dniReceptor = trim($d['dni_receptor'] ?? '');
  $stmt = $conn->prepare(
    'UPDATE envios
     SET repartidor_id = ?, estado = ?, fecha_entrega = NOW(), dni_receptor = ?
     WHERE id = ?'
  );
  $estado = 'Entregado';
  $stmt->bind_param('issi', $repartidorId, $estado, $dniReceptor, $id);
  $stmt->execute();

  $stmt = $conn->prepare(
    'INSERT INTO historial_envio (envio_id, estado, descripcion)
     VALUES (?, ?, ?)'
  );
  $descripcion = 'Pedido entregado por la aplicación del repartidor';
  $stmt->bind_param('iss', $id, $estado, $descripcion);
  $stmt->execute();

  responder(array(
    'mensaje' => 'Pedido entregado correctamente',
    'id' => $id,
    'estado' => 'Entregado',
  ));
}

if ($recurso === 'reclamos' && $param !== null && ctype_digit($param)) {
  $id = (int) $param;
  $usuario = requerirRol(['comprador']);
  $reclamo = buscarReclamoPropio($conn, $id, $usuario['id']);

  if ($reclamo['estado'] !== 'Abierto') {
    error("Solo se pueden editar reclamos abiertos", 422);
  }

  $descripcion = trim(cuerpoJson()['descripcion'] ?? '');
  if ($descripcion === '') {
    error("La descripción no puede estar vacía", 422);
  }

  $stmt = $conn->prepare('UPDATE reclamos SET descripcion = ? WHERE id = ?');
  $stmt->bind_param('si', $descripcion, $id);
  $stmt->execute();

  responder(reclamoCompleto($conn, $id));
}

// PUT /envios/{id} - Actualizar estado de un envío (requiere autenticación, repartidor o admin)
if ($recurso === 'envios' && $param !== null && ctype_digit($param)) {
  $id = (int) $param;
  $usuario = requerirRol(['repartidor', 'admin']);

  $d = cuerpoJson();
  $nuevoEstado = $d['estado'] ?? '';
  $descripcion = trim($d['descripcion'] ?? '');

  $estadosValidos = ['Pendiente', 'En preparación', 'Despachado', 'En tránsito', 'En distribución', 'Entregado', 'Cancelado', 'Con inconvenientes'];
  if (!in_array($nuevoEstado, $estadosValidos, true)) {
    error("Estado inválido. Valores permitidos: " . implode(', ', $estadosValidos), 422);
  }

  // Verificar que el envío exista
  $stmt = $conn->prepare('SELECT id, estado, codigo_seguimiento FROM envios WHERE id = ?');
  $stmt->bind_param('i', $id);
  $stmt->execute();
  $envio = $stmt->get_result()->fetch_assoc();
  if (!$envio) {
    error("Envío no encontrado", 404);
  }

  // Actualizar el estado del envío
  $fechaEntrega = null;
  if ($nuevoEstado === 'Entregado') {
    $fechaEntrega = date('Y-m-d H:i:s');
  }
  $stmt = $conn->prepare('UPDATE envios SET estado = ?, fecha_entrega = ?, actualizado_en = NOW() WHERE id = ?');
  $stmt->bind_param('ssi', $nuevoEstado, $fechaEntrega, $id);
  $stmt->execute();

  // Registrar en historial de seguimiento
  $descHistorial = $descripcion !== '' ? $descripcion : "Estado cambiado a: $nuevoEstado";
  $stmtHist = $conn->prepare('INSERT INTO historial_seguimiento (envio_id, estado, descripcion, fecha) VALUES (?, ?, ?, NOW())');
  $stmtHist->bind_param('iss', $id, $nuevoEstado, $descHistorial);
  $stmtHist->execute();

  responder(array(
    "mensaje" => "Estado del envío actualizado",
    "envio_id" => $id,
    "codigo_seguimiento" => $envio['codigo_seguimiento'],
    "estado_anterior" => $envio['estado'],
    "estado_nuevo" => $nuevoEstado
  ));
}
?>