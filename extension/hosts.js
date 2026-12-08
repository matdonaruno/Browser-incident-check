// 「送信前チェックを使うサイト」への入力を、貼り付けたURLのままでも受け付けるための正規化。
// URL・ポート付き・パス付き・全角混じり・文章中への貼り付けなどからホスト名だけを取り出す。
// 取り出せなければ null。popup とテストで共用する。
(function (root) {
  "use strict";

  // 全角のASCII記号・英数字を半角へ (URLを全角で貼るケース対策)
  function toHalfWidth(s) {
    return s.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/　/g, " ");
  }

  function normalizeHostInput(raw) {
    let s = toHalfWidth(String(raw == null ? "" : raw)).trim();
    if (!s) return null;
    // 文章の中にURLが混ざっていたら、URLらしい部分だけを拾う
    if (/\s/.test(s)) {
      const m = s.match(/https?:\/\/[^\s<>"']+/i) || s.match(/[a-z0-9_-]+(?:\.[a-z0-9_-]+)+(?:\/[^\s<>"']*)?/i);
      if (!m) return null;
      s = m[0];
    }
    s = s.replace(/^[<("']+/, "").replace(/[>)"'.,;]+$/, "");
    if (!s) return null;

    let host = null;
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : "https://" + s);
      host = url.hostname;
    } catch (_) {
      host = null;
    }
    if (!host) return null;

    host = host.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
    if (host === "localhost") return host;
    // IPv4 (院内システムのIP直打ちも対象にする)
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
      return host.split(".").every((n) => Number(n) <= 255) ? host : null;
    }
    // 日本語の文章がIDNとして punycode 化されたものはサイト名ではない
    if (host.startsWith("xn--") && !host.includes(".")) return null;
    // ドメイン、または院内DNSの単一ラベル (例: survey-server) も受け付ける
    if (!/^[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/.test(host)) return null;
    if (host.split(".").some((label) => !label || label.startsWith("-") || label.endsWith("-"))) return null;
    return host;
  }

  root.AuditHosts = { normalizeHostInput };
  if (typeof module !== "undefined") module.exports = root.AuditHosts;
})(typeof self !== "undefined" ? self : globalThis);
