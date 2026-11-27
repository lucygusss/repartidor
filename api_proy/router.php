<?php
// Calcula qué ruta se pidió.
$ruta = trim($_SERVER['PATH_INFO'] ?? '', '/');
$partes = $ruta === '' ? [] : explode('/', $ruta);
$recurso = $partes[0] ?? '';
$param = $partes[1] ?? null;

if (isset($_SERVER['REQUEST_METHOD'])) {
  if ($_SERVER['REQUEST_METHOD'] == "GET") {
    include("services/get.php");
  }

  if ($_SERVER['REQUEST_METHOD'] == "POST") {
    include("services/post.php");
  }

  if ($_SERVER['REQUEST_METHOD'] == "PUT") {
    include("services/put.php");
  }

  if ($_SERVER['REQUEST_METHOD'] == "DELETE") {
    include("services/delete.php");
  }
}

// Si ningún servicio respondió, la ruta no existe
error("Ruta no encontrada", 404);
?>