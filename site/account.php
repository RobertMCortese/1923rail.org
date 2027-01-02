<?php
// Accounts of 1923 Rail: sign-in with Google, and a private shelf for photos and reels. See README.md beside the source.
// Kept about a rider: a scrambled form of the number Google gives the account, the day the account was made, the photos and reels they save, and, if they want a public page, a made-up name and a line for it. No real name, no email address, no birth date, no password.
// Nothing is public until the rider shows it. A reported photo, reel or name is hidden at once and waits for the owner, who gets an email with a link to settle.html. The email's two addresses are the ones of correct.php, in its own folder outside the web folder.
// Google is asked for "openid" only. What it sends besides the number is not read and not kept.
// Everything a rider sends is untrusted: checked here for its form, kept as data, given back only to the same rider, and checked again by the ride before it is shown.
// The folder outside the web folder holds google.json {"client_id","client_secret"}, key (made by itself) and accounts.db (made by itself).
declare(strict_types=1);
const DAYS = 30, GO = 600, PHOTOS = 100, REELS = 50, REEL_SIZE = 60000, WORDS = 200, BODY = 400000, ACCOUNTS = 5000, NEW_A_DAY = 200, STARTS = 40, SAVES = 900, AGE = 13, ABOUT = 200, REPORTS = 10, REPORTS_DAY = 100;
const WHY = ['rude' => 'Rude or hateful', 'private' => 'Tells something private about a person', 'adult' => 'Sexual or violent', 'spam' => 'Advertising or spam', 'other' => 'Something else'];
ini_set('display_errors', '0');
ini_set('serialize_precision', '-1');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");

function site(): string { return rtrim(getenv('RAIL_SITE') ?: 'https://1923rail.org', '/'); }
function home_(): string { return getenv('RAIL_ACCOUNTS') ?: dirname(__DIR__, 2) . '/1923rail-accounts'; }
function out(int $code, array $b = []): never {
    http_response_code($code); header('Content-Type: application/json; charset=utf-8');
    echo json_encode($b ?: new stdClass, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE); exit;
}
function to(string $page): never { header('Location: ' . site() . '/' . $page, true, 303); exit; }
function google(): ?array {
    $g = json_decode((string)@file_get_contents(home_() . '/google.json'), true);
    return is_array($g) && is_string($g['client_id'] ?? null) && is_string($g['client_secret'] ?? null) && $g['client_id'] !== '' ? $g : null;
}
function key_(): string {
    static $k = null; if ($k) return $k; $f = home_() . '/key';
    if (!is_file($f)) { umask(0077); $h = @fopen($f, 'x'); if ($h) { fwrite($h, bin2hex(random_bytes(32))); fclose($h); } }
    $k = trim((string)@file_get_contents($f)); if (strlen($k) !== 64) throw new RuntimeException('no key');
    return $k;
}
function mac(string $what, string $v): string { return hash_hmac('sha256', $what . "\0" . $v, key_()); }
function db(): PDO {
    static $d = null; if ($d) return $d; umask(0077);
    $d = new PDO('sqlite:' . home_() . '/accounts.db', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5]);
    $d->exec('PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON');
    if ((int)$d->query('PRAGMA user_version')->fetchColumn() < 1) $d->exec('BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS riders(id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL UNIQUE, made TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, rider INTEGER NOT NULL REFERENCES riders(id) ON DELETE CASCADE, ends INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS items(rider INTEGER NOT NULL REFERENCES riders(id) ON DELETE CASCADE, kind TEXT NOT NULL, id TEXT NOT NULL, v INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(rider,kind,id));
        CREATE TABLE IF NOT EXISTS counts(k TEXT PRIMARY KEY, n INTEGER NOT NULL, ends INTEGER NOT NULL);
        CREATE INDEX IF NOT EXISTS sessions_rider ON sessions(rider);
        PRAGMA user_version=1; COMMIT');
    if ((int)$d->query('PRAGMA user_version')->fetchColumn() < 2) $d->exec('BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS pages(rider INTEGER PRIMARY KEY REFERENCES riders(id) ON DELETE CASCADE, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, fold TEXT UNIQUE, about TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, good TEXT NOT NULL DEFAULT \'\', closed INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE IF NOT EXISTS shown(pub TEXT PRIMARY KEY, rider INTEGER NOT NULL, kind TEXT NOT NULL, id TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, good TEXT NOT NULL DEFAULT \'\', UNIQUE(rider,kind,id), FOREIGN KEY(rider,kind,id) REFERENCES items(rider,kind,id) ON DELETE CASCADE);
        CREATE TABLE IF NOT EXISTS reports(what TEXT PRIMARY KEY, rider INTEGER NOT NULL REFERENCES riders(id) ON DELETE CASCADE, token TEXT NOT NULL UNIQUE, why TEXT NOT NULL, words TEXT NOT NULL, at INTEGER NOT NULL);
        PRAGMA user_version=2; COMMIT');
    return $d;
}
function ask(string $q, array $a = []): PDOStatement { $s = db()->prepare($q); $s->execute($a); return $s; }
// counts something for an hour or a day, and says whether there is still room
function room(string $k, int $max, int $len): bool {
    $n = time(); $e = (intdiv($n, $len) + 1) * $len; $k = mac('count', "$k|$e");
    if (random_int(0, 50) === 0) { ask('DELETE FROM counts WHERE ends<?', [$n]); ask('DELETE FROM sessions WHERE ends<?', [$n]); }
    ask('INSERT INTO counts(k,n,ends) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=n+1', [$k, $e]);
    return (int)ask('SELECT n FROM counts WHERE k=?', [$k])->fetchColumn() <= $max;
}
function cookie(string $n, string $v, int $ends): void { setcookie("__Host-$n", $v, ['expires' => $ends, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']); }
function got(string $n): string { $v = $_COOKIE["__Host-$n"] ?? ''; return is_string($v) ? $v : ''; }
function b64(string $b): string { return rtrim(strtr(base64_encode($b), '+/', '-_'), '='); }
// a note to ourselves in the rider's browser, which only this file can write
function note(string $what, int $len): void { $e = time() + $len; cookie("rail-$what", $e . '.' . mac("note-$what", (string)$e), $e); }
function noted(string $what): bool { return (bool)preg_match('/^(\d{1,12})\.([0-9a-f]{64})$/D', got("rail-$what"), $m) && hash_equals(mac("note-$what", $m[1]), $m[2]) && (int)$m[1] > time(); }
function rider(): ?int {
    $t = got('rail'); if (!preg_match('/^[\w-]{43}$/D', $t)) return null;
    $s = ask('SELECT rider,ends FROM sessions WHERE token=?', [hash('sha256', $t)])->fetch();
    if (!$s || $s['ends'] < time()) return null;
    if ($s['ends'] < time() + (DAYS - 1) * 86400) { $e = time() + DAYS * 86400; ask('UPDATE sessions SET ends=? WHERE token=?', [$e, hash('sha256', $t)]); cookie('rail', $t, $e); }
    return (int)$s['rider'];
}
function line(mixed $v, int $max): string { return is_string($v) && mb_check_encoding($v, 'UTF-8') ? mb_substr(trim(preg_replace('/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\s]+/u', ' ', $v) ?? ''), 0, $max) : ''; }
// a photo or a reel in the form it is kept in, or null
function item(mixed $o): ?array {
    if (!is_array($o) || !is_string($o['id'] ?? null) || !preg_match('/^[\w-]{1,40}$/D', $o['id'])) return null;
    $at = $o['at'] ?? 0; $at = is_int($at) && $at > 0 && $at < 1e14 ? $at : 0; $kind = $o['kind'] ?? '';
    if ($kind === 'photo') {
        if (!is_string($o['code'] ?? null) || strlen($o['code']) > 160 || !preg_match('/^R[3-9]_\d{1,4}_-?\d+(\.\d+)?_[dnpbf](_-?\d+(\.\d+)?){5,11}(_r)?$/D', $o['code'])) return null;
        $d = ['at' => $at, 'code' => $o['code'], 'words' => line($o['words'] ?? '', WORDS), 'place' => line($o['place'] ?? '', 80), 'when' => line($o['when'] ?? '', 60)];
    } elseif ($kind === 'reel') {
        // kept as the text of the scene, so that nothing in it changes its form on the way
        $s = $o['scene'] ?? null; if (!is_string($s) || strlen($s) > REEL_SIZE) return null;
        $j = json_decode($s, true, 24); if (!is_array($j) || !is_array($j['place'] ?? null) || !is_array($j['camera'] ?? null)) return null;
        $d = ['at' => $at, 'scene' => $s];
    } else return null;
    return [$kind, $o['id'], json_encode($d, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)];
}
// a code for a public address: 12 letters and digits by chance, so that pages cannot be counted or guessed
function code(): string { $a = 'abcdefghjkmnpqrstuvwxyz23456789'; $s = ''; for ($i = 0; $i < 12; $i++) $s .= $a[random_int(0, 30)]; return $s; }
// what a visitor may see of a photo or reel: words and facts, never the rider's own numbers
function face(string $kind, string $data): array {
    $d = json_decode($data, true); $o = ['kind' => $kind, 'made' => ($d['at'] ?? 0) > 0 ? gmdate('Y-m-d', intdiv((int)$d['at'], 1000)) : ''];
    if ($kind === 'photo') return $o + ['words' => $d['words'], 'place' => $d['place'], 'when' => $d['when']];
    $s = json_decode($d['scene'], true); $says = [];
    foreach (is_array($s['captions'] ?? null) ? array_slice($s['captions'], 0, 60) : [] as $w) if (is_array($w) && ($t = line($w['text'] ?? '', 200)) !== '') $says[] = $t;
    return $o + ['words' => line($s['title'] ?? '', 120), 'place' => line($s['place']['station'] ?? '', 80), 'when' => line($s['date'] ?? '', 20), 'length' => is_numeric($s['length'] ?? null) ? round((float)$s['length'], 1) : 0, 'says' => $says];
}
function page(int $r): ?array { return ask('SELECT * FROM pages WHERE rider=?', [$r])->fetch() ?: null; }
function fold(string $n): string { return preg_replace('/[^\p{L}\p{N}]+/u', '', mb_strtolower($n)) ?? ''; }
function mark(string $t): string { return substr(hash('sha256', $t), 0, 32); }
// tells the owner about a report. Everything a stranger typed goes into plain text only
function letter(string $token, string $why, string $words, array $about): bool {
    $d = getenv('RAIL_FORM') ?: dirname(__DIR__, 2) . '/1923rail-form'; $to = trim((string)@file_get_contents("$d/to")); $from = trim((string)@file_get_contents("$d/from"));
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !preg_match('/^[a-z]+@[a-z0-9.-]+$/D', $from)) return false;
    $t = "Someone reported something on a rider page of 1923rail.org. It is hidden now, and waits for you.\n\nKeep it or remove it here:\n" . site() . "/settle.html#$token\n\nThe rest of this email was typed by visitors.\n\nREASON\n" . WHY[$why] . ($words === '' ? '' : "\n$words") . "\n\nWHAT WAS REPORTED\n" . implode("\n", array_filter($about)) . "\n";
    $h = ['From' => "1923 Rail <$from>", 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=utf-8', 'Content-Transfer-Encoding' => 'base64'];
    return mail($to, '[1923 Rail report] ' . WHY[$why], chunk_split(base64_encode($t)), $h, "-f$from");
}
// the report a link in the email belongs to, with what it is about
function report_(string $token): ?array {
    $r = preg_match('/^[\w-]{32}$/D', $token) ? ask('SELECT * FROM reports WHERE token=?', [hash('sha256', $token)])->fetch() : null; if (!$r) return null;
    $p = page((int)$r['rider']); [$k, $c] = explode(':', $r['what'], 2); $o = ['why' => WHY[$r['why']] ?? '', 'said' => $r['words'], 'name' => $p['name'] ?? '', 'on' => gmdate('Y-m-d', (int)$r['at'])];
    if ($k === 'page') return [$r, $c, null, $o + ['kind' => 'page', 'about' => $p['about'] ?? '', 'mark' => mark(($p['name'] ?? '') . "\n" . ($p['about'] ?? ''))]];
    $i = ask('SELECT i.kind,i.data FROM shown s JOIN items i ON i.rider=s.rider AND i.kind=s.kind AND i.id=s.id WHERE s.pub=?', [$c])->fetch(); if (!$i) return null;
    return [$r, $c, $i, $o + face($i['kind'], $i['data']) + ['data' => json_decode($i['data'], true), 'mark' => mark($i['data'])]];
}
// the code from Google, swapped for the number of the account, straight from server to server
function number(string $code, array $go, array $g): ?string {
    $u = getenv('RAIL_GOOGLE') ?: 'https://oauth2.googleapis.com'; $c = curl_init("$u/token");
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 12, CURLOPT_FOLLOWLOCATION => false, CURLOPT_POSTFIELDS => http_build_query(['code' => $code, 'client_id' => $g['client_id'], 'client_secret' => $g['client_secret'], 'redirect_uri' => site() . '/account.php', 'grant_type' => 'authorization_code', 'code_verifier' => $go['v']])]);
    $r = curl_exec($c); if (!is_string($r) || curl_getinfo($c, CURLINFO_RESPONSE_CODE) !== 200) return null;
    $p = explode('.', (string)(json_decode($r, true)['id_token'] ?? '')); if (count($p) !== 3) return null;
    // it came straight from Google over a checked connection, so its signature needs no second check (Google's own guide); who it is for does
    $t = json_decode((string)base64_decode(strtr($p[1], '-_', '+/')), true);
    if (!is_array($t) || !in_array($t['iss'] ?? '', ['https://accounts.google.com', 'accounts.google.com'], true) || ($t['aud'] ?? null) !== $g['client_id'] || !is_int($t['exp'] ?? null) || $t['exp'] < time() || !is_string($t['nonce'] ?? null) || !hash_equals($go['n'], $t['nonce'])) return null;
    return is_string($t['sub'] ?? null) && preg_match('/^[\x21-\x7e]{1,255}$/D', $t['sub']) ? $t['sub'] : null;
}

function main(): never {
    $how = $_SERVER['REQUEST_METHOD'] ?? ''; $do = $_GET['do'] ?? ''; $g = google(); $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    if (!is_dir(home_()) || !$g) $how === 'GET' && $do !== 'me' ? to('account.html#closed') : out(503, ['ready' => false]);
    if ($how === 'GET' && $do === 'start') {
        if (!in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true)) to('account.html');
        if (!room("start|$ip", STARTS, 3600)) to('account.html#busy');
        $go = ['s' => b64(random_bytes(24)), 'n' => b64(random_bytes(24)), 'v' => b64(random_bytes(48))];
        cookie('rail-go', b64(json_encode($go)), time() + GO);
        header('Location: ' . (getenv('RAIL_GOOGLE') ? getenv('RAIL_GOOGLE') . '/auth' : 'https://accounts.google.com/o/oauth2/v2/auth') . '?' . http_build_query(['client_id' => $g['client_id'], 'response_type' => 'code', 'scope' => 'openid', 'redirect_uri' => site() . '/account.php', 'state' => $go['s'], 'nonce' => $go['n'], 'code_challenge' => b64(hash('sha256', $go['v'], true)), 'code_challenge_method' => 'S256', 'prompt' => 'select_account']), true, 303);
        exit;
    }
    if ($how === 'GET' && isset($_GET['state'])) { // back from Google
        $go = json_decode((string)base64_decode(strtr(got('rail-go'), '-_', '+/')), true); cookie('rail-go', '', 1);
        if (!is_array($go) || !is_string($go['s'] ?? null) || !is_string($go['n'] ?? null) || !is_string($go['v'] ?? null) || !is_string($_GET['state']) || !hash_equals($go['s'], $_GET['state'])) to('account.html#again');
        if (!is_string($_GET['code'] ?? null)) to('account.html#left');
        $sub = number($_GET['code'], $go, $g); if ($sub === null) to('account.html#again');
        $who = mac('google', $sub); $id = ask('SELECT id FROM riders WHERE who=?', [$who])->fetchColumn();
        if ($id === false) {
            // no account yet. The age question comes before anything is kept; until it is answered the number is dropped again
            if (noted('no')) to('account.html#no');
            if (!noted('age')) to('account.html#new');
            if ((int)ask('SELECT count(*) FROM riders')->fetchColumn() >= ACCOUNTS || !room('new', NEW_A_DAY, 86400)) to('account.html#full');
            ask('INSERT INTO riders(who,made) VALUES(?,?) ON CONFLICT(who) DO NOTHING', [$who, gmdate('Y-m-d')]);
            $id = ask('SELECT id FROM riders WHERE who=?', [$who])->fetchColumn();
        }
        cookie('rail-age', '', 1); if (got('rail')) ask('DELETE FROM sessions WHERE token=?', [hash('sha256', got('rail'))]);
        $t = b64(random_bytes(32)); $e = time() + DAYS * 86400; ask('INSERT INTO sessions(token,rider,ends) VALUES(?,?,?)', [hash('sha256', $t), $id, $e]); cookie('rail', $t, $e);
        to('account.html');
    }
    if ($how === 'GET' && $do === 'me') {
        $r = rider(); if (!$r) out(200, ['ready' => true, 'in' => false]);
        $n = ask('SELECT kind,count(*) FROM items WHERE rider=? GROUP BY kind', [$r])->fetchAll(PDO::FETCH_KEY_PAIR);
        out(200, ['ready' => true, 'in' => true, 'made' => ask('SELECT made FROM riders WHERE id=?', [$r])->fetchColumn(), 'photos' => (int)($n['photo'] ?? 0), 'reels' => (int)($n['reel'] ?? 0)]);
    }
    if ($how === 'GET' && $do === 'items') {
        $r = rider(); if (!$r) out(401); $o = [];
        $p = page($r);
        // show: 0 private, 1 on the page, 2 hidden until a report is settled, 3 removed by the owner
        foreach (ask('SELECT i.kind,i.id,i.v,i.data,s.hidden h FROM items i LEFT JOIN shown s ON s.rider=i.rider AND s.kind=i.kind AND s.id=i.id WHERE i.rider=? ORDER BY i.rowid DESC', [$r]) as $i) $o[] = ['kind' => $i['kind'], 'id' => $i['id'], 'v' => (int)$i['v'], 'show' => $i['h'] === null ? 0 : (int)$i['h'] + 1] + json_decode($i['data'], true);
        out(200, ['items' => $o, 'page' => $p ? ['code' => $p['code'], 'name' => $p['name'], 'about' => $p['about'], 'waiting' => (bool)$p['hidden'], 'closed' => (bool)$p['closed']] : null]);
    }
    if ($how === 'GET' && $do === 'page') { // a rider's public page
        $c = $_GET['r'] ?? ''; if (!is_string($c) || !preg_match('/^[a-z0-9]{12}$/D', $c)) out(404);
        $p = ask('SELECT * FROM pages WHERE code=? AND closed=0 AND fold IS NOT NULL', [$c])->fetch(); if (!$p) out(404); $I = [];
        foreach (ask('SELECT s.pub,i.kind,i.data FROM shown s JOIN items i ON i.rider=s.rider AND i.kind=s.kind AND i.id=s.id WHERE s.rider=? AND s.hidden=0 ORDER BY s.rowid DESC', [$p['rider']]) as $i) $I[] = ['p' => $i['pub']] + face($i['kind'], $i['data']);
        out(200, ['name' => $p['hidden'] ? '' : $p['name'], 'about' => $p['hidden'] ? '' : $p['about'], 'items' => $I]);
    }
    if ($how === 'GET' && $do === 'item') { // one photo or reel of a public page, for the ride
        $c = $_GET['p'] ?? ''; if (!is_string($c) || !preg_match('/^[a-z0-9]{12}$/D', $c)) out(404);
        $i = ask('SELECT i.kind,i.data FROM shown s JOIN items i ON i.rider=s.rider AND i.kind=s.kind AND i.id=s.id JOIN pages p ON p.rider=s.rider WHERE s.pub=? AND s.hidden=0 AND p.closed=0 AND p.fold IS NOT NULL', [$c])->fetch(); if (!$i) out(404);
        $d = json_decode($i['data'], true); if ($i['kind'] === 'photo') out(200, ['kind' => 'photo', 'code' => $d['code'], 'words' => $d['words']]);
        $s = json_decode($d['scene'], false, 24); unset($s->wishes); out(200, ['kind' => 'reel', 'scene' => json_encode($s, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)]); // wishes are notes to the ride's makers
    }
    if ($how !== 'POST') { header('Allow: GET, POST'); out(405); }
    // changes come only from our own pages: another site can neither send this header nor the cookie
    if (($_SERVER['HTTP_X_RAIL'] ?? '') !== '1' || !in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin'], true) || !in_array($_SERVER['HTTP_ORIGIN'] ?? site(), [site()], true)) out(403);
    $t = (string)file_get_contents('php://input', false, null, 0, BODY + 1); if (strlen($t) > BODY) out(413);
    $b = json_decode($t, true, 12); if (!is_array($b)) out(400);
    if ($do === 'age') {
        if (!room("age|$ip", STARTS, 3600)) out(429);
        $y = $b['year'] ?? null; $m = $b['month'] ?? null; $ny = (int)gmdate('Y'); $nm = (int)gmdate('n');
        if (!is_int($y) || !is_int($m) || $m < 1 || $m > 12 || $y < $ny - 120 || $y > $ny) out(400);
        if (noted('no')) out(200, ['ok' => false]);
        // the birthday may still be ahead in the month itself, so that month does not count yet
        $ok = ($ny - $y) * 12 + $nm - $m > AGE * 12; note($ok ? 'age' : 'no', $ok ? 900 : 86400); out(200, ['ok' => $ok]);
    }
    if ($do === 'report') { // anyone can report, without an account
        $w = $b['why'] ?? ''; $c = $b['p'] ?? ($b['r'] ?? ''); $it = isset($b['p']); if (!is_string($w) || !isset(WHY[$w]) || !is_string($c) || !preg_match('/^[a-z0-9]{12}$/D', $c)) out(400);
        if (!room("report|$ip", REPORTS, 3600)) out(429);
        $x = $it ? ask('SELECT s.*,i.data FROM shown s JOIN items i ON i.rider=s.rider AND i.kind=s.kind AND i.id=s.id WHERE s.pub=?', [$c])->fetch() : ask('SELECT * FROM pages WHERE code=? AND closed=0 AND fold IS NOT NULL', [$c])->fetch();
        if (!$x) out(404); if ($x['hidden']) out(200); // somebody was first: it waits already
        $now = mark($it ? $x['data'] : $x['name'] . "\n" . $x['about']); if ($x['good'] === $now) out(200, ['seen' => true]); // the owner looked at exactly this and kept it
        if (!room('report', REPORTS_DAY, 86400)) out(429);
        $t = b64(random_bytes(24)); $s = line($b['words'] ?? '', 300); $d = db(); $d->exec('BEGIN IMMEDIATE');
        ask($it ? 'UPDATE shown SET hidden=1 WHERE pub=?' : 'UPDATE pages SET hidden=1 WHERE code=?', [$c]);
        ask('INSERT INTO reports(what,rider,token,why,words,at) VALUES(?,?,?,?,?,?) ON CONFLICT(what) DO UPDATE SET token=excluded.token,why=excluded.why,words=excluded.words,at=excluded.at', [($it ? 'item:' : 'page:') . $c, $x['rider'], hash('sha256', $t), $w, $s, time()]); $d->exec('COMMIT');
        $f = $it ? face($x['kind'], $x['data']) : null; $p = page((int)$x['rider']);
        if (!letter($t, $w, $s, $f ? [$f['kind'] === 'photo' ? 'A photo' : 'A reel', $f['words'], ...($f['says'] ?? []), $f['place'] . ', ' . $f['when'], 'On the page of ' . ($p['name'] ?? '')] : ['The name and the line of a page', $x['name'], $x['about']])) error_log('account.php: a report could not be emailed');
        out(200);
    }
    if ($do === 'case' || $do === 'settle') { // the owner, with the secret from the email. Opening the link changes nothing; only the buttons do
        if (!room("case|$ip", 120, 3600)) out(429); $R = is_string($b['token'] ?? null) ? report_($b['token']) : null; if (!$R) out(404); [$r, $c, $i, $o] = $R;
        if ($do === 'case') out(200, $o); $a = $b['act'] ?? ''; if (!in_array($a, ['keep', 'remove', 'close'], true)) out(400);
        if (!hash_equals($o['mark'], is_string($b['mark'] ?? null) ? $b['mark'] : '')) out(409); // the rider changed it after the owner looked
        $d = db(); $d->exec('BEGIN IMMEDIATE');
        if ($i) ask('UPDATE shown SET hidden=?,good=? WHERE pub=?', [$a === 'keep' ? 0 : 2, $a === 'keep' ? $o['mark'] : '', $c]);
        elseif ($a === 'keep') ask("UPDATE pages SET hidden=0,good=? WHERE code=?", [$o['mark'], $c]);
        else ask("UPDATE pages SET hidden=0,good='',name='',fold=NULL,about='' WHERE code=?", [$c]);
        if ($a === 'close') { ask('UPDATE pages SET closed=1 WHERE rider=?', [$r['rider']]); ask('DELETE FROM reports WHERE rider=?', [$r['rider']]); }
        ask('DELETE FROM reports WHERE what=?', [$r['what']]); $d->exec('COMMIT'); out(200);
    }
    $r = rider(); if (!$r) out(401);
    if ($do === 'out') { ask(empty($b['all']) ? 'DELETE FROM sessions WHERE token=?' : 'DELETE FROM sessions WHERE rider=(SELECT rider FROM sessions WHERE token=?)', [hash('sha256', got('rail'))]); cookie('rail', '', 1); out(200); }
    if ($do === 'delete') { if (($b['sure'] ?? null) !== true) out(400); ask('DELETE FROM riders WHERE id=?', [$r]); cookie('rail', '', 1); out(200); }
    if (!room("save|$r", SAVES, 3600)) out(429);
    if ($do === 'drop') {
        if (!is_string($b['id'] ?? null) || !in_array($b['kind'] ?? null, ['photo', 'reel'], true)) out(400);
        ask('DELETE FROM items WHERE rider=? AND kind=? AND id=?', [$r, $b['kind'], $b['id']]); ask("DELETE FROM reports WHERE rider=? AND what LIKE 'item:%' AND substr(what,6) NOT IN (SELECT pub FROM shown)", [$r]); out(200);
    }
    if ($do === 'page') { // the made-up name and the line for the public page
        $n = line($b['name'] ?? '', 60); $a = line($b['about'] ?? '', ABOUT); $f = fold($n); $p = page($r); if ($p && $p['closed']) out(403);
        if (mb_strlen($n) < 2 || mb_strlen($n) > 30 || !preg_match('/^[\p{L}\p{M}\p{N} .\x27\x{2019}_-]+$/uD', $n) || !preg_match('/\p{L}/u', $n) || $f === '') out(400, ['bad' => 'name']);
        if (preg_match('/1923rail|admin|moderator|official/', $f) || ask('SELECT 1 FROM pages WHERE fold=? AND rider<>?', [$f, $r])->fetchColumn()) out(409, ['bad' => 'taken']);
        if ($p && $p['hidden']) out(409, ['bad' => 'waiting']); // not while a report on the old words waits
        if ($p) ask('UPDATE pages SET name=?,fold=?,about=? WHERE rider=?', [$n, $f, $a, $r]); else ask('INSERT INTO pages(rider,code,name,fold,about) VALUES(?,?,?,?,?)', [$r, code(), $n, $f, $a]);
        out(200, ['code' => page($r)['code']]);
    }
    if ($do === 'pagedown') { // the page goes, the album stays. A page the owner closed stays closed
        $p = page($r); if (!$p) out(200); if ($p['closed']) out(403); ask('DELETE FROM shown WHERE rider=? AND hidden=0', [$r]);
        // what a report hid or the owner removed stays known, so that taking the page down and up again does not bring it back
        ask("UPDATE pages SET name='',fold=NULL,about='',hidden=0 WHERE rider=?", [$r]); ask('DELETE FROM reports WHERE what=?', ['page:' . $p['code']]); out(200);
    }
    if ($do === 'show') {
        $k = $b['kind'] ?? null; $id = $b['id'] ?? null; if (!is_string($id) || !in_array($k, ['photo', 'reel'], true) || !is_bool($b['on'] ?? null)) out(400); $p = page($r); if ($p && $p['closed']) out(403);
        if (!$b['on']) { ask('DELETE FROM shown WHERE rider=? AND kind=? AND id=? AND hidden=0', [$r, $k, $id]); out(200); }
        if (!$p || $p['fold'] === null) out(409, ['bad' => 'page']); $i = ask('SELECT data FROM items WHERE rider=? AND kind=? AND id=?', [$r, $k, $id])->fetchColumn(); if (!is_string($i)) out(404);
        if ($k === 'reel' && strlen(gzdeflate((string)json_decode($i, true)['scene'])) * 4 / 3 > 11500) out(409, ['bad' => 'long']); // the ride opens it the way it opens a shared link, which has a limit
        ask('INSERT INTO shown(pub,rider,kind,id) VALUES(?,?,?,?) ON CONFLICT(rider,kind,id) DO NOTHING', [code(), $r, $k, $id]); out(200, ['hidden' => (int)ask('SELECT hidden FROM shown WHERE rider=? AND kind=? AND id=?', [$r, $k, $id])->fetchColumn()]);
    }
    if ($do === 'save') {
        $A = $b['items'] ?? null; if (!is_array($A) || !array_is_list($A) || !$A || count($A) > 100) out(400);
        $I = []; foreach ($A as $o) $I[] = item($o) ?? out(400); $d = db(); $d->exec('BEGIN IMMEDIATE'); $v = [];
        try {
            foreach ($I as [$k, $id, $j]) {
                ask('INSERT INTO items(rider,kind,id,v,data) VALUES(?,?,?,1,?) ON CONFLICT(rider,kind,id) DO UPDATE SET v=v+1,data=excluded.data', [$r, $k, $id, $j]);
                $v[] = ['kind' => $k, 'id' => $id, 'v' => (int)ask('SELECT v FROM items WHERE rider=? AND kind=? AND id=?', [$r, $k, $id])->fetchColumn()];
            }
            foreach (['photo' => PHOTOS, 'reel' => REELS] as $k => $max) if ((int)ask('SELECT count(*) FROM items WHERE rider=? AND kind=?', [$r, $k])->fetchColumn() > $max) { $d->exec('ROLLBACK'); out(409, ['full' => $k, 'max' => $max]); }
            $d->exec('COMMIT');
        } catch (Throwable $e) { if ($d->inTransaction()) $d->exec('ROLLBACK'); throw $e; }
        out(200, ['saved' => $v]);
    }
    out(404);
}
try { main(); } catch (Throwable $e) { error_log('account.php: ' . $e->getMessage()); out(503); }
