<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
$cfgPath = __DIR__ . '/config.php';
$load = null;
$loadErr = null;
try {
    $load = require $cfgPath;
} catch (Throwable $e) {
    $loadErr = $e->getMessage();
}
$libOk = false;
$cfgFn = false;
try {
    require_once __DIR__ . '/lib.php';
    $libOk = true;
    $cfgFn = function_exists('ns_config');
    if ($cfgFn) {
        $c = ns_config();
        $libOk = is_array($c) && ($c['telegram_bot_token'] ?? '') !== '';
    }
} catch (Throwable $e) {
    $loadErr = ($loadErr ? $loadErr . '; ' : '') . $e->getMessage();
}

echo json_encode([
    'dir' => __DIR__,
    'config_exists' => is_file($cfgPath),
    'config_size' => is_file($cfgPath) ? filesize($cfgPath) : 0,
    'lib_exists' => is_file(__DIR__ . '/lib.php'),
    'config_is_array' => is_array($load),
    'config_keys' => is_array($load) ? array_keys($load) : null,
    'config_load_error' => $loadErr,
    'lib_loaded' => $libOk,
    'ns_config_fn' => $cfgFn,
    'lib_size' => is_file(__DIR__ . '/lib.php') ? filesize(__DIR__ . '/lib.php') : 0,
], JSON_UNESCAPED_UNICODE);