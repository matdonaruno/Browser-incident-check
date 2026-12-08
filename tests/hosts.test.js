const assert = require("node:assert/strict");
const { test } = require("node:test");
const { normalizeHostInput } = require("../extension/hosts.js");

test("URLをそのまま貼ってもホスト名だけを取り出す", () => {
  assert.equal(normalizeHostInput("https://example.jp/survey/input?id=3"), "example.jp");
  assert.equal(normalizeHostInput("http://sub.example.co.jp:8080/path#frag"), "sub.example.co.jp");
  assert.equal(normalizeHostInput("example.jp/path?x=1"), "example.jp");
  assert.equal(normalizeHostInput("https://www.example.jp/"), "example.jp");
  assert.equal(normalizeHostInput("EXAMPLE.JP."), "example.jp");
  assert.equal(normalizeHostInput("  https://example.jp  "), "example.jp");
});

test("全角・文章中・メール形式の貼り付けも受け付ける", () => {
  assert.equal(normalizeHostInput("ｈｔｔｐｓ：／／ｅｘａｍｐｌｅ．ｊｐ／"), "example.jp");
  assert.equal(normalizeHostInput("対象サイト https://example.jp/input です"), "example.jp");
  assert.equal(normalizeHostInput("user@example.jp"), "example.jp");
});

test("localhost・IP・院内ホスト名も対象にする", () => {
  assert.equal(normalizeHostInput("http://localhost:8077/demo"), "localhost");
  assert.equal(normalizeHostInput("http://192.168.1.20:8080/login"), "192.168.1.20");
  assert.equal(normalizeHostInput("survey-server"), "survey-server");
  assert.equal(normalizeHostInput("pc_01.intra"), "pc_01.intra");
});

test("読み取れない入力は null", () => {
  assert.equal(normalizeHostInput(""), null);
  assert.equal(normalizeHostInput("   "), null);
  assert.equal(normalizeHostInput("ただの文章です"), null);
  assert.equal(normalizeHostInput("https://"), null);
  assert.equal(normalizeHostInput("999.1.1.1"), null);
});
