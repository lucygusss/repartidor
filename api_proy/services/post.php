<?php
$d = cuerpoJson();

// POST /repartidor/pedidos - Crea un envío para que aparezca en App 2.
if ($recurso === 'repartidor' && $param === 'pedidos') {
  $compraId = (int) ($d['compra_id'] ?? 0);
  $direccionId = (int) ($d['direccion_id'] ?? 0);
  $repartidorId = isset($d['repartidor_id']) ? (int) $d['repartidor_id'] : 2;
  if ($compraId <= 0 || $direccionId <= 0) {
    error("Faltan compra_id y direccion_id", 422);
  }

  $stmt = $conn->prepare('SELECT id FROM compras WHERE id = ?');
  $stmt->bind_param('i', $compraId);
  $stmt->execute();
  if (!$stmt->get_result()->fetch_assoc()) error("Compra no encontrada", 404);

  $stmt = $conn->prepare('SELECT id FROM direcciones WHERE id = ?');
  $stmt->bind_param('i', $direccionId);
  $stmt->execute();
  if (!$stmt->get_result()->fetch_assoc()) error("Dirección no encontrada", 404);

  do {
    $codigo = 'ME-' . str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT);
    $stmt = $conn->prepare('SELECT id FROM envios WHERE codigo_seguimiento = ?');
    $stmt->bind_param('s', $codigo);
    $stmt->execute();
  } while ($stmt->get_result()->fetch_assoc());

  $estado = 'Preparando';
  $stmt = $conn->prepare(
    'INSERT INTO envios (compra_id, direccion_id, repartidor_id, codigo_seguimiento, estado)
     VALUES (?, ?, ?, ?, ?)'
  );
  $stmt->bind_param('iiiss', $compraId, $direccionId, $repartidorId, $codigo, $estado);
  $stmt->execute();
  $envioId = $conn->insert_id;

  $stmt = $conn->prepare(
    'INSERT INTO historial_envio (envio_id, estado, descripcion)
     VALUES (?, ?, ?)'
  );
  $descripcion = 'Pedido creado desde la API';
  $stmt->bind_param('iss', $envioId, $estado, $descripcion);
  $stmt->execute();

  responder(array(
    'mensaje' => 'Pedido creado correctamente',
    'id' => $envioId,
    'codigo_seguimiento' => $codigo,
    'estado' => $estado,
  ), 201);
}

if ($recurso === 'auth' && $param === 'register') {
  // Limpiar los datos antes de validar
  $nombre = trim($d['nombre'] ?? '');
  $apellido = trim($d['apellido'] ?? '');
  $dni = trim($d['dni'] ?? '');
  $email = strtolower(trim($d['email'] ?? ''));
  $password = $d['password'] ?? '';
  $telefono = trim($d['telefono'] ?? '');
  if ($telefono === '') $telefono = null;

  foreach (['nombre' => $nombre, 'apellido' => $apellido, 'dni' => $dni, 'email' => $email, 'password' => $password] as $campo => $valor) {
    if ($valor === '') {
      error("Falta el campo: $campo", 422);
    }
  }
  if (!preg_match('/^\d{7,8}$/', $dni)) {
    error("DNI invÃ¡lido: tiene que tener 7 u 8 nÃºmeros", 422);
  }
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    error("Email invÃ¡lido", 422);
  }
  if (strlen($password) < 4) {
    error("La contraseÃ±a es muy corta", 422);
  }

  $stmt = $conn->prepare('SELECT id FROM usuarios WHERE email = ? OR dni = ?');
  $stmt->bind_param('ss', $email, $dni);
  $stmt->execute();
  if ($stmt->get_result()->num_rows > 0) {
    error("Ya existe un usuario con ese email o DNI", 409);
  }

  $hash = password_hash($password, PASSWORD_BCRYPT);

  // Por seguridad el rol NO viene de la app: todo el que se registra acÃ¡ es comprador.
  // (los repartidores los carga el equipo de la App 2)
  $rol = 'comprador';

  $stmt = $conn->prepare(
    'INSERT INTO usuarios (rol_id, nombre, apellido, dni, email, password_hash, telefono)
     VALUES ((SELECT id FROM roles WHERE nombre = ?), ?, ?, ?, ?, ?, ?)'
  );
  $stmt->bind_param('sssssss', $rol, $nombre, $apellido, $dni, $email, $hash, $telefono);
  try {
    $stmt->execute();
  } catch (mysqli_sql_exception $e) {
    // 1062 = clave duplicada (justo se registrÃ³ alguien igual entre la consulta y el INSERT)
    if ($e->getCode() == 1062) {
      error("Ya existe un usuario con ese email o DNI", 409);
    }
    throw $e;
  }

  responder(array("mensaje" => "Usuario creado correctamente", "id" => $conn->insert_id), 201);
}

if ($recurso === 'auth' && $param === 'login') {
  $email = trim($d['email'] ?? '');
  $password = $d['password'] ?? '';
  if ($email === '' || $password === '') {
    error("Email y contraseÃ±a son obligatorios", 422);
  }

  $stmt = $conn->prepare(
    'SELECT u.id, u.nombre, u.apellido, u.password_hash, u.activo, r.nombre AS rol
     FROM usuarios u JOIN roles r ON r.id = u.rol_id
     WHERE u.email = ?'
  );
  $stmt->bind_param('s', $email);
  $stmt->execute();
  $u = $stmt->get_result()->fetch_assoc();

  // Mismo mensaje si el usuario no existe o la clave estÃ¡ mal (no dar pistas)
  if (!$u || !$u['activo'] || !password_verify($password, $u['password_hash'])) {
    error("Credenciales incorrectas", 401);
  }

  // En vez de sesiÃ³n en el servidor, devolvemos un token con el id y el rol
  $token = crearJwt(array("sub" => (int) $u['id'], "rol" => $u['rol']), $jwt_secret, $jwt_horas);

  responder(array(
    "token" => $token,
    "usuario" => array("id" => (int) $u['id'], "nombre" => $u['nombre'] . ' ' . $u['apellido'], "rol" => $u['rol'])
  ));
}

if ($recurso === 'reclamos' && $param === null) {
  $usuario = requerirRol(['comprador']);

  $codigo = trim($d['codigo_seguimiento'] ?? '');
  $motivo = $d['motivo'] ?? 'no_recibido';
  $descripcion = trim($d['descripcion'] ?? '');

  if ($codigo === '') {
    error("Falta el cÃ³digo de seguimiento", 422);
  }
  if (!in_array($motivo, ['no_recibido', 'danado', 'otro'], true)) {
    error("Motivo invÃ¡lido", 422);
  }

  // El envÃ­o tiene que ser del comprador
  $stmt = $conn->prepare(
    'SELECT e.id, e.estado FROM envios e JOIN compras c ON c.id = e.compra_id
     WHERE e.codigo_seguimiento = ? AND c.comprador_id = ?'
  );
  $stmt->bind_param('si', $codigo, $usuario['id']);
  $stmt->execute();
  $envio = $stmt->get_result()->fetch_assoc();
  if (!$envio) {
    error("EnvÃ­o no encontrado", 404);
  }

  // Regla: solo se reclama si figura como Entregado
  if ($envio['estado'] !== 'Entregado') {
    error("Solo se puede generar un reclamo cuando el envÃ­o figura como Entregado", 422);
  }

  // No permitir dos reclamos en curso para el mismo envÃ­o
  $stmt = $conn->prepare("SELECT id FROM reclamos WHERE envio_id = ? AND estado <> 'Resuelto'");
  $stmt->bind_param('i', $envio['id']);
  $stmt->execute();
  if ($stmt->get_result()->num_rows > 0) {
    error("Ya tenÃ©s un reclamo en curso para este envÃ­o", 409);
  }

  $stmt = $conn->prepare('INSERT INTO reclamos (envio_id, comprador_id, motivo, descripcion) VALUES (?, ?, ?, ?)');
  $stmt->bind_param('iiss', $envio['id'], $usuario['id'], $motivo, $descripcion);
  $stmt->execute();

  responder(reclamoCompleto($conn, $conn->insert_id), 201);
}

// POST /envios - Crear un nuevo envío (requiere autenticación, rol comprador o admin)
if ($recurso === 'envios' && $param === null) {
  $usuario = requerirRol(['comprador', 'admin']);

  $d = cuerpoJson();

  // Validar campos obligatorios
  $camposObligatorios = ['compra_id', 'direccion_id', 'destinatario_nombre', 'destinatario_apellido', 'destinatario_dni', 'destinatario_telefono', 'destinatario_email', 'direccion_calle', 'direccion_numero', 'direccion_ciudad', 'direccion_provincia', 'direccion_codigo_postal', 'fecha_estimada_entrega', 'productos'];
  foreach ($camposObligatorios as $campo) {
    if (!isset($d[$campo]) || $d[$campo] === '' || $d[$campo] === []) {
      error("Falta el campo obligatorio: $campo", 422);
    }
  }

  // Validar que productos sea un array no vacío
  if (!is_array($d['productos']) || count($d['productos']) === 0) {
    error("Debe especificar al menos un producto", 422);
  }

  // Verificar que la compra existe y pertenece al comprador
  $stmt = $conn->prepare('SELECT id FROM compras WHERE id = ? AND comprador_id = ?');
  $stmt->bind_param('ii', $d['compra_id'], $usuario['id']);
  $stmt->execute();
  if ($stmt->get_result()->num_rows === 0) {
    error("Compra no encontrada o no te pertenece", 404);
  }

  // Verificar que la dirección exista y pertenezca al usuario
  $stmt = $conn->prepare('SELECT id FROM direcciones WHERE id = ? AND usuario_id = ?');
  $stmt->bind_param('ii', $d['direccion_id'], $usuario['id']);
  $stmt->execute();
  if ($stmt->get_result()->num_rows === 0) {
    error("Dirección no encontrada o no te pertenece", 404);
  }

  // Generar código de seguimiento único
  do {
    $codigoSeguimiento = 'ME-' . str_pad(mt_rand(1, 999999), 6, '0', STR_PAD_LEFT);
    $stmt = $conn->prepare('SELECT id FROM envios WHERE codigo_seguimiento = ?');
    $stmt->bind_param('s', $codigoSeguimiento);
    $stmt->execute();
  } while ($stmt->get_result()->num_rows > 0);

  // Insertar destinatario (reutiliza la dirección existente o crea una nueva referencia)
  $stmt = $conn->prepare(
    'INSERT INTO destinatarios (nombre, apellido, dni, telefono, email, direccion_id, creado_en)
     VALUES (?, ?, ?, ?, ?, ?, NOW())'
  );
  $stmt->bind_param('sssssi', $d['destinatario_nombre'], $d['destinatario_apellido'], $d['destinatario_dni'], $d['destinatario_telefono'], $d['destinatario_email'], $d['direccion_id']);
  $stmt->execute();
  $destinatarioId = $conn->insert_id;

  // Insertar el envío
  $fechaCreacion = date('Y-m-d H:i:s');
  $fechaEstimada = $d['fecha_estimada_entrega'];
  $stmt = $conn->prepare(
    'INSERT INTO envios (compra_id, direccion_id, repartidor_id, codigo_seguimiento, estado, fecha_ruta, fecha_entrega, dni_receptor, actualizado_en)
     VALUES (?, ?, NULL, ?, "Pendiente", NULL, NULL, ?, NOW())'
  );
  $stmt->bind_param('isss', $d['compra_id'], $d['direccion_id'], $codigoSeguimiento, $d['destinatario_dni']);
  $stmt->execute();
  $envioId = $conn->insert_id;

  // Insertar detalle de envíos (productos y cantidades)
  foreach ($d['productos'] as $item) {
    $productoId = intval($item['producto_id'] ?? 0);
    $cantidad = intval($item['cantidad'] ?? 1);
    if ($productoId <= 0 || $cantidad <= 0) continue;

    // Verificar que el producto exista
    $stmtChk = $conn->prepare('SELECT id FROM productos WHERE id = ?');
    $stmtChk->bind_param('i', $productoId);
    $stmtChk->execute();
    if ($stmtChk->get_result()->num_rows === 0) continue;

    $stmtDet = $conn->prepare('INSERT INTO detalle_envios (envio_id, producto_id, cantidad) VALUES (?, ?, ?)');
    $stmtDet->bind_param('iii', $envioId, $productoId, $cantidad);
    $stmtDet->execute();
  }

  // Insertar registro inicial en historial de seguimiento
  $stmtHist = $conn->prepare('INSERT INTO historial_seguimiento (envio_id, estado, descripcion, fecha) VALUES (?, "Pendiente", "Envío creado", NOW())');
  $stmtHist->bind_param('i', $envioId);
  $stmtHist->execute();

  responder(array(
    "mensaje" => "Envío creado correctamente",
    "id" => $envioId,
    "codigo_seguimiento" => $codigoSeguimiento,
    "estado" => "Pendiente",
    "destinatario_id" => $destinatarioId
  ), 201);
}
?>

