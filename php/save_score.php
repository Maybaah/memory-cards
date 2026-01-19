<?php
header('Content-Type: application/json');

$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$moves = isset($_POST['moves']) ? intval($_POST['moves']) : 0;
$time = isset($_POST['time']) ? intval($_POST['time']) : 0;
$timeString = isset($_POST['timeString']) ? trim($_POST['timeString']) : '0:00';
$rows = isset($_POST['rows']) ? intval($_POST['rows']) : 4;
$cols = isset($_POST['cols']) ? intval($_POST['cols']) : 4;

if (empty($name)) {
    echo json_encode(['success' => false, 'message' => 'Name is required']);
    exit;
}

if ($moves <= 0 || $time < 0) {
    echo json_encode(['success' => false, 'message' => 'Invalid game data']);
    exit;
}

$name = preg_replace('/[^a-zA-Z0-9\s]/', '', $name);
$name = substr($name, 0, 50);

$scoresDir = __DIR__ . '/../scores';
if (!file_exists($scoresDir)) {
    mkdir($scoresDir, 0755, true);
}

$scoreFile = $scoresDir . '/scores.txt';

$date = date('Y-m-d H:i:s');
$entry = sprintf(
    "%s|%s|%d|%d|%s|%dx%d\n",
    $date,
    $name,
    $moves,
    $time,
    $timeString,
    $rows,
    $cols
);

$result = file_put_contents($scoreFile, $entry, FILE_APPEND | LOCK_EX);

if ($result !== false) {
    echo json_encode([
        'success' => true,
        'message' => 'Score saved successfully'
    ]);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Failed to save score'
    ]);
}
?>
