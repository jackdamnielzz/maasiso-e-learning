import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const targetDirectories = ["src/app", "src/components"];
const allowedHexFile = path.join(root, "src", "app", "globals.css");

const fileExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);

const disallowedPaletteRegex =
  /\b(?:bg|text|border|ring|fill|stroke|from|to|via|outline|decoration|placeholder|caret|accent|divide)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}(?:\/\d{1,3})?\b/g;
const rawHexRegex = /#[0-9a-fA-F]{3,8}\b/g;

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function lineNumberFromIndex(content, index) {
  return content.slice(0, index).split("\n").length;
}

async function collectFiles(directory) {
  const absoluteDirectory = path.join(root, directory);
  let files = [];

  const entries = await readdir(absoluteDirectory, { withFileTypes: true });
  for (const entry of entries) {
    const absolutePath = path.join(absoluteDirectory, entry.name);

    if (entry.isDirectory()) {
      files = files.concat(await collectFiles(path.join(directory, entry.name)));
      continue;
    }

    if (!entry.isFile()) {
      continue;
    }

    if (!fileExtensions.has(path.extname(entry.name))) {
      continue;
    }

    files.push(absolutePath);
  }

  return files;
}

function formatViolation(filePath, line, message) {
  const relative = toPosix(path.relative(root, filePath));
  return `${relative}:${line} ${message}`;
}

async function run() {
  const violations = [];

  for (const directory of targetDirectories) {
    const absoluteDirectory = path.join(root, directory);
    let directoryExists = false;

    try {
      directoryExists = (await stat(absoluteDirectory)).isDirectory();
    } catch {
      directoryExists = false;
    }

    if (!directoryExists) {
      continue;
    }

    const files = await collectFiles(directory);

    for (const filePath of files) {
      const content = await readFile(filePath, "utf8");

      for (const match of content.matchAll(disallowedPaletteRegex)) {
        const line = lineNumberFromIndex(content, match.index ?? 0);
        violations.push(
          formatViolation(
            filePath,
            line,
            `Disallowed Tailwind palette class \"${match[0]}\". Use MaasISO brand tokens.`
          )
        );
      }

      if (filePath !== allowedHexFile) {
        for (const match of content.matchAll(rawHexRegex)) {
          const line = lineNumberFromIndex(content, match.index ?? 0);
          violations.push(
            formatViolation(
              filePath,
              line,
              `Raw hex color \"${match[0]}\" is not allowed outside src/app/globals.css.`
            )
          );
        }
      }
    }
  }

  if (violations.length > 0) {
    console.error("MaasISO brand check failed. Fix the following violations:");
    for (const violation of violations) {
      console.error(`- ${violation}`);
    }
    process.exit(1);
  }

  console.log("MaasISO brand check passed.");
}

run().catch((error) => {
  console.error("Brand check crashed:", error);
  process.exit(1);
});
