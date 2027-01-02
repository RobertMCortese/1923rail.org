<?php
// Counts rides on 1923rail.org and shows them to the owner (admin.html). See README.md beside the source.
// Kept about a ride: when it began, how long it lasted, phone, tablet, computer or headset, which lines were ridden, whether it was the day's first from its internet address, and whether it was one of our own.
// No internet address is kept. To count riders it is scrambled with a secret that is made new every day; secret and scrambled form are deleted when the next day's first ride comes in.
// The list is given only to the owner: the rider of accounts.db (see account.php, read only here) whose number is in the file "owner" in the accounts folder.
// What browsers send is untrusted: checked here, kept as data, and shown by admin.page.js as plain text only.
declare(strict_types=1);
const A_DAY = 5000, PER_RIDER = 60, LINES = 40, LATEST = 200, ZONE = 'America/Los_Angeles', KINDS = ['computer', 'phone', 'tablet', 'headset'];
ini_set('display_errors', '0');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");

function site(): string { return rtrim(getenv('RAIL_SITE') ?: 'https://1923rail.org', '/'); }
function folder(string $env, string $name): string { return getenv($env) ?: dirname(__DIR__, 2) . "/$name"; }
function out(int $code, ?array $b = null): never {
    http_response_code($code);
    if ($b !== null) { header('Content-Type: application/json; charset=utf-8'); echo json_encode($b, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); }
    exit;
}
function open_(string $f, int $how): PDO { return new PDO('sqlite:' . $f, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5, PDO::SQLITE_ATTR_OPEN_FLAGS => $how]); }
function db(): PDO {
    static $d = null; if ($d) return $d; umask(0077);
    $d = open_(folder('RAIL_RIDES', '1923rail-rides') . '/rides.db', PDO::SQLITE_OPEN_READWRITE | PDO::SQLITE_OPEN_CREATE);
    $d->exec('PRAGMA secure_delete=ON');
    if ((int)$d->query('PRAGMA user_version')->fetchColumn() < 1) $d->exec('BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS rides(id TEXT PRIMARY KEY, at INTEGER NOT NULL, day TEXT NOT NULL, secs INTEGER NOT NULL, last INTEGER NOT NULL, kind TEXT NOT NULL, lines TEXT NOT NULL, own INTEGER NOT NULL, first INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS rides_day ON rides(day);
        CREATE TABLE IF NOT EXISTS today(day TEXT PRIMARY KEY, salt TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS who(h TEXT PRIMARY KEY, n INTEGER NOT NULL);
        PRAGMA user_version=1; COMMIT');
    return $d;
}
function ask(string $q, array $a = []): PDOStatement { $s = db()->prepare($q); $s->execute($a); return $s; }
function day(int $t): string { return (new DateTimeImmutable("@$t"))->setTimezone(new DateTimeZone(ZONE))->format('Y-m-d'); }
function owner(): bool {
    $t = $_COOKIE['__Host-rail'] ?? ''; $h = folder('RAIL_ACCOUNTS', '1923rail-accounts');
    $o = trim((string)@file_get_contents("$h/owner")); if (!is_string($t) || !preg_match('/^[\w-]{43}$/D', $t) || !preg_match('/^[1-9]\d*$/D', $o) || !is_file("$h/accounts.db")) return false;
    $s = open_("$h/accounts.db", PDO::SQLITE_OPEN_READONLY)->prepare('SELECT rider FROM sessions WHERE token=? AND ends>=?'); $s->execute([hash('sha256', $t), time()]);
    return (string)$s->fetchColumn() === $o;
}
// one ride, sent when it begins, now and then while it lasts, and when the page is left
function ride(array $b): never {
    $id = $b['id'] ?? null; $n = $b['secs'] ?? null; $kind = $b['kind'] ?? null; $L = $b['lines'] ?? null;
    if (!is_string($id) || !preg_match('/^[0-9a-f]{32}$/D', $id) || !is_int($n) || $n < 0 || !in_array($kind, KINDS, true) || !is_array($L) || !array_is_list($L) || count($L) > LINES) out(400);
    foreach ($L as $l) if (!is_string($l) || !mb_check_encoding($l, 'UTF-8') || $l === '' || mb_strlen($l) > 80 || preg_match('/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u', $l)) out(400);
    $L = json_encode(array_values(array_unique($L)), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    $t = time(); $d = db(); $d->exec('BEGIN IMMEDIATE'); $code = 204;
    $old = ask('SELECT at,secs FROM rides WHERE id=?', [$id])->fetch();
    if ($old) { // a ride can't have lasted longer than the time since it began. What arrives late or out of order takes nothing back
        $n = min($n, $t - $old['at'] + 10);
        if ($n >= $old['secs']) ask('UPDATE rides SET secs=?,last=?,kind=?,lines=? WHERE id=?', [$n, $t, $kind, $L, $id]);
    } else {
        $day = day($t); $own = ($b['own'] ?? null) === true ? 1 : 0; $first = 0;
        if ((int)ask('SELECT count(*) FROM rides WHERE day=?', [$day])->fetchColumn() >= A_DAY) $code = 429;
        else {
            $salt = ask('SELECT salt FROM today WHERE day=?', [$day])->fetchColumn();
            if ($salt === false) { $salt = bin2hex(random_bytes(32)); $d->exec('DELETE FROM today; DELETE FROM who'); ask('INSERT INTO today(day,salt) VALUES(?,?)', [$day, $salt]); }
            if (!$own) {
                $h = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $salt);
                ask('INSERT INTO who(h,n) VALUES(?,1) ON CONFLICT(h) DO UPDATE SET n=n+1', [$h]);
                $c = (int)ask('SELECT n FROM who WHERE h=?', [$h])->fetchColumn(); $first = $c === 1 ? 1 : 0; if ($c > PER_RIDER) $code = 429;
            }
            if ($code === 204) ask('INSERT INTO rides(id,at,day,secs,last,kind,lines,own,first) VALUES(?,?,?,?,?,?,?,?,?)', [$id, $t, $day, min($n, 30), $t, $kind, $L, $own, $first]);
        }
    }
    $d->exec('COMMIT'); out($code);
}
function sums(string $from): array {
    $S = ['rides' => 0, 'riders' => 0, 'five' => 0, 'fifteen' => 0, 'middle' => 0, 'kinds' => array_fill_keys(KINDS, 0), 'lines' => []]; $T = [];
    foreach (ask('SELECT secs,kind,lines,first FROM rides WHERE own=0 AND day>=?', [$from]) as $r) {
        $S['rides']++; $S['riders'] += $r['first']; $S['five'] += (int)($r['secs'] >= 300); $S['fifteen'] += (int)($r['secs'] >= 900); $S['kinds'][$r['kind']]++; $T[] = (int)$r['secs'];
        foreach (json_decode($r['lines'], true) as $l) $S['lines'][$l] = ($S['lines'][$l] ?? 0) + 1;
    }
    sort($T); $c = count($T); if ($c) $S['middle'] = intdiv($T[intdiv($c - 1, 2)] + $T[intdiv($c, 2)], 2);
    arsort($S['lines']); $L = []; foreach (array_slice($S['lines'], 0, 12, true) as $k => $v) $L[] = [(string)$k, $v]; $S['lines'] = $L;
    return $S;
}
function main(): never {
    $how = $_SERVER['REQUEST_METHOD'] ?? '';
    if (!is_dir(folder('RAIL_RIDES', '1923rail-rides'))) out(503);
    if ($how === 'GET') {
        if (!owner()) out(403);
        $now = time(); $ago = fn(int $n): string => (new DateTimeImmutable(day($now)))->modify("-$n days")->format('Y-m-d'); $D = [];
        foreach (ask('SELECT day,count(*) rides,sum(first) riders FROM rides WHERE own=0 AND day>=? GROUP BY day', [$ago(29)]) as $r) $D[$r['day']] = $r;
        $days = []; for ($i = 29; $i >= 0; $i--) { $k = $ago($i); $days[] = [$k, (int)($D[$k]['rides'] ?? 0), (int)($D[$k]['riders'] ?? 0)]; }
        $L = []; foreach (ask('SELECT at,secs,kind,lines,own FROM rides ORDER BY at DESC LIMIT ' . LATEST) as $r) $L[] = ['at' => (int)$r['at'], 'secs' => (int)$r['secs'], 'kind' => $r['kind'], 'lines' => json_decode($r['lines'], true), 'own' => (bool)$r['own']];
        out(200, ['since' => ask('SELECT min(day) FROM rides')->fetchColumn() ?: null, 'riding' => (int)ask('SELECT count(*) FROM rides WHERE own=0 AND last>?', [$now - 330])->fetchColumn(),
            'sums' => ['today' => sums($ago(0)), 'week' => sums($ago(6)), 'month' => sums($ago(29)), 'all' => sums('')], 'days' => $days, 'latest' => $L]);
    }
    if ($how !== 'POST') { header('Allow: GET, POST'); out(405); }
    // rides come only from our own page: another site can't send this header
    if (($_SERVER['HTTP_X_RAIL'] ?? '') !== '1' || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin' || ($_SERVER['HTTP_ORIGIN'] ?? site()) !== site()) out(403);
    if (preg_match('/bot|crawl|spider|slurp|headless|preview|lighthouse/i', $_SERVER['HTTP_USER_AGENT'] ?? 'bot')) out(204);
    $t = (string)file_get_contents('php://input', false, null, 0, 8001); if (strlen($t) > 8000) out(413);
    $b = json_decode($t, true, 4); if (!is_array($b)) out(400);
    ride($b);
}
try { main(); } catch (Throwable $e) { error_log('rides.php: ' . $e->getMessage()); out(503); }
