<?php
$servername = "localhost";
$username = "root";
$password = "";
$database = "mercadoenvios";

// Clave para firmar los tokens y tiene que ser la MISMA en todo el equipo.
$jwt_secret = "grupo6MeLi";
$jwt_horas = 2;

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$conn = new mysqli($servername, $username, $password, $database);
$conn->set_charset("utf8mb4");
?>