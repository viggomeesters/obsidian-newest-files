#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const PLUGIN_ID = "newest-files";
const TEST_VAULT_NAME = "obsidian-test-vault";
const PLUGIN_FOLDER = `${TEST_VAULT_NAME}/.obsidian/plugins/${PLUGIN_ID}`;
const TARGET_ENV = "NEWEST_FILES_TEST_VAULT_PLUGIN_DIR";
const ARTIFACTS = ["main.js", "manifest.json", "styles.css"];

const args = parseArgs(process.argv.slice(2));

if (args.help) {
  printHelp();
  process.exit(0);
}

const rawTarget = args.target ?? process.env[TARGET_ENV];
if (!rawTarget) {
  console.error(
    `No target given. Pass --target /path/to/${PLUGIN_FOLDER} or set ${TARGET_ENV} to that folder.`,
  );
  process.exit(1);
}
const target = path.resolve(String(rawTarget));
const dryRun = Boolean(args["dry-run"]);

await assertSafeTarget(target);
runBuild();
await copyArtifacts(target, dryRun);

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "--help" || arg === "-h") {
      parsed.help = true;
      continue;
    }
    if (arg === "--dry-run") {
      parsed["dry-run"] = true;
      continue;
    }
    if (!arg.startsWith("--")) {
      throw new Error(`Unknown positional argument: ${arg}`);
    }
    const [key, inlineValue] = arg.slice(2).split("=", 2);
    const value = inlineValue ?? rawArgs[index + 1];
    if (inlineValue === undefined) index += 1;
    if (!value || value.startsWith("--")) {
      throw new Error(`Missing value for --${key}`);
    }
    parsed[key] = value;
  }
  return parsed;
}

async function assertSafeTarget(targetPath) {
  const normalized = targetPath.replaceAll("\\", "/").toLowerCase();
  if (!normalized.endsWith(`/${PLUGIN_FOLDER}`)) {
    throw new Error(`Refusing unsafe target. Expected a path ending in ${PLUGIN_FOLDER}, got: ${targetPath}`);
  }

  const vaultRoot = path.resolve(targetPath, "../../..");
  if (path.basename(vaultRoot).toLowerCase() !== TEST_VAULT_NAME) {
    throw new Error(`Refusing unsafe target. Expected a path ending in ${PLUGIN_FOLDER}, got: ${targetPath}`);
  }
  await assertNotInsideAnotherVault(vaultRoot, targetPath);
  const vaultStat = await fs.stat(vaultRoot).catch(() => null);
  if (!vaultStat?.isDirectory()) {
    throw new Error(`Test vault root does not exist or is not a directory: ${vaultRoot}`);
  }
}

async function assertNotInsideAnotherVault(vaultRoot, targetPath) {
  let dir = path.dirname(vaultRoot);
  for (;;) {
    const config = await fs.stat(path.join(dir, ".obsidian")).catch(() => null);
    if (config?.isDirectory()) {
      throw new Error(`Refusing a target inside another vault (${dir}): ${targetPath}`);
    }
    const parent = path.dirname(dir);
    if (parent === dir) return;
    dir = parent;
  }
}

function runBuild() {
  const result = spawnSync("npm", ["run", "build"], { stdio: "inherit", shell: process.platform === "win32" });
  if (result.status !== 0) {
    throw new Error(`npm run build failed with exit code ${result.status ?? "unknown"}`);
  }
}

async function copyArtifacts(targetPath, dryRun) {
  await fs.mkdir(targetPath, { recursive: true });

  const copied = [];
  for (const artifact of ARTIFACTS) {
    const source = path.resolve(artifact);
    const destination = path.join(targetPath, artifact);
    const sourceStat = await fs.stat(source).catch(() => null);
    if (!sourceStat?.isFile()) {
      throw new Error(`Missing runtime artifact after build: ${source}`);
    }
    if (!dryRun) {
      await fs.copyFile(source, destination);
    }
    copied.push({ artifact, source, destination, bytes: sourceStat.size });
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        dryRun,
        pluginId: PLUGIN_ID,
        target: targetPath,
        copied,
      },
      null,
      2,
    ),
  );
}

function printHelp() {
  console.log(`Usage: npm run sync:test-vault -- --target /path/to/${PLUGIN_FOLDER} [--dry-run]\n\nBuilds Newest Files and copies main.js, manifest.json, and styles.css into the plugin folder of the test vault.\nThe target comes from --target or the environment variable ${TARGET_ENV}; there is no default.\nRefuses targets that do not end in ${PLUGIN_FOLDER} and test vaults that sit inside another vault.\n`);
}
