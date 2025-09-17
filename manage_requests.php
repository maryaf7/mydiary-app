<?php
session_start();
include "config.php";
header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["error" => "Not logged in"]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Get incoming requests (where current user is receiver)
$sql = "SELECT r.id, r.sender_id AS from_id, u.username AS `from`, r.status, r.created_at
        FROM diary_requests r
        JOIN users u ON r.sender_id = u.id
        WHERE r.receiver_id=? AND r.status='pending'";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$incoming = [];
while ($row = $result->fetch_assoc()) {
    $incoming[] = $row;
}

// Check for accepted requests where current user is sender (they should get access)
$sql = "SELECT r.id, r.receiver_id, u.username AS receiver_name
        FROM diary_requests r
        JOIN users u ON r.receiver_id = u.id
        WHERE r.sender_id=? AND r.status='accepted'
        ORDER BY r.created_at DESC
        LIMIT 1";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$accepted_request = $result->fetch_assoc();

error_log("DEBUG manage_requests - User ID: $user_id");
error_log("DEBUG manage_requests - Incoming requests: " . count($incoming));
error_log("DEBUG manage_requests - Accepted request: " . ($accepted_request ? "YES" : "NO"));

$response = [
    "incoming" => $incoming
];

if ($accepted_request) {
    $response["accepted_request"] = $accepted_request;
}

echo json_encode($response, JSON_PRETTY_PRINT);
?>