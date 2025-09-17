<?php
session_start();
include "config.php";
header("Content-Type: application/json");

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["error" => "Please login first"]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Get partner id
$sql = "SELECT partner_id FROM users WHERE id=?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result()->fetch_assoc();
$partner_id = $res['partner_id'] ?? null;

if (!$partner_id) {
    echo json_encode(["error" => "No partner linked", "has_access" => false]);
    exit;
}

// Check if current user has accepted request (they sent request, partner accepted)
$sql = "SELECT r.id, u.username as partner_name
        FROM diary_requests r
        JOIN users u ON r.receiver_id = u.id
        WHERE r.sender_id=? AND r.receiver_id=? AND r.status='accepted'";

$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $user_id, $partner_id);
$stmt->execute();
$result = $stmt->get_result();
$request_data = $result->fetch_assoc();

if (!$request_data) {
    echo json_encode(["has_access" => false]);
    exit;
}

// Set timezone and get today's date
date_default_timezone_set('Asia/Kolkata');
$today = date('Y-m-d');

// Get today's diary entries from partner
$sql = "SELECT 
            id, 
            entry_date AS date, 
            good, 
            good_reason, 
            bad, 
            bad_reason, 
            content 
        FROM diary_entries 
        WHERE user_id = ? AND DATE(entry_date) = ?
        ORDER BY entry_date DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("is", $partner_id, $today);
$stmt->execute();
$result = $stmt->get_result();

$entries = [];
while ($row = $result->fetch_assoc()) {
    $entries[] = $row;
}

echo json_encode([
    "has_access" => true,
    "partner_name" => $request_data['partner_name'],
    "entries" => $entries
]);
?>