<?php
declare(strict_types=1);

/**
 * Standalone SmartLink redirector for solroth.com/go/<slug>
 * PHP 8.1+ compatible, zero external dependencies, strict allowlist (no open redirects).
 * Atomic LOCK_EX click logging inside .htaccess-denied ./private/clicks.json.
 */

$LINKS = [
    'ghost'         => 'https://sndo.ffm.to/k4z4zmk',
    'presave'       => 'https://sndo.ffm.to/k4z4zmk',
    'ghost-preview' => 'https://soundcloud.com/solroth01/ghost-in-the-gears-30s-live-dj',
    'cold-zeros'    => 'https://soundcloud.com/solroth01/cold-zeros-32s-preview',
    'merch'         => 'https://app.amazecommerce.com/shop/solroth',
    'twitch'        => 'https://www.twitch.tv/djsolroth',
    'youtube'       => 'https://www.youtube.com/@SolRoth',
    'spotify'       => 'https://open.spotify.com/artist/2hFn4Llkv4AkG2qF90Rgvt',
];

$rawSlug = isset($_GET['slug']) && is_string($_GET['slug']) ? $_GET['slug'] : '';
$slug = strtolower(trim($rawSlug, "/ \t\n\r\0\x0B"));
$slug = preg_replace('/[^a-z0-9-]/', '', $slug) ?? '';

if ($slug === '' || !array_key_exists($slug, $LINKS)) {
    $target = 'https://solroth.com/';
} else {
    $target = $LINKS[$slug];
    recordClick($slug);
}

header('Cache-Control: no-store, max-age=0');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');
header('Location: ' . $target, true, 302);
exit;

function recordClick(string $slug): void
{
    $privateDir = __DIR__ . '/private';
    $storePath = $privateDir . '/clicks.json';

    try {
        if (!is_dir($privateDir) && !@mkdir($privateDir, 0750, true) && !is_dir($privateDir)) {
            return;
        }
        $fp = @fopen($storePath, 'c+');
        if ($fp === false) {
            return;
        }
        if (flock($fp, LOCK_EX)) {
            $raw = stream_get_contents($fp);
            $data = is_string($raw) && $raw !== '' ? json_decode($raw, true) : [];
            if (!is_array($data)) {
                $data = [];
            }
            $entry = isset($data[$slug]) && is_array($data[$slug]) ? $data[$slug] : ['count' => 0];
            $count = isset($entry['count']) && is_int($entry['count']) ? $entry['count'] : (int) ($entry['count'] ?? 0);
            $data[$slug] = [
                'count'    => $count + 1,
                'last_utc' => gmdate('Y-m-d\TH:i:s\Z'),
            ];
            $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
            if ($encoded !== false) {
                ftruncate($fp, 0);
                rewind($fp);
                fwrite($fp, $encoded . "\n");
                fflush($fp);
            }
            flock($fp, LOCK_UN);
        }
        fclose($fp);
    } catch (\Throwable) {
        // Redirect must never fail if analytics logging is unavailable.
    }
}
