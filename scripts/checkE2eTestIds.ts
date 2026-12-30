import * as fs from "node:fs";
import * as path from "node:path";

const rootDir = path.resolve(__dirname, "..");
const pageObjectsDir = path.join(rootDir, "apps/e2e-tests/page-objects");

type Template = { id: string; packageName: string; e2eSuite: boolean };

const manifest: { templates: Template[] } = JSON.parse(
  fs.readFileSync(path.join(rootDir, "templates/manifest.json"), "utf8"),
);

const dynamicIds: Record<string, string[]> = {
  "listing-filter-": ["listing-filter-${"],
  "listing-filter-manufacturer": ["listing-filter-${"],
  "notification-element-success": [
    "notification-element-${",
    'type: "success"',
  ],
  "notification-element-danger": ["notification-element-${", 'type: "danger"'],
  "checkout-pi-first-name-input": [
    "${testIdPrefix}-first-name-input",
    'testIdPrefix = "checkout-pi"',
  ],
  "checkout-pi-last-name-input": [
    "${testIdPrefix}-last-name-input",
    'testIdPrefix = "checkout-pi"',
  ],
  "checkout-pi-street-address-input": [
    "${testIdPrefix}-street-address-input",
    'testIdPrefix = "checkout-pi"',
  ],
  "checkout-pi-zip-code-input": [
    "${testIdPrefix}-zip-code-input",
    'testIdPrefix = "checkout-pi"',
  ],
  "checkout-pi-city-input": [
    "${testIdPrefix}-city-input",
    'testIdPrefix = "checkout-pi"',
  ],
};

const optionalIds = new Set([
  "registration-email-confirmation-input",
  "registration-password-confirmation-input",
  "registration-birthday-day-select",
  "registration-birthday-month-select",
  "registration-birthday-year-select",
  "registration-data-protection-checkbox",
  "registration-form-error",
  "checkout-t&c-checkbox-tos",
  "checkout-t&c-checkbox-revocation",
  "checkout-t&c-checkbox-data-protection",
]);

const knownGaps: Record<string, string[]> = {
  "react-starter-template": [
    "reset-password-success-message",
    "account-newsletter-section",
  ],
};

const skippedDirs = new Set([
  "node_modules",
  ".nuxt",
  ".next",
  ".output",
  "dist",
  ".turbo",
  "coverage",
]);
const sourceFile = /\.(vue|tsx?|jsx?|mjs)$/;
const skippedFile = /\.(test|spec|fixture)\.[jt]sx?$|\.d\.ts$/;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return skippedDirs.has(entry.name) ? [] : sourceFiles(file);
    }
    return sourceFile.test(entry.name) && !skippedFile.test(entry.name)
      ? [file]
      : [];
  });
}

function pageObjectIds(): Set<string> {
  const ids = new Set<string>();
  for (const file of sourceFiles(pageObjectsDir)) {
    const text = fs.readFileSync(file, "utf8");
    for (const match of text.matchAll(
      /getByTestId\(\s*["'`]([^"'`$]+)["'`]\s*,?\s*\)|data-testid\^?=["']([^"']+)["']/g,
    )) {
      ids.add(match[1] ?? match[2]);
    }
  }
  return ids;
}

const workspacePackages = new Map<string, string>([
  ...fs
    .readdirSync(path.join(rootDir, "packages"))
    .map((dir) => path.join(rootDir, "packages", dir))
    .filter((dir) => fs.existsSync(path.join(dir, "package.json")))
    .map(
      (dir) =>
        [
          JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"))
            .name as string,
          dir,
        ] as const,
    ),
  ...manifest.templates.map(
    (template) =>
      [
        template.packageName,
        path.join(rootDir, "templates", template.id),
      ] as const,
  ),
]);

function sourceDirs(dir: string, seen = new Set<string>()): Set<string> {
  if (seen.has(dir)) return seen;
  seen.add(dir);
  const pkg = JSON.parse(
    fs.readFileSync(path.join(dir, "package.json"), "utf8"),
  );
  for (const name of Object.keys({
    ...pkg.dependencies,
    ...pkg.devDependencies,
  })) {
    const linked = workspacePackages.get(name);
    if (linked) sourceDirs(linked, seen);
  }
  return seen;
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function rendersId(source: string, id: string): boolean {
  if (dynamicIds[id]?.every((fragment) => source.includes(fragment))) {
    return true;
  }
  const literal = `["'\`]${escape(id)}["'\`]`;
  return new RegExp(
    id.includes("-") ? literal : `data-testid\\s*=\\s*\\{?\\s*${literal}`,
  ).test(source);
}

const ids = [...pageObjectIds()].sort();
const templates = manifest.templates.filter((template) => template.e2eSuite);
const problems: string[] = [];

for (const template of templates) {
  const dirs = sourceDirs(path.join(rootDir, "templates", template.id));
  const source = [...dirs]
    .flatMap(sourceFiles)
    .map((file) => fs.readFileSync(file, "utf8"))
    .join("\n");
  for (const id of ids) {
    if (optionalIds.has(id)) continue;
    const gap = knownGaps[template.id]?.includes(id) ?? false;
    if (rendersId(source, id) === gap) {
      problems.push(
        gap
          ? `${template.id} renders data-testid="${id}"; remove it from knownGaps`
          : `${template.id} does not render data-testid="${id}"`,
      );
    }
  }
}

for (const id of [
  ...Object.keys(dynamicIds),
  ...optionalIds,
  ...Object.values(knownGaps).flat(),
]) {
  if (!ids.includes(id)) {
    problems.push(
      `"${id}" is listed in this script but no page object uses it`,
    );
  }
}

if (problems.length) {
  console.error("scripts/checkE2eTestIds.ts found problems:\n");
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(
    "\nRestore the test id in the template, or update apps/e2e-tests/page-objects.",
  );
  process.exit(1);
}

console.log(
  `${templates.map((template) => template.id).join(", ")} render every required test id of the ${ids.length} the e2e page objects use.`,
);
