import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyHomepage } from "./verify-fc2-homepage.mjs";

const valid = "<title>NATURE FIGURE | ネイチャーフィギュアのページ</title>自然の魅力をカタチにした";

test("retries request errors, HTTP errors and incomplete pages before succeeding", async () => {
  const requests = [];
  const delays = [];
  await verifyHomepage("https://example.test/test/?run=123", {
    fetchPage: async (url, options) => {
      requests.push({ url: String(url), options });
      if (requests.length === 1) throw new Error("connection failed");
      if (requests.length === 2) return new Response(valid, { status: 503 });
      if (requests.length === 3) return new Response("temporary page");
      return new Response(valid);
    },
    wait: async (delay) => delays.push(delay)
  });
  assert.equal(requests.length, 4);
  assert.deepEqual(delays, [10000, 10000, 10000]);
  assert.match(requests[3].url, /run=123&check=4$/);
  assert.equal(requests[3].options.headers["Cache-Control"], "no-cache");
  assert.equal(requests[3].options.redirect, "manual");
});

test("fails after all attempts when the homepage remains incomplete", async () => {
  let requests = 0;
  let waits = 0;
  await assert.rejects(verifyHomepage("https://example.test/", {
    fetchPage: async () => {
      requests++;
      return new Response("<title>NATURE FIGURE | ネイチャーフィギュアのページ</title>");
    },
    wait: async () => { waits++; }
  }), /failed after 6 attempts/);
  assert.equal(requests, 6);
  assert.equal(waits, 5);
});
