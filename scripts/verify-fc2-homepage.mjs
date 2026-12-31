import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const markers = [
  "<title>NATURE FIGURE | ネイチャーフィギュアのページ</title>",
  "自然の魅力をカタチにした"
];

export async function verifyHomepage(url, { fetchPage = fetch, wait = sleep } = {}) {
  const maxAttempts = 6;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const requestUrl = new URL(url);
    requestUrl.searchParams.set("check", String(attempt));
    let response;
    let body;
    let failure;
    try {
      response = await fetchPage(requestUrl, {
        headers: { "Cache-Control": "no-cache" },
        redirect: "manual",
        signal: AbortSignal.timeout(20000)
      });
      body = await response.text();
    } catch (error) {
      failure = `request failed: ${error.message}${error.cause?.message ? ` (${error.cause.message})` : ""}`;
    }

    if (!failure) {
      const missing = markers.flatMap((marker, index) => body.includes(marker) ? [] : [index === 0 ? "title" : "homepage text"]);
      if (response.status === 200 && missing.length === 0) {
        console.log(`Homepage verified on attempt ${attempt}.`);
        return;
      }
      failure = `HTTP ${response.status}; missing markers: ${missing.length ? missing.join(", ") : "none"}; response length: ${body.length}`;
      const location = response.headers?.get("location");
      if (location) failure += `; location: ${location}`;
    }

    console.warn(`Homepage verification attempt ${attempt}/${maxAttempts}: ${failure}`);
    if (attempt < maxAttempts) await wait(10000);
  }
  throw new Error(`Homepage verification failed after ${maxAttempts} attempts.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const url = new URL("https://ninjaaquarium.web.fc2.com/test/");
  url.searchParams.set("run", process.env.GITHUB_RUN_ID ?? "local");
  verifyHomepage(url).catch((error) => {
    console.error(`FC2 homepage verification failed: ${error.message}`);
    process.exitCode = 1;
  });
}
