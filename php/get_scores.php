<?php
error_reporting(0);
ini_set('display_errors', 0);

header('Content-Type: application/json');

$scoresDir = __DIR__ . '/../scores';
$scoreFile = $scoresDir . '/scores.txt';

$scores = [];

try {
    if (file_exists($scoreFile) && is_readable($scoreFile)) {
        $lines = file($scoreFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        
        if ($lines !== false) {
            foreach ($lines as $line) {
                $parts = explode('|', trim($line));
                
                if (count($parts) >= 6) {
                    $boardSizeParts = explode('x', $parts[5]);
                    $scores[] = [
                        'date' => $parts[0],
                        'name' => $parts[1],
                        'moves' => intval($parts[2]),
                        'time' => intval($parts[3]),
                        'timeString' => isset($parts[4]) ? $parts[4] : '0:00',
                        'boardSize' => $parts[5],
                        'rows' => isset($boardSizeParts[0]) ? $boardSizeParts[0] : '4',
                        'cols' => isset($boardSizeParts[1]) ? $boardSizeParts[1] : '4'
                    ];
                }
            }
        }
        
        usort($scores, function($a, $b) {
            if ($a['moves'] == $b['moves']) {
                return $a['time'] - $b['time'];
            }
            return $a['moves'] - $b['moves'];
        });
        
        $scores = array_slice($scores, 0, 50);
    }
} catch (Exception $e) {
    $scores = [];
}

echo json_encode($scores);
?>
