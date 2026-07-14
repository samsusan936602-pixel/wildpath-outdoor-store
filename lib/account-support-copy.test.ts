import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));

const walkTsx = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return walkTsx(path);
    return entry.isFile() && entry.name.endsWith(".tsx") && !entry.name.includes(".test.")
      ? [path]
      : [];
  });

const customerSources = [
  ...walkTsx(join(projectRoot, "app", "account")),
  ...walkTsx(join(projectRoot, "app", "customer-service")),
  ...walkTsx(join(projectRoot, "components")),
  join(projectRoot, "app", "policies", "policy-content.ts"),
  join(projectRoot, "lib", "account.ts"),
  join(projectRoot, "lib", "support.ts"),
  join(projectRoot, "lib", "orders.ts")
];

const readSource = (path: string) =>
  readFileSync(path, "utf8");

const visibleStringAttribute = new Set([
  "alt",
  "aria-label",
  "description",
  "placeholder",
  "title"
]);

const extractCustomerText = (path: string) => {
  const source = readSource(path);
  const sourceFile = ts.createSourceFile(
    path,
    source,
    ts.ScriptTarget.Latest,
    true,
    path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const values: string[] = [];

  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) {
      values.push(node.text);
    } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const parent = node.parent;
      const isModulePath =
        (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent)) &&
        parent.moduleSpecifier === node;
      const isPropertyName =
        (ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent)) &&
        parent.name === node;
      const isHiddenJsxAttribute = ts.isJsxAttribute(parent) &&
        (!ts.isIdentifier(parent.name) || !visibleStringAttribute.has(parent.name.text));

      if (!isModulePath && !isPropertyName && !isHiddenJsxAttribute) values.push(node.text);
    } else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      values.push(node.text);
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return values.join("\n").toLowerCase();
};

const phrasePattern = (phrase: string) => {
  const escaped = phrase
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`, "u");
};

test("account and support customer copy excludes internal-state language", () => {
  const forbiddenPhrases = [
    "demo",
    "simulation",
    "simulated",
    "mock data",
    "sample data",
    "test data",
    "placeholder",
    "staging",
    "coming later",
    "will be published",
    "not available"
  ];

  assert.ok(customerSources.every((path) => !path.includes(".test.")), "test files must not be scanned");
  assert.doesNotMatch("demonstrate", phrasePattern("demo"));
  assert.match("demo storefront", phrasePattern("demo"));
  for (const path of customerSources) {
    const customerText = extractCustomerText(path);
    for (const phrase of forbiddenPhrases) {
      assert.doesNotMatch(
        customerText,
        phrasePattern(phrase),
        `${path} contains forbidden customer phrase: ${phrase}`
      );
    }
  }
});

test("account and support styling exposes the responsive accessibility contract", () => {
  const css = readSource(join(projectRoot, "app", "globals.css"));
  const requiredSelectors = [
    ".account-shell",
    ".account-card",
    ".account-dashboard",
    ".account-order-row",
    ".order-progress",
    ".support-layout",
    ".support-form",
    ".support-history",
    ".attachment-list",
    ".status-badge",
    ".field-error",
    ".account-entry-initials",
    ".account-checkbox"
  ];

  for (const selector of requiredSelectors) {
    assert.ok(css.includes(selector), `missing required selector: ${selector}`);
  }
  assert.match(css, /:focus-visible/);
  assert.match(css, /\.account-checkbox\s*\{[\s\S]*?min-height:\s*44px/);
  assert.match(css, /@media\s*\(max-width:\s*1000px\)/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
});
