import { readFile } from "node:fs/promises";
import { SITE } from "../src/data/config.js";

const urls = JSON.parse(await readFile(new URL("../out/urls.json", import.meta.url), "utf8"));

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: "jadentrig.github.io",
    key: SITE.indexNowKey,
    keyLocation: `${SITE.origin}/${SITE.indexNowKey}.txt`,
    urlList: urls,
  }),
});
const text = await response.text();
console.log(response.status, text.slice(0, 500));
if (!response.ok && response.status !== 202) process.exit(1);
