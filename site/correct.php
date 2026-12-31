<?php
// Takes a correction from fix.html and emails it to the project's owner. Also keeps a private copy in the folder kept/ (see below), so that none is lost when an email is. A copy is deleted once its correction is settled.
// What visitors write is untrusted: it is only ever put into a plain text email and a plain text file, never run and never shown on a page.
// No address is in here: "to" (the owner's) and "from" (the sender's, on this site's own domain) are one-line files in a folder outside the web folder. The same folder counts sends for one day, under scrambled visitor numbers.
declare(strict_types=1);
const PER_HOUR = 5, PER_DAY = 100;
ini_set('display_errors', '0');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function out(int $code): never { http_response_code($code); exit; }
function field(string $k, int $max, bool $line = true): string {
    $v = $_POST[$k] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8') || mb_strlen($v) > $max + 200) out(400);
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace($line ? '/[\p{Cc}\p{Zl}\p{Zp}]+/u' : '/[^\P{Cc}\n\t]+/u', ' ', $v);
    return mb_substr(trim($v), 0, $max);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Allow: POST'); out(405); }
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 60000) out(413);
$from = $_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin';
if ($from !== 'same-origin') out(403);
if (field('website', 500) !== '') out(204); // the trap: a person never sees this field, so a filled one is a machine. It is told all went well
$where = field('where', 200); $what = field('what', 3000, false); $how = field('how', 2000, false); $mail = field('email', 200);
$name = ($_POST['credit'] ?? '') === 'name' ? field('name', 80) : '';
if ($where === '' || $what === '' || ($mail !== '' && !filter_var($mail, FILTER_VALIDATE_EMAIL))) out(400);

$dir = getenv('RAIL_FORM') ?: dirname(__DIR__, 2) . '/1923rail-form';
$to = trim((string)@file_get_contents("$dir/to"));
$sender = trim((string)@file_get_contents("$dir/from"));
if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !preg_match('/^[a-z]+@[a-z0-9.-]+$/D', $sender)) out(503);
$f = @fopen("$dir/count.json", 'c+');
if (!$f || !flock($f, LOCK_EX)) out(503);
$c = json_decode((string)stream_get_contents($f), true);
$day = gmdate('Y-m-d'); $hour = gmdate('H');
if (!is_array($c) || ($c['day'] ?? '') !== $day) $c = ['day' => $day, 'salt' => bin2hex(random_bytes(16)), 'all' => 0, 'who' => []]; // a new day forgets the old one
$who = $hour . substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $c['salt']), 0, 16);
if ($c['all'] >= PER_DAY || ($c['who'][$who] ?? 0) >= PER_HOUR) out(429);
$c['all']++; $c['who'][$who] = ($c['who'][$who] ?? 0) + 1;
$s = json_encode($c);
if (!rewind($f) || !ftruncate($f, 0) || fwrite($f, $s) !== strlen($s) || !fflush($f)) out(503);
flock($f, LOCK_UN);

$text = "A correction from the form on 1923rail.org. Everything below was typed by a visitor.\n\n"
    . "WHERE\n$where\n\nWHAT IS WRONG\n$what\n\nHOW THEY KNOW\n" . ($how ?: '(not said)')
    . "\n\nCREDIT\n" . ($name !== '' ? "By name: $name" : 'As "A reader"')
    . "\n\nANSWER TO\n" . ($mail ?: '(no address left)') . "\n";
$head = ['From' => '1923 Rail <' . $sender . '>', 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=utf-8', 'Content-Transfer-Encoding' => 'base64'];
if ($mail !== '') $head['Reply-To'] = $mail;
$subject = mb_encode_mimeheader('[1923 Rail correction] ' . mb_substr($where, 0, 80), 'UTF-8', 'B', "\r\n");
$kept = false;
if (is_dir("$dir/kept") || @mkdir("$dir/kept", 0700)) {
    $file = "$dir/kept/" . gmdate('Y-m-d_His') . '_' . bin2hex(random_bytes(4)) . '.txt';
    umask(0077);
    $kept = @file_put_contents($file, $text) === strlen($text);
}
$sent = mail($to, $subject, chunk_split(base64_encode($text)), $head, "-f$sender");
out($kept || $sent ? 204 : 503);
