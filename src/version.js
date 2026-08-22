import fs from "node:fs";

export function packageVersion() {
  const url = new URL("../package.json", import.meta.url);
  return JSON.parse(fs.readFileSync(url, "utf8")).version;
}
