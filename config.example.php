<?php
$host = "localhost";
$user = "your_username";      // your DB username
$pass = "your_password";          // your DB password
$db   = "diary_app";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
  die("Connection failed: " . $conn->connect_error);
}
?>
