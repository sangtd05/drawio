import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ocpDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const repoDir = path.dirname(ocpDir);
const versionFile = path.join(repoDir, "VERSION");
let version = process.env.OCP_VERSION;
if (!version) {
  version = existsSync(versionFile)
    ? readFileSync(versionFile, "utf8").trim()
    : execFileSync("git", ["show", "HEAD:VERSION"], { cwd: repoDir, encoding: "utf8" }).trim();
}
version = version.replace(/^v/, "");

const webapp = path.join(repoDir, "src/main/webapp");
const dist = path.join(ocpDir, "dist");
const appDir = path.join(dist, "drawio");
rmSync(dist, { recursive: true, force: true });
mkdirSync(appDir, { recursive: true });
cpSync(webapp, appDir, { recursive: true });
cpSync(path.join(ocpDir, "overlay/PreConfig.js"), path.join(appDir, "js/PreConfig.js"));

const manifest = {
  id: "drawio",
  name: "draw.io",
  version,
  kind: "tool",
  description: "Diagram editor",
  entry: "index.html",
  mimes: ["application/vnd.jgraph.mxfile", "application/x-drawio", "image/svg+xml", "image/png"],
  release: {
    repo: "sangtd05/drawio",
    asset: "^drawio-web-[0-9][^/]*\\.zip$",
  },
};
writeFileSync(path.join(appDir, "ocp.json"), JSON.stringify(manifest, null, 2) + "\n");

const releaseDir = path.join(ocpDir, "release");
rmSync(releaseDir, { recursive: true, force: true });
mkdirSync(releaseDir, { recursive: true });
cpSync(dist, releaseDir, { recursive: true });
const zipName = `drawio-web-${version}.zip`;
execFileSync("zip", ["-qr", zipName, "drawio"], { cwd: releaseDir });
console.log(path.join(releaseDir, zipName));
