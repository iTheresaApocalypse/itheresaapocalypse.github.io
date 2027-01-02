const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const html = fs.readFileSync(path.join(__dirname, "../_pages/about.md"), "utf8");
const section = html.match(/<section id="publications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
assert.ok(section, "homepage has a publications section");
assert.match(section, /<h2>Selected Publications<\/h2>/);
assert.doesNotMatch(html, /data-pub-filter|pub-filter-script|>\s*All\s*<\/button>/);

const articles = [...section.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)];
const ids = articles.map(([, attrs]) => attrs.match(/\bid="([^"]+)"/)?.[1]);
assert.deepEqual(ids, ["scaling-in-games", "gamer", "gamedojo", "survey", "video-arena"]);
const keys = include => articles.map(([, , body]) =>
  [...body.matchAll(/{% include ([\w-]+)\.html key="([^"]+)"/g)]
    .filter(([, name]) => name === include)
    .map(([, , key]) => key)
);
assert.deepEqual(keys("github-star-count"), [["gamescaling"], ["gamer"], ["gamedojo"], ["survey"], ["video_arena"]]);
assert.deepEqual(keys("huggingface-resource-link"), [["gamescaling"], [], ["gamedojo_dataset", "gamedojo_model"], [], ["video_arena"]]);
const publicationPage = fs.readFileSync(path.join(__dirname, "../_pages/publications.html"), "utf8");
assert.match(publicationPage, /^redirect_to: "\/#publications"$/m);
assert.match(publicationPage, /^sitemap: false$/m);
const sitemap = fs.readFileSync(path.join(__dirname, "../_pages/sitemap.md"), "utf8");
assert.deepEqual([...sitemap.matchAll(/'\/#([\w-]+)' \| relative_url/g)].map(match => match[1]), ids);
for (const id of ids.slice(0, 3)) {
  assert.ok(html.split('<section id="education"')[0].includes('href="#' + id + '"'));
}
console.log("Passed: five selected publications in order, no filter, and publication statistics.");
