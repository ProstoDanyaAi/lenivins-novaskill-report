<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

header('X-Content-Type-Options: nosniff');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    header('Content-Type: application/json; charset=utf-8');
    try {
        $cfg = ns_config();
        echo json_encode([
            'ok' => true,
            'service' => 'novaskill-telegram-bot',
            'landing' => $cfg['landing_url'] ?? null,
        ], JSON_UNESCAPED_UNICODE);
    } catch (Throwable $e) {
        http_response_code(500);
        echo json_encode(['ok' => false, 'error' => 'config'], JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    exit;
}

try {
    $cfg = ns_config();
} catch (Throwable $e) {
    http_response_code(500);
    exit;
}

$secret = trim((string) ($cfg['webhook_secret'] ?? ''));
if ($secret !== '') {
    $hdr = $_SERVER['HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN'] ?? '';
    if (!hash_equals($secret, $hdr)) {
        http_response_code(403);
        exit;
    }
}

$raw = file_get_contents('php://input') ?: '';
$update = json_decode($raw, true);
if (!is_array($update)) {
    http_response_code(400);
    exit;
}

try {
    ns_handle_update($update);
} catch (Throwable $e) {
    error_log('novaskill bot: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['ok' => false], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(200);
header('Content-Type: application/json');
echo '{"ok":true}';