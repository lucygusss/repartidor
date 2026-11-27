<?php
// DELETE /repartidor/pedidos/{id}
if ($recurso === 'repartidor' && $param === 'pedidos' && ctype_digit($_GET['id'] ?? '')) {
  $id = (int) $_GET['id'];
  $stmt = $conn->prepare('SELECT id FROM envios WHERE id = ?');
  $stmt->bind_param('i', $id);
  $stmt->execute();
  if (!$stmt->get_result()->fetch_assoc()) error("Pedido no encontrado", 404);

  $conn->begin_transaction();
  try {
    $stmt = $conn->prepare('DELETE FROM reclamos WHERE envio_id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt = $conn->prepare('DELETE FROM historial_envio WHERE envio_id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $stmt = $conn->prepare('DELETE FROM envios WHERE id = ?');
    $stmt->bind_param('i', $id);
    $stmt->execute();
    $conn->commit();
  } catch (Throwable $e) {
    $conn->rollback();
    throw $e;
  }
  responder(array('ok' => true, 'id' => $id));
}

if ($recurso === 'reclamos' && $param !== null && ctype_digit($param)) {
  $id = (int) $param;
  $usuario = requerirRol(['comprador']);
  $reclamo = buscarReclamoPropio($conn, $id, $usuario['id']);

  if ($reclamo['estado'] !== 'Abierto') {
    error("Solo se pueden cancelar reclamos abiertos", 422);
  }

  $stmt = $conn->prepare('DELETE FROM reclamos WHERE id = ?');
  $stmt->bind_param('i', $id);
  $stmt->execute();

  responder(array("ok" => true));
}
?>