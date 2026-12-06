import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);

const fixtureRoot = join(dirname(fileURLToPath(import.meta.url)), "fixtures");

const gitIdentity = [
  "-c",
  "user.name=pull-owl-eval",
  "-c",
  "user.email=eval@pull-owl.test",
  "-c",
  "commit.gpgsign=false",
];

const maxBuffer = 8 * 1024 * 1024;

export type FixturePatch = {
  name: string;
  content: string;
};

export type BuiltFixture = {
  directory: string;
  diff: string;
  headSha: string;
  /** Removes the scratch repository once the case has finished. */
  cleanup: () => Promise<void>;
};

/**
 * Builds a throwaway git repository from a fixture and returns the diff, so the diff and
 * the checkout the reviewer reads always describe the same files.
 *
 * Nothing is hand-written twice: `git diff` produces the diff from the same tree the file
 * tools read, which is what keeps line numbers in a case honest.
 */
export async function buildFixtureRepo(input: {
  base: string;
  patches: FixturePatch[];
}): Promise<BuiltFixture> {
  const workspace = await mkdtemp(join(tmpdir(), "pullowl-eval-"));
  const directory = join(workspace, "repo");
  const patchDirectory = join(workspace, "patches");

  await mkdir(patchDirectory, { recursive: true });
  await mkdir(directory, { recursive: true });
  await run("cp", ["-R", `${input.base}/.`, directory]);
  await git(directory, ["init", "-q"]);
  await commit(directory, "base");

  for (const [index, patch] of input.patches.entries()) {
    const patchFile = join(patchDirectory, `${index}-${patch.name}`);

    await writeFile(patchFile, patch.content);
    await git(directory, ["apply", "--whitespace=nowarn", patchFile]);
  }

  await commit(directory, "change");

  const diff = await git(directory, ["diff", "HEAD~1", "HEAD"]);
  const headSha = (await git(directory, ["rev-parse", "HEAD"])).trim();

  return {
    directory,
    diff,
    headSha,
    cleanup: () => rm(workspace, { recursive: true, force: true }),
  };
}

export function fixtureBaseDirectory() {
  return join(fixtureRoot, "base");
}

/** The paths a finding is allowed to name: the files that exist in the checked-out pull request. */
export async function listRepositoryFiles(directory: string) {
  const tracked = await git(directory, ["ls-files"]);

  return tracked.split("\n").filter((path) => path.length > 0);
}

export function readFixturePatch(name: string) {
  return readFile(join(fixtureRoot, "patches", name), "utf8");
}

/**
 * A patch that adds `files` one-line modules.
 *
 * Generated rather than committed so the review budget case can grow or shrink without
 * anyone hand-editing 45 near-identical files.
 */
export function addFilesPatch(files: number) {
  return Array.from({ length: files }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    const path = `src/modules/item-${number}.ts`;

    return [
      `diff --git a/${path} b/${path}`,
      "new file mode 100644",
      "--- /dev/null",
      `+++ b/${path}`,
      "@@ -0,0 +1 @@",
      `+export const item${number} = ${index + 1};`,
      "",
    ].join("\n");
  }).join("");
}

async function git(cwd: string, args: string[]) {
  const { stdout } = await run("git", [...args], { cwd, maxBuffer });

  return stdout;
}

async function commit(cwd: string, message: string) {
  await git(cwd, ["add", "--all"]);
  await git(cwd, [...gitIdentity, "commit", "--allow-empty", "-q", "-m", message]);
}
