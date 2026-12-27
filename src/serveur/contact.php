<?php
/**
 * ============================================================
 *  OPValue+ — Envoi du formulaire de contact (hébergement OVH)
 * ============================================================
 *  Reçoit le formulaire de contact.html (POST) et l'envoie par e-mail.
 *  Réponse JSON : {"ok":true} ou {"ok":false,"erreur":"..."}.
 *
 *  Protections : champ piège invisible (robots), délai minimal de saisie,
 *  validation des champs, aucune donnée du visiteur dans les en-têtes
 *  sensibles (protection contre l'injection d'en-têtes).
 *
 *  Pour changer de destinataire : modifier DESTINATAIRE ci-dessous.
 * ============================================================
 */

const DESTINATAIRE = 'christophe.quille@opvalueplus.com';
const EXPEDITEUR   = 'site@opvalueplus.com';   // adresse du domaine, exigée par OVH
const DELAI_MIN_S  = 3;                         // un humain met plus de 3 s à remplir

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex');

function repondre($ok, $erreur = '') {
    echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'erreur' => $erreur]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    repondre(false, 'Méthode non autorisée.');
}

function champ($nom, $max) {
    $v = trim((string)($_POST[$nom] ?? ''));
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    return mb_substr($v, 0, $max);
}

// Robots : champ piège rempli, ou envoi trop rapide → on fait comme si tout allait bien
if (champ('site_web', 200) !== '') repondre(true);
$debut = (int)($_POST['t'] ?? 0);
if ($debut > 0 && (time() - intdiv($debut, 1000)) < DELAI_MIN_S) repondre(true);

$nom     = champ('nom', 120);
$email   = champ('email', 160);
$societe = champ('societe', 160);
$sujet   = champ('sujet', 60);
$profil  = champ('profil', 60);
$message = champ('message', 5000);
$origine = champ('origine', 200);

if ($nom === '' || $message === '') repondre(false, 'Merci de renseigner votre nom et votre message.');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) repondre(false, 'Adresse e-mail invalide.');
if (preg_match('/[\r\n]/', $nom . $email . $societe . $sujet . $profil)) repondre(false, 'Champ invalide.');

$objet = 'Site OPValue+ — ' . ($sujet !== '' ? $sujet : 'Nouveau contact') . ' — ' . $nom;
$corps = "Nouveau message reçu depuis le formulaire du site opvalueplus.com\n\n"
       . "Nom : $nom\n"
       . "E-mail : $email\n"
       . "Société : " . ($societe !== '' ? $societe : '—') . "\n"
       . "Profil : " . ($profil !== '' ? $profil : '—') . "\n"
       . "Situation : " . ($sujet !== '' ? $sujet : '—') . "\n"
       . "Page d'origine : " . ($origine !== '' ? $origine : '—') . "\n\n"
       . "Message :\n$message\n\n"
       . "—\nPour répondre, utilisez simplement « Répondre » : la réponse part vers $email.\n";

$entetes = [
    'From: Site OPValue+ <' . EXPEDITEUR . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
];

$envoye = mail(
    DESTINATAIRE,
    '=?UTF-8?B?' . base64_encode($objet) . '?=',
    $corps,
    implode("\r\n", $entetes),
    '-f' . EXPEDITEUR
);

$envoye ? repondre(true) : repondre(false, "L'envoi a échoué. Écrivez-nous directement à " . DESTINATAIRE . '.');
