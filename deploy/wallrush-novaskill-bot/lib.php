<?php
declare(strict_types=1);

function ns_config(): array
{
    static $cfg;
    if ($cfg === null) {
        $path = __DIR__ . '/config.php';
        if (!is_file($path)) {
            throw new RuntimeException('config.php missing');
        }
        $cfg = require $path;
    }
    return $cfg;
}

function ns_data_dir(): string
{
    $dir = __DIR__ . '/data';
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    return $dir;
}

/** @return resource */
function ns_flock_exclusive()
{
    $fh = fopen(ns_data_dir() . '/dedupe.lock', 'c+');
    if ($fh === false) {
        throw new RuntimeException('Cannot open dedupe lock');
    }
    if (!flock($fh, LOCK_EX)) {
        fclose($fh);
        throw new RuntimeException('Cannot lock dedupe');
    }
    return $fh;
}

function ns_dedupe_load(): array
{
    $path = ns_data_dir() . '/dedupe.json';
    if (!is_file($path)) {
        return ['updates' => [], 'leads' => []];
    }
    $raw = file_get_contents($path);
    if ($raw === false || $raw === '') {
        return ['updates' => [], 'leads' => []];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        return ['updates' => [], 'leads' => []];
    }
    return [
        'updates' => is_array($data['updates'] ?? null) ? $data['updates'] : [],
        'leads' => is_array($data['leads'] ?? null) ? $data['leads'] : [],
    ];
}

function ns_dedupe_save(array $data): void
{
    $max = 8000;
    foreach (['updates', 'leads'] as $key) {
        $list = $data[$key] ?? [];
        if (count($list) > $max) {
            $list = array_slice($list, -$max);
        }
        $data[$key] = array_values(array_unique($list));
    }
    file_put_contents(
        ns_data_dir() . '/dedupe.json',
        json_encode($data, JSON_UNESCAPED_UNICODE),
        LOCK_EX
    );
}

function ns_update_already_handled(int $updateId): bool
{
    $lock = ns_flock_exclusive();
    try {
        $data = ns_dedupe_load();
        return in_array((string) $updateId, $data['updates'], true);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function ns_mark_update_handled(int $updateId): void
{
    if ($updateId <= 0) {
        return;
    }
    $lock = ns_flock_exclusive();
    try {
        $data = ns_dedupe_load();
        $id = (string) $updateId;
        if (!in_array($id, $data['updates'], true)) {
            $data['updates'][] = $id;
            ns_dedupe_save($data);
        }
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function ns_http_post(string $url, string $body, int $timeout = 25): string
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        if ($ch === false) {
            throw new RuntimeException('curl_init failed');
        }
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $body,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => $timeout,
        ]);
        $raw = curl_exec($ch);
        $err = curl_error($ch);
        curl_close($ch);
        if ($raw === false) {
            throw new RuntimeException('HTTP request failed: ' . $err);
        }
        return (string) $raw;
    }

    $ctx = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/json\r\n",
            'content' => $body,
            'timeout' => $timeout,
            'ignore_errors' => true,
        ],
    ]);
    $raw = file_get_contents($url, false, $ctx);
    if ($raw === false) {
        throw new RuntimeException('HTTP request failed (allow_url_fopen?)');
    }
    return (string) $raw;
}

/** @return array<string, mixed> */
function ns_http_json_post(string $url, array $payload): array
{
    $body = json_encode($payload, JSON_UNESCAPED_UNICODE);
    $raw = ns_http_post($url, $body);
    $parsed = json_decode($raw, true);
    if (!is_array($parsed)) {
        throw new RuntimeException('Invalid JSON response');
    }
    return $parsed;
}

function ns_lead_already_processed(int $userId, int $messageId): bool
{
    $key = $userId . ':' . $messageId;
    $lock = ns_flock_exclusive();
    try {
        $data = ns_dedupe_load();
        return in_array($key, $data['leads'], true);
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function ns_mark_lead_processed(int $userId, int $messageId): void
{
    $key = $userId . ':' . $messageId;
    $lock = ns_flock_exclusive();
    try {
        $data = ns_dedupe_load();
        if (!in_array($key, $data['leads'], true)) {
            $data['leads'][] = $key;
            ns_dedupe_save($data);
        }
    } finally {
        flock($lock, LOCK_UN);
        fclose($lock);
    }
}

function ns_extract_email(string $text): ?string
{
    if (!preg_match('/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/', trim($text), $m)) {
        return null;
    }
    return strtolower($m[0]);
}

function ns_telegram_api(string $method, array $payload): array
{
    $cfg = ns_config();
    $token = $cfg['telegram_bot_token'] ?? '';
    if ($token === '') {
        throw new RuntimeException('TELEGRAM_BOT_TOKEN missing');
    }
    $proxyUrl = trim((string) ($cfg['google_sheets_webhook_url'] ?? ''));
    $proxySecret = trim((string) ($cfg['telegram_proxy_secret'] ?? ''));

    if ($proxyUrl !== '' && $proxySecret !== '') {
        $parsed = ns_http_json_post($proxyUrl, [
            'novaskill_telegram' => true,
            'proxy_secret' => $proxySecret,
            'bot_token' => $token,
            'method' => $method,
            'payload' => $payload,
        ]);
    } else {
        $url = 'https://api.telegram.org/bot' . $token . '/' . $method;
        $parsed = ns_http_json_post($url, $payload);
    }

    if (($parsed['ok'] ?? false) !== true) {
        $desc = (string) ($parsed['description'] ?? 'unknown');
        throw new RuntimeException('Telegram API error: ' . $desc);
    }
    return $parsed;
}

function ns_reply(int $chatId, string $text): void
{
    ns_telegram_api('sendMessage', [
        'chat_id' => $chatId,
        'text' => $text,
    ]);
}

/**
 * @return array{saved: bool, already_saved: bool}
 */
function ns_append_email_lead(
    string $email,
    ?int $userId,
    ?string $username,
    ?string $fullName,
    string $message,
    ?int $messageId
): array {
    $cfg = ns_config();
    $url = trim((string) ($cfg['google_sheets_webhook_url'] ?? ''));
    if ($url === '') {
        throw new RuntimeException('GOOGLE_SHEETS_WEBHOOK_URL missing');
    }
    $norm = strtolower(trim($email));
    $leadKey = ($userId !== null && $messageId !== null) ? ($userId . ':' . $messageId) : null;
    $payload = [
        'email' => $norm,
        'user_id' => $userId,
        'username' => $username,
        'name' => $fullName,
        'message' => mb_substr($message, 0, 500),
        'source' => 'iloyoubotBot',
        'recorded_at' => gmdate('c'),
        'telegram_message_id' => $messageId,
        'lead_key' => $leadKey,
    ];
    $raw = ns_http_post($url, json_encode($payload, JSON_UNESCAPED_UNICODE));
    $parsed = json_decode($raw, true);
    if (!is_array($parsed)) {
        return ['saved' => true, 'already_saved' => false];
    }
    if (($parsed['ok'] ?? null) === false) {
        throw new RuntimeException((string) ($parsed['error'] ?? $raw));
    }
    if (!empty($parsed['already_saved']) || !empty($parsed['duplicate'])) {
        return ['saved' => false, 'already_saved' => true];
    }
    return ['saved' => true, 'already_saved' => false];
}

function ns_faq_answer(string $text, string $landingUrl): ?string
{
    $rules = [
        '/штат|люд|менедж/ui' => 'По данным ТЗ: ~48 полезных часов в сутки, ~7 ч на менеджера → ~7 на смене. Штат 5/2 — около 10 человек, с резервом и пиками эфиров — 12–14.',
        '/аутсорс|переход|сво/ui' => 'Рекомендация: гибрид — своё ядро на вечер (64% лидов 18:30–22:30) и дни эфиров, аутсорс на пики. Медиана первого касания сейчас 8 ч 40 мин.',
        '/воронк|конвер/ui' => 'Из 100 горячих 43 оплачивают за 14 дней, из 100 тёплых — 7. Быстрый ответ критичен для горячих.',
        '/отч[её]т|лендинг|ссылк/ui' => 'Интерактивный отчёт: ' . $landingUrl,
    ];
    foreach ($rules as $pattern => $answer) {
        if (preg_match($pattern, $text)) {
            return $answer;
        }
    }
    return null;
}

function ns_handle_update(array $update): void
{
    $updateId = (int) ($update['update_id'] ?? 0);
    if ($updateId > 0 && ns_update_already_handled($updateId)) {
        return;
    }

    $message = $update['message'] ?? null;
    if (!is_array($message)) {
        return;
    }

    $chatId = (int) ($message['chat']['id'] ?? 0);
    if ($chatId === 0) {
        return;
    }

    $cfg = ns_config();
    $landing = (string) ($cfg['landing_url'] ?? '');

    $text = (string) ($message['text'] ?? '');
    if ($text === '') {
        return;
    }

    $completed = false;
    try {
    if (str_starts_with($text, '/start')) {
        ns_reply(
            $chatId,
            "Привет! Я бот к отчёту NovaSkill (тестовое LENIVINS.AI).\n\n"
            . "Спроси про штат, воронку, аутсорс или напиши «отчёт» за ссылкой.\n"
            . "Оставить почту для связи — просто отправь сообщение с email.\n"
            . 'Лендинг: ' . $landing
        );
        $completed = true;
        return;
    }

    if (str_starts_with($text, '/')) {
        return;
    }

    $email = ns_extract_email($text);
    if ($email !== null) {
        $from = $message['from'] ?? [];
        $userId = isset($from['id']) ? (int) $from['id'] : null;
        $username = isset($from['username']) ? (string) $from['username'] : null;
        $name = trim(
            trim((string) ($from['first_name'] ?? '')) . ' '
            . trim((string) ($from['last_name'] ?? ''))
        );
        $fullName = $name !== '' ? $name : null;
        $msgId = (int) ($message['message_id'] ?? 0);

        if ($userId !== null && $msgId > 0 && ns_lead_already_processed($userId, $msgId)) {
            ns_reply($chatId, "Почта {$email} уже обработана (дубликат запроса).");
            $completed = true;
            return;
        }

        try {
            $result = ns_append_email_lead(
                $email,
                $userId,
                $username,
                $fullName,
                $text,
                $msgId > 0 ? $msgId : null
            );
            if ($userId !== null && $msgId > 0) {
                ns_mark_lead_processed($userId, $msgId);
            }
            if ($result['already_saved']) {
                ns_reply($chatId, "Почта {$email} уже есть в базе — повторно не сохраняли.");
            } else {
                ns_reply($chatId, "Спасибо! Почта {$email} сохранена — свяжемся при необходимости.");
            }
        } catch (Throwable $e) {
            error_log('novaskill bot sheet error: ' . $e->getMessage());
            ns_reply(
                $chatId,
                'Почту увидел, но запись в таблицу не удалась. Попробуйте ещё раз позже '
                . 'или напишите автору в Telegram.'
            );
        }
        $completed = true;
        return;
    }

    $faq = ns_faq_answer($text, $landing);
    if ($faq !== null) {
        ns_reply($chatId, $faq);
        $completed = true;
        return;
    }

    ns_reply(
        $chatId,
        'Не уверен в вопросе. Попробуй: «сколько штата», «воронка», «аутсорс», '
        . '«ссылка на отчёт» — или отправь email одним сообщением.'
    );
    $completed = true;
    } finally {
        if ($completed && $updateId > 0) {
            ns_mark_update_handled($updateId);
        }
    }
}