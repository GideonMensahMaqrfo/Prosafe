<?php
/**
 * ProSafe website — form handler for quote/booking requests and contact messages.
 * Emails each request (with attachments) to the address below.
 * Works on standard PHP hosting (cPanel, Hostinger, etc.) where PHP mail() is enabled.
 * For best delivery, ask your host to set up SPF/DKIM for prosafeis.com, or switch mail() to SMTP.
 */

// ---------------- Settings ----------------
$TO_EMAIL      = 'info@prosafeis.com';
$FROM_EMAIL    = 'website@prosafeis.com';   // should be an address on your own domain
$MAX_FILES     = 5;
$MAX_FILE_SIZE = 10 * 1024 * 1024;          // 10 MB per file
$MAX_TOTAL     = 25 * 1024 * 1024;          // 25 MB total
$ALLOWED = [
  'jpg' => ['image/jpeg'], 'jpeg' => ['image/jpeg'], 'png' => ['image/png'], 'webp' => ['image/webp'],
  'heic' => ['image/heic', 'image/heif', 'application/octet-stream'],
  'pdf' => ['application/pdf'],
  'doc' => ['application/msword', 'application/octet-stream', 'application/CDFV2'],
  'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/zip', 'application/octet-stream'],
  'xls' => ['application/vnd.ms-excel', 'application/octet-stream', 'application/CDFV2'],
  'xlsx' => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/zip', 'application/octet-stream'],
];
// ------------------------------------------

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond($ok, $message, $code = 200) {
  http_response_code($code);
  echo json_encode(['ok' => $ok, 'message' => $message]);
  exit;
}
function clean($v, $max = 2000) {
  $v = is_string($v) ? trim($v) : '';
  $v = str_replace(["\r\n", "\r"], "\n", $v);
  $v = preg_replace('/[^\P{C}\n\t]/u', '', $v);
  return mb_substr($v, 0, $max);
}
function one_line($v, $max = 200) { return preg_replace('/[\r\n]+/', ' ', clean($v, $max)); }

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(false, 'Method not allowed.', 405);

// Spam honeypot: bots fill hidden field
if (!empty($_POST['website'])) respond(true, 'Thank you.');

// Basic rate limit: one submission per 30 seconds per session
session_start();
if (!empty($_SESSION['last_submit']) && time() - $_SESSION['last_submit'] < 30) {
  respond(false, 'Please wait a moment before sending another request.', 429);
}

$formType = one_line($_POST['form_type'] ?? 'Website enquiry', 60);
$name     = one_line($_POST['full_name'] ?? '', 120);
$email    = one_line($_POST['email'] ?? '', 160);
$phone    = one_line($_POST['phone'] ?? '', 40);
$desc     = clean($_POST['description'] ?? '', 5000);
$consent  = ($_POST['consent'] ?? '') === 'yes';

if ($name === '' || $phone === '' || $desc === '' || !$consent || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
  respond(false, 'Please complete all required fields.', 422);
}

$divisions = ['fm' => 'Facility Management', 'qhse' => 'QHSE Solutions', 'both' => 'Both / not sure', 'general' => 'General enquiry', 'partnership' => 'Partnership / supplier'];
$division = $divisions[$_POST['division'] ?? ''] ?? '';

$rows = [
  'Request type'      => $formType,
  'Full name'         => $name,
  'Client type'       => one_line($_POST['client_type'] ?? '', 60),
  'Organisation'      => one_line($_POST['organisation'] ?? '', 160),
  'Email'             => $email,
  'Phone / WhatsApp'  => $phone,
  'Division'          => $division,
  'Service'           => one_line($_POST['service'] ?? '', 120),
  'Property type'     => one_line($_POST['property_type'] ?? '', 60),
  'Location'          => one_line($_POST['location'] ?? '', 200),
  'Preferred date'    => one_line($_POST['preferred_date'] ?? '', 20),
];

// ---------- Attachments ----------
$attachments = [];
if (!empty($_FILES['attachments']) && is_array($_FILES['attachments']['name'])) {
  $count = count($_FILES['attachments']['name']);
  if ($count > $MAX_FILES) respond(false, "Please upload no more than $MAX_FILES files.", 422);
  $total = 0;
  $finfo = function_exists('finfo_open') ? finfo_open(FILEINFO_MIME_TYPE) : null;
  for ($i = 0; $i < $count; $i++) {
    $err = $_FILES['attachments']['error'][$i];
    if ($err === UPLOAD_ERR_NO_FILE) continue;
    if ($err !== UPLOAD_ERR_OK) respond(false, 'A file could not be uploaded. Please try again.', 422);
    $tmp  = $_FILES['attachments']['tmp_name'][$i];
    $size = (int) $_FILES['attachments']['size'][$i];
    $orig = basename($_FILES['attachments']['name'][$i]);
    $ext  = strtolower(pathinfo($orig, PATHINFO_EXTENSION));
    if (!is_uploaded_file($tmp)) respond(false, 'Invalid upload.', 422);
    if (!isset($ALLOWED[$ext])) respond(false, "File type .$ext is not allowed.", 422);
    if ($size > $MAX_FILE_SIZE) respond(false, "$orig is larger than 10 MB.", 422);
    $total += $size;
    if ($total > $MAX_TOTAL) respond(false, 'Total upload size is too large.', 422);
    if ($finfo) {
      $mime = finfo_file($finfo, $tmp);
      if (!in_array($mime, $ALLOWED[$ext], true)) respond(false, "$orig does not look like a valid .$ext file.", 422);
    }
    $safe = preg_replace('/[^A-Za-z0-9._-]/', '_', pathinfo($orig, PATHINFO_FILENAME));
    $attachments[] = ['name' => substr($safe, 0, 80) . '.' . $ext, 'data' => file_get_contents($tmp)];
  }
}

// ---------- Build email ----------
$subject = 'Website ' . $formType . ': ' . $name . ($division ? ' (' . $division . ')' : '');
$text = "New $formType from the ProSafe website\n\n";
foreach ($rows as $k => $v) { if ($v !== '') $text .= str_pad($k . ':', 20) . $v . "\n"; }
$text .= "\nDetails:\n$desc\n\n";
$text .= 'Attachments: ' . (count($attachments) ? implode(', ', array_column($attachments, 'name')) : 'none') . "\n";
$waDigits = preg_replace('/\D/', '', $phone);
if (strpos($waDigits, '0') === 0) $waDigits = '233' . substr($waDigits, 1);
$text .= "\nReply on WhatsApp: https://wa.me/$waDigits\n";
$text .= 'Submitted: ' . date('Y-m-d H:i') . ' | IP: ' . ($_SERVER['REMOTE_ADDR'] ?? '') . "\n";

$boundary = 'ps_' . bin2hex(random_bytes(12));
$headers  = "From: ProSafe Website <$FROM_EMAIL>\r\n";
$headers .= "Reply-To: " . str_replace(["\r", "\n"], '', $name) . " <$email>\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: multipart/mixed; boundary=\"$boundary\"\r\n";

$body  = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n$text\r\n";
foreach ($attachments as $a) {
  $body .= "--$boundary\r\nContent-Type: application/octet-stream; name=\"{$a['name']}\"\r\n";
  $body .= "Content-Transfer-Encoding: base64\r\nContent-Disposition: attachment; filename=\"{$a['name']}\"\r\n\r\n";
  $body .= chunk_split(base64_encode($a['data'])) . "\r\n";
}
$body .= "--$boundary--";

$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
$sent = @mail($TO_EMAIL, $encodedSubject, $body, $headers, '-f' . $FROM_EMAIL);
if (!$sent) $sent = @mail($TO_EMAIL, $encodedSubject, $body, $headers);
if (!$sent) respond(false, 'Your request could not be sent. Please contact us on WhatsApp or email.', 500);

$_SESSION['last_submit'] = time();
respond(true, 'Thank you. Your request has been sent.');
