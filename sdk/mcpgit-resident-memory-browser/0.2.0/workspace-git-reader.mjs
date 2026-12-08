// Node-side adapter for a browser workspace backup in an ordinary Git tree.
import { spawn } from "node:child_process";

function git(cwd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn("git", ["--no-replace-objects", "-C", cwd, ...args],
      { stdio: ["ignore", "pipe", "ignore"] });
    const chunks = [];
    child.stdout.on("data", (chunk) => chunks.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(Buffer.concat(chunks));
      else reject(new Error("Workspace Git object could not be read"));
    });
  });
}

export async function openWorkspaceGitReader(cwd, revision = "HEAD") {
  const oid = (await git(cwd, ["rev-parse", "--verify", "--end-of-options", revision + "^{commit}"])).toString().trim();
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid)) throw new Error("Expected a pinned Git commit");
  return Object.freeze({
    revision: oid,
    readFile(path) {
      if (!/^(?:workspace\.json|deltas\/[0-9]{20}\.json)$/.test(path)) {
        throw new TypeError("Invalid workspace backup file path");
      }
      return git(cwd, ["cat-file", "blob", oid + ":workspace/" + path]);
    },
  });
}
