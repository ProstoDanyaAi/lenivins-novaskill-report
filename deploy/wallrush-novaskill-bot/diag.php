<?php
declare(strict_types=1);

/** One-off server diagnostics — delete after fix. No secret required on GET. */
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/lib.php';

try {
    $cfg = ns_config();
    $raw = ns_telegram_api('getMe', []);
    echo json_encode(
        [
            'ok' => true,
            'allow_url_fopen' => ini_get('allow_url_fopen'),
            'curl' => function_exists('curl_init'),
            'data_writable' => is_writable(ns_data_dir()),
            'proxy_configured' => trim((string) ($cfg['telegram_proxy_secret'] ?? '')) !== '',
            'telegram_getMe' => $raw,
        ],
        JSON_UNESCAPED_UNICODE
    );
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
}