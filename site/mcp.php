<?php
// The door for AIs: a small MCP server (Model Context Protocol, https://modelcontextprotocol.io) for director mode.
// An AI reads how scenes are written, sends scenes, and gets a link that opens them in the ride. No sign-in, no sessions, no database.
// A scene is untrusted data: it is checked here for its form, kept as plain JSON outside the web folder, and checked again in full by scene.js before the ride plays it.
// Nothing in it is ever run. Kept: the scenes, for DAYS days, and, if WISHES is on, the actions the ride cannot play yet. No addresses and no names of senders.
declare(strict_types=1);
const SITE = 'https://1923rail.org', DAYS = 90;
// true keeps a list of the actions people asked for that the ride cannot play yet (text, station, day; nothing about the person). false keeps none
const WISHES = true;
const BODY = 400000, SCENES = 20, SCENE_SIZE = 60000, PER_DAY = 3000;
const MODERN = ['2026-07-28'], LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26'];
const HELLO = 'Lets you direct short film scenes in 1923 Rail, a 3D ride on the railroads around San Francisco Bay as they were in 1923. Call how_to_direct once before you write a scene, then play_scenes with one or more scenes. Give the person the link it returns: it opens the scenes in the ride. To change scenes sent before, use get_scenes, then send them again.';
ini_set('display_errors', '0');
ini_set('serialize_precision', '-1'); // 2.4 stays 2.4
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function out(int $code, $body = null): never {
    http_response_code($code);
    if ($body !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }
    exit;
}
function folder(): string { return getenv('RAIL_SCENES') ?: dirname(__DIR__, 2) . '/1923rail-scenes'; }
function data(): array {
    static $d = null;
    return $d ??= json_decode((string)file_get_contents(__DIR__ . '/mcp-data.json'), true, 32, JSON_THROW_ON_ERROR);
}

// ---- keeping scenes. A code is the day (four letters, base 36) and ten random letters, so old days can be thrown away whole
function today(): string { return str_pad(base_convert((string)intdiv(time(), 86400), 10, 36), 4, '0', STR_PAD_LEFT); }
function load(string $code): ?array {
    if (!preg_match('/^([0-9a-z]{4})[a-z2-9]{10}$/D', $code, $m)) return null;
    if ((int)base_convert($m[1], 36, 10) + DAYS < intdiv(time(), 86400)) return null;
    $f = folder() . "/$m[1]/$code.json";
    $t = is_file($f) ? file_get_contents($f) : false;
    return $t === false ? null : json_decode($t, true, 40);
}
function keep(array $scenes): string {
    $root = folder(); $day = today(); $dir = "$root/$day";
    if (!is_dir($dir)) {
        if (!mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('no folder');
        // the first scene of a day clears out the days that are over
        foreach (scandir($root) as $d)
            if (preg_match('/^[0-9a-z]{4}$/D', $d) && (int)base_convert($d, 36, 10) + DAYS < intdiv(time(), 86400)) {
                foreach (glob("$root/$d/*.json") as $f) unlink($f);
                @rmdir("$root/$d");
            }
    }
    if (count(scandir($dir)) > PER_DAY) throw new OverflowException('full');
    $abc = 'abcdefghjkmnpqrstuvwxyz23456789'; $code = $day;
    for ($i = 0; $i < 10; $i++) $code .= $abc[random_int(0, strlen($abc) - 1)];
    $t = json_encode(['scenes' => $scenes], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    if (file_put_contents("$dir/$code.json", $t, LOCK_EX) !== strlen($t)) throw new RuntimeException('not written');
    return $code;
}
function wishes(array $scenes): void {
    if (!WISHES) return;
    $f = folder() . '/wishes-' . gmdate('Y-m') . '.jsonl';
    if (is_file($f) && filesize($f) > 5000000) return;
    $o = ''; $old = is_file($f) ? (string)file_get_contents($f) : '';
    foreach ($scenes as $s) foreach ($s['wishes'] ?? [] as $w)
        if (is_string($w) && trim($w) !== '') {
            $l = json_encode(['day' => gmdate('Y-m-d'), 'station' => $s['place']['station'], 'date' => $s['date'] ?? null, 'wish' => mb_substr(trim($w), 0, 240)], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE) . "\n";
            // a scene that was changed and sent again brings the same wish once more
            if (!str_contains($old . $o, $l)) $o .= $l;
        }
    if ($o !== '') file_put_contents($f, $o, FILE_APPEND | LOCK_EX);
}

// ---- the form of a scene, so that the AI hears at once what to put right. scene.js in the ride has the last word
function plain(string $t): string {
    if (class_exists('Normalizer')) $t = Normalizer::normalize($t, Normalizer::FORM_KD) ?: $t;
    $t = preg_replace('/\p{Mn}+/u', '', $t) ?? $t;
    $t = preg_replace('/ \([^)]* car\)$/', '', $t);
    return trim(preg_replace('/[^a-z0-9]+/', ' ', strtolower($t)));
}
function short($v): string { return is_string($v) ? mb_substr(preg_replace('/[\p{C}\s]+/u', ' ', $v) ?? '', 0, 60) : gettype($v); }
function check(array &$s): array {
    $D = data(); $bad = [];
    $s = array_intersect_key($s, array_flip(['kind', 'v', 'title', 'place', 'date', 'time', 'length', 'shape', 'train', 'camera', 'captions', 'whistle', 'spots', 'people', 'props', 'effects', 'story_year', 'wishes']));
    $isnum = fn($v) => is_int($v) || is_float($v) || is_string($v) && is_numeric(trim($v));
    $list = function (string $k, int $max) use (&$s, &$bad): array {
        $v = $s[$k] ?? [];
        if (!is_array($v) || !array_is_list($v)) { $bad[] = "$k must be a list"; return []; }
        if (count($v) > $max) $bad[] = "$k holds at most $max entries";
        return array_slice($v, 0, $max);
    };
    // the station
    $p = $s['place'] ?? null; $st = is_string($p) ? $p : ($p['station'] ?? null); $ln = is_array($p) ? ($p['line'] ?? '') : '';
    if (!is_string($st) || trim($st) === '') $bad[] = 'place needs a line and a station';
    else {
        $k = plain(mb_substr($st, 0, 90)); $on = [];
        foreach ([0, 1] as $loose) {
            if ($on || $loose && strlen($k) < 4) break;
            foreach ($D['lines'] as $l) foreach ($l['stations'] as $n)
                if ($loose ? str_starts_with(plain($n), $k) : plain($n) === $k) $on[$l['id']] ??= $n;
        }
        if (!$on) $bad[] = 'there is no station called "' . short($st) . '" (call list_stations)';
        elseif (is_string($ln) && isset($on[$ln])) $s['place'] = ['line' => $ln, 'station' => $on[$ln]];
        else {
            $name = is_string($ln) ? plain($ln) : ''; $hit = null;
            foreach ($D['lines'] as $l) if (isset($on[$l['id']]) && plain($l['name']) === $name) $hit = $l['id'];
            if ($hit) $s['place'] = ['line' => $hit, 'station' => $on[$hit]];
            else $bad[] = 'the station "' . short($st) . '" is on these lines, use one of their ids: ' . implode(', ', array_slice(array_keys($on), 0, 8));
        }
    }
    // spots, then everything that can name one
    $spots = [];
    $xyz = fn($v, $n = 3) => is_array($v) && array_is_list($v) && count($v) >= $n && count($v) <= 3 && count(array_filter($v, $isnum)) === count($v);
    foreach ($list('spots', $D['max']['spots']) as $i => $q) {
        if (!is_array($q) || !$xyz($q['at'] ?? null)) { $bad[] = 'spot ' . ($i + 1) . ' needs a name and at [along, side, height]'; continue; }
        $spots[mb_strtolower(trim((string)(is_scalar($q['name'] ?? null) ? $q['name'] : 'Spot ' . ($i + 1))))] = 1;
    }
    $named = fn($v) => is_string($v) && isset($spots[mb_strtolower(trim($v))]);
    $len = $s['length'] ?? 10;
    if (!$isnum($len) || $len < 1 || $len > $D['max']['length']) { $bad[] = 'length must be 1 to ' . $D['max']['length'] . ' seconds'; $len = $D['max']['length']; }
    $train = !(array_key_exists('train', $s) && ($s['train'] === null || $s['train'] === false));
    $time = function ($v, string $w) use (&$bad, $isnum, $named, $len, $train) {
        if (is_array($v)) { if (!$named($v['train'] ?? null)) $bad[] = "$w waits for the train at a spot that is not in spots"; elseif (!$train) $bad[] = "$w waits for the train, but there is no train"; }
        elseif (!$isnum($v)) $bad[] = "$w must be a time in seconds";
        elseif ($v < 0 || $v > $len) $bad[] = "$w lies outside the scene (0 to $len seconds)";
    };
    $where = function ($v, string $w, int $n = 3) use (&$bad, $xyz, $named) { if (!$named($v) && !$xyz($v, $n)) $bad[] = $w . ($n === 3 ? ' must be [along, side, height] or the name of a spot' : ' must be [along, side] or the name of a spot'); };
    if (isset($s['date']) && !(is_string($s['date']) && preg_match('/^\d{4}-(\d\d?)-(\d\d?)$/D', $s['date'], $m) && checkdate((int)$m[1], (int)$m[2], 1923))) $bad[] = 'date must look like 1923-07-14';
    if (isset($s['time']) && !(is_string($s['time']) && preg_match('/^([01]?\d|2[0-3]):[0-5]\d(:\d\d)?$/D', $s['time']))) $bad[] = 'time must look like 18:30';
    if ($train && isset($s['train'])) {
        $t = $s['train'];
        if (!is_array($t)) $bad[] = 'train must be a group of values, or null for no train';
        else {
            if (isset($t['start']) && !$isnum($t['start']) && !$named($t['start'])) $bad[] = 'train start must be a number of metres or a spot';
            if (isset($t['mph']) && (!$isnum($t['mph']) || $t['mph'] < 0 || $t['mph'] > 60)) $bad[] = 'train mph must be 0 to 60';
            $e = $t['stop'] ?? null;
            if ($e !== null && !is_bool($e) && $e !== 'station' && !$isnum($e) && !$named($e)) $bad[] = 'train stop must be "station", a number of metres or a spot';
        }
    }
    $C = $list('camera', $D['max']['points']);
    if (!$C) $bad[] = 'the scene needs at least one camera point';
    foreach ($C as $i => $c) {
        $n = 'camera point ' . ($i + 1);
        if (!is_array($c)) { $bad[] = "$n is not a group of values"; continue; }
        if ($i || isset($c['t'])) $time($c['t'] ?? null, "$n, t");
        $where($c['at'] ?? null, "$n, at");
        $l = $c['look'] ?? null; $ride = ($c['from'] ?? null) === 'train';
        if ($l !== null && $l !== 'train') $where($l, "$n, look");
        if (!$train && ($ride || $l === 'train' || $l === null && !$named($c['at'] ?? null))) $bad[] = "$n needs the train, but there is no train";
        if ($ride && ($named($c['at'] ?? null) || $named($l))) $bad[] = "$n rides with the train, so it cannot use a spot";
        if (isset($c['fov']) && !$isnum($c['fov'])) $bad[] = "$n, fov must be a number";
    }
    foreach ($list('captions', $D['max']['captions']) as $i => $c) {
        $n = 'caption ' . ($i + 1);
        if (!is_array($c) || !is_string($c['text'] ?? null)) { $bad[] = "$n needs a text"; continue; }
        foreach (['from', 'to'] as $k) if (isset($c[$k])) $time($c[$k], "$n, $k");
    }
    foreach ($list('whistle', $D['max']['whistles']) as $i => $w) $time($w, 'whistle ' . ($i + 1));
    $kind = function ($v, string $set, string $w) use (&$bad, $D) { if (!is_string($v) || !in_array(strtolower(trim($v)), $D['kinds'][$set], true)) $bad[] = "$w must be one of: " . implode(', ', $D['kinds'][$set]); };
    $heads = 0;
    foreach ($list('people', $D['max']['people']) as $i => $g) {
        $n = 'people ' . ($i + 1);
        if (!is_array($g)) { $bad[] = "$n is not a group of values"; continue; }
        if (isset($g['who'])) $kind($g['who'], 'who', "$n, who");
        $where($g['at'] ?? null, "$n, at", 2);
        $c = $g['count'] ?? 1;
        if (!$isnum($c) || $c < 1 || $c > 12) $bad[] = "$n, count must be 1 to 12"; else $heads += (int)$c;
        $do = $g['do'] ?? [];
        if (!is_array($do) || !array_is_list($do)) { $bad[] = "$n, do must be a list"; continue; }
        foreach (array_slice($do, 0, $D['max']['steps']) as $j => $d) {
            $m = "$n, step " . ($j + 1);
            if (!is_array($d)) { $bad[] = "$m is not a group of values"; continue; }
            $kind($d['act'] ?? null, 'act', "$m, act");
            if ($j || isset($d['t'])) $time($d['t'] ?? null, "$m, t");
            if (isset($d['to'])) {
                $where($d['to'], "$m, to", 2);
                if (is_string($d['act'] ?? null) && in_array(strtolower(trim($d['act'])), $D['kinds']['stay'], true)) $bad[] = "$m: " . short($d['act']) . ' stays in one place, use walk, run, carry or push to go somewhere';
            }
            if (isset($d['load'])) $kind($d['load'], 'load', "$m, load");
        }
    }
    if ($heads > $D['max']['heads']) $bad[] = 'a scene holds at most ' . $D['max']['heads'] . ' directed people in all';
    foreach ($list('props', $D['max']['props']) as $i => $q) {
        $n = 'prop ' . ($i + 1);
        if (!is_array($q)) { $bad[] = "$n is not a group of values"; continue; }
        $kind($q['kind'] ?? null, 'prop', "$n, kind"); $where($q['at'] ?? null, "$n, at", 2);
        if (isset($q['breaks'])) $time($q['breaks'], "$n, breaks");
        if (isset($q['to'])) $where($q['to'], "$n, to", 2);
    }
    foreach ($list('effects', $D['max']['effects']) as $i => $q) {
        $n = 'effect ' . ($i + 1);
        if (!is_array($q)) { $bad[] = "$n is not a group of values"; continue; }
        $kind($q['kind'] ?? null, 'effect', "$n, kind"); $k = is_string($q['kind'] ?? null) ? strtolower(trim($q['kind'])) : '';
        // weather may go without a place, and what lies on the ground needs no height
        if (isset($q['at']) || !in_array($k, $D['kinds']['anywhere'] ?? [], true)) $where($q['at'] ?? null, "$n, at", in_array($k, $D['kinds']['ground'] ?? [], true) ? 2 : 3);
        if (!($k === 'building fire' && $isnum($q['t'] ?? null) && $q['t'] >= -60)) $time($q['t'] ?? null, "$n, t");
        if (isset($q['toward'])) $where($q['toward'], "$n, toward");
    }
    foreach ($list('wishes', $D['max']['wishes']) as $w) if (!is_string($w)) { $bad[] = 'wishes must be a list of sentences'; break; }
    return array_slice($bad, 0, 10);
}

// ---- the tools
function tools(): array {
    $none = ['type' => 'object', 'properties' => new stdClass, 'additionalProperties' => false];
    $read = fn(string $t) => ['title' => $t, 'readOnlyHint' => true, 'destructiveHint' => false, 'idempotentHint' => true, 'openWorldHint' => false];
    return [
        ['name' => 'how_to_direct', 'title' => 'How scenes are written', 'description' => 'How a scene for 1923 Rail is written: the fields, distances, camera advice, an example, and all lines with their stations. Read it once before writing a scene.', 'inputSchema' => $none, 'annotations' => $read('How scenes are written')],
        ['name' => 'list_stations', 'title' => 'List the stops of a line', 'description' => 'All stops of one railroad, streetcar or cable car line, in forward order.', 'inputSchema' => ['type' => 'object', 'properties' => ['line' => ['type' => 'string', 'description' => 'The line id from how_to_direct, such as "monterey"']], 'required' => ['line'], 'additionalProperties' => false], 'annotations' => $read('List the stops of a line')],
        ['name' => 'play_scenes', 'title' => 'Send scenes to the ride', 'description' => 'Sends 1 to ' . SCENES . ' scenes, in the order they should be watched, and returns one link that opens them in director mode. Show the person that link. Nothing already sent is changed. Anyone with the link can open the scenes for ' . DAYS . ' days, so put nothing private in them.' . (WISHES ? ' Lines in "wishes" (actions the ride cannot play yet) are kept, without names, to decide what to build next.' : ''),
            'inputSchema' => ['type' => 'object', 'properties' => ['scenes' => ['type' => 'array', 'minItems' => 1, 'maxItems' => SCENES, 'description' => 'Scenes written as how_to_direct explains', 'items' => ['type' => 'object', 'properties' => ['title' => ['type' => 'string'], 'place' => ['type' => 'object', 'properties' => ['line' => ['type' => 'string'], 'station' => ['type' => 'string']], 'required' => ['line', 'station']], 'length' => ['type' => 'number', 'description' => 'Seconds'], 'camera' => ['type' => 'array', 'items' => ['type' => 'object']]], 'required' => ['place', 'camera'], 'additionalProperties' => true]]], 'required' => ['scenes'], 'additionalProperties' => false],
            'annotations' => ['title' => 'Send scenes to the ride', 'readOnlyHint' => false, 'destructiveHint' => false, 'idempotentHint' => false, 'openWorldHint' => false]],
        ['name' => 'get_scenes', 'title' => 'Read scenes sent before', 'description' => 'Reads back the scenes behind a link from play_scenes, to change them and send them again.', 'inputSchema' => ['type' => 'object', 'properties' => ['link' => ['type' => 'string', 'description' => 'The link, or the code at its end']], 'required' => ['link'], 'additionalProperties' => false], 'annotations' => $read('Read scenes sent before')],
    ];
}
function call(string $name, array $a): array {
    $say = fn(string $t, bool $bad = false) => ['content' => [['type' => 'text', 'text' => $t]], 'isError' => $bad];
    switch ($name) {
        case 'how_to_direct': return $say(data()['guide']);
        case 'list_stations':
            $k = is_string($a['line'] ?? null) ? plain(mb_substr($a['line'], 0, 90)) : '';
            foreach (data()['lines'] as $l) if ($k !== '' && (plain($l['id']) === $k || plain($l['name']) === $k)) return $say("$l[id]: $l[name]: " . implode(', ', $l['stations']));
            return $say('There is no such line. The line ids are: ' . implode(', ', array_column(data()['lines'], 'id')), true);
        case 'get_scenes':
            $l = is_string($a['link'] ?? null) ? trim($a['link']) : '';
            $o = preg_match('/([0-9a-z]{14})$/D', $l, $m) ? load($m[1]) : null;
            return $o ? $say(json_encode($o['scenes'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)) : $say('There are no scenes behind this link. Links work for ' . DAYS . ' days.', true);
        case 'play_scenes':
            $S = $a['scenes'] ?? null;
            if (is_string($S)) $S = json_decode($S, true, 32);
            if (is_array($S) && $S && !array_is_list($S)) $S = [$S];
            if (!is_array($S) || !$S) return $say('scenes must be a list with at least one scene.', true);
            if (count($S) > SCENES) return $say('Send at most ' . SCENES . ' scenes at a time.', true);
            $bad = [];
            foreach ($S as $i => &$s) {
                $n = 'Scene ' . ($i + 1) . ': ';
                if (is_string($s)) $s = json_decode($s, true, 32);
                if (!is_array($s) || !$s || array_is_list($s)) { $bad[] = $n . 'this is not a scene'; continue; }
                if (strlen((string)json_encode($s)) > SCENE_SIZE) { $bad[] = $n . 'too long'; continue; }
                $b = check($s);
                if ($b) $bad[] = $n . implode('; ', $b);
            }
            unset($s);
            if ($bad) return $say("Nothing was sent. Please put this right and send all scenes again.\n" . implode("\n", $bad), true);
            try { $code = keep($S); }
            catch (OverflowException $e) { return $say('Too many scenes were sent today. Give the person the scene as a JSON code block instead: they can paste it in director mode under "Direct with an AI".', true); }
            catch (Throwable $e) { error_log('mcp.php: ' . $e->getMessage()); return $say('The scenes could not be kept just now. Give the person the scene as a JSON code block instead: they can paste it in director mode under "Direct with an AI".', true); }
            try { wishes($S); } catch (Throwable $e) { error_log('mcp.php: ' . $e->getMessage()); }
            $w = array_merge(...array_map(fn($s) => array_filter($s['wishes'] ?? [], 'is_string'), $S));
            return $say((count($S) > 1 ? count($S) . ' scenes are' : 'The scene is') . ' ready. Give the person this link, exactly as it is: ' . SITE . "/ride.html#scene=$code\nIt opens the ride" . (count($S) > 1 ? ', plays the first scene and puts all of them into My scenes.' : ' and plays the scene.') . ' The ride checks each scene once more; if it reports a problem, the person can copy the message for you.' . ($w ? "\nTell the person that these will not be seen yet: " . implode(' | ', array_map(fn($x) => mb_substr($x, 0, 240), array_slice($w, 0, 20))) : ''));
    }
    throw new InvalidArgumentException('Unknown tool');
}

// ---- the ride asks for the scenes behind a link: mcp.php?scene=CODE
$how = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($how === 'GET' && isset($_GET['scene'])) {
    $o = is_string($_GET['scene']) ? load($_GET['scene']) : null;
    $o ? out(200, $o) : out(404, ['error' => 'no scenes']);
}
if ($how !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    header('Content-Type: text/plain; charset=utf-8');
    exit("This address is for AI apps. Add it to Claude or ChatGPT as a custom connector (MCP server, no sign-in), then ask for a scene in 1923 Rail.\n");
}

// ---- the protocol: one JSON-RPC message in, one JSON answer out
$from = $_SERVER['HTTP_ORIGIN'] ?? null;
if ($from !== null && !preg_match('~^https://[a-z0-9.-]+(:\d+)?$~Di', $from) && !getenv('RAIL_SCENES')) out(403, ['jsonrpc' => '2.0', 'id' => null, 'error' => ['code' => -32600, 'message' => 'Origin not allowed']]);
$raw = (string)file_get_contents('php://input', false, null, 0, BODY + 1);
$id = null;
$err = function (int $http, int $code, string $msg, $data = null) use (&$id): never { out($http, ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $msg] + ($data === null ? [] : ['data' => $data])]); };
if (strlen($raw) > BODY) $err(413, -32600, 'Too much at once');
$q = json_decode($raw, true, 40);
if ($q === null) $err(400, -32700, 'This is not JSON');
if (!is_array($q) || array_is_list($q) || ($q['jsonrpc'] ?? null) !== '2.0' || !is_string($q['method'] ?? null)) $err(400, -32600, 'Send one JSON-RPC request');
if (!array_key_exists('id', $q)) out(202);
if (!is_string($q['id']) && !is_int($q['id'])) $err(400, -32600, 'The id must be a string or a whole number');
$id = $q['id']; $do = $q['method']; $p = $q['params'] ?? [];
if (!is_array($p)) $err(400, -32602, 'params must be an object');
$meta = is_array($p['_meta'] ?? null) ? $p['_meta'] : [];
$head = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? null; $v = $meta['io.modelcontextprotocol/protocolVersion'] ?? null;
$new = $v !== null || in_array($head, MODERN, true);
if ($new) {
    if ($head === null || $head !== $v) $err(400, -32020, 'Header mismatch: MCP-Protocol-Version');
    if (!in_array($v, MODERN, true)) $err(400, -32022, 'Unsupported protocol version', ['supported' => array_merge(MODERN, LEGACY), 'requested' => $v]);
    if (($_SERVER['HTTP_MCP_METHOD'] ?? null) !== $do) $err(400, -32020, 'Header mismatch: Mcp-Method');
    if ($do === 'tools/call') {
        $h = $_SERVER['HTTP_MCP_NAME'] ?? null;
        if (is_string($h) && preg_match('/^=\?base64\?(.*)\?=$/D', $h, $m)) $h = base64_decode($m[1], true);
        if ($h !== ($p['name'] ?? null)) $err(400, -32020, 'Header mismatch: Mcp-Name');
    }
} elseif ($do !== 'initialize' && $head !== null && !in_array($head, LEGACY, true)) $err(400, -32022, 'Unsupported protocol version', ['supported' => array_merge(MODERN, LEGACY), 'requested' => $head]);
$me = ['name' => '1923rail', 'title' => '1923 Rail', 'version' => '1.0.0', 'websiteUrl' => SITE];
$ok = function (array $r, bool $cache = false) use ($new, $id, $me): never {
    if ($new) { $r = ['resultType' => 'complete'] + $r + ($cache ? ['ttlMs' => 3600000, 'cacheScope' => 'public'] : []) + ['_meta' => ['io.modelcontextprotocol/serverInfo' => $me]]; }
    out(200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $r ?: new stdClass]);
};
try {
    if ($do === 'tools/list') $ok(['tools' => tools()], true);
    if ($do === 'tools/call') {
        $a = $p['arguments'] ?? [];
        if (!is_string($p['name'] ?? null) || !in_array($p['name'], array_column(tools(), 'name'), true) || !is_array($a)) $err($new ? 400 : 200, -32602, 'Unknown tool');
        $ok(call($p['name'], $a));
    }
    if ($new && $do === 'server/discover') $ok(['supportedVersions' => array_merge(MODERN, LEGACY), 'capabilities' => ['tools' => new stdClass], 'instructions' => HELLO], true);
    if (!$new && $do === 'initialize') {
        $w = $p['protocolVersion'] ?? null;
        $ok(['protocolVersion' => in_array($w, LEGACY, true) ? $w : LEGACY[0], 'capabilities' => ['tools' => new stdClass], 'serverInfo' => $me, 'instructions' => HELLO]);
    }
    if (!$new && $do === 'ping') $ok([]);
} catch (Throwable $e) {
    error_log('mcp.php: ' . $e->getMessage());
    $err(500, -32603, 'Something went wrong here');
}
$err($new ? 404 : 200, -32601, 'Method not found');
