import { readFileSync } from "node:fs";
import postcss from "postcss";

const exportPath = process.argv[2];
if (!exportPath) {
  console.error("Usage: pnpm check:design-tokens <figma-export.json|->");
  process.exit(1);
}
const css = readFileSync(
  new URL("../../src/app/design-tokens.css", import.meta.url),
  "utf8",
);
const tokens = new Map();
const problems = [];
postcss.parse(css).walkDecls(/^--/, ({ prop, value }) => {
  if (tokens.has(prop)) problems.push(`${prop}: duplicate CSS token`);
  tokens.set(prop, value);
});

function matches(cssValue, type, value) {
  if (type === "STRING") return cssValue === value;
  if (type === "FLOAT") {
    const numeric = cssValue.match(/^(-?[0-9]+(?:\.[0-9]+)?)(px|ms|rem)?$/);
    if (!numeric || typeof value !== "number") return false;
    const pixelsOrScalar = Number(numeric[1]) * (numeric[2] === "rem" ? 16 : 1);
    return Math.abs(pixelsOrScalar - value) < 0.0001;
  }
  if (
    type !== "COLOR" ||
    !/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(cssValue)
  ) {
    return false;
  }
  if (!value || typeof value !== "object") return false;
  let hex = cssValue.slice(1);
  if (hex.length <= 4) hex = [...hex].map((digit) => digit.repeat(2)).join("");
  if (hex.length === 6) hex += "ff";
  return ["r", "g", "b", "a"].every((channel, index) => {
    const actual = channel === "a" ? (value.a ?? 1) : value[channel];
    const expected = parseInt(hex.slice(index * 2, index * 2 + 2), 16) / 255;
    return Math.abs(actual - expected) < 0.0001;
  });
}

const figma = JSON.parse(
  readFileSync(exportPath === "-" ? 0 : exportPath, "utf8"),
);
if (!Array.isArray(figma) || figma.length === 0) {
  throw new Error(
    "Expected a non-empty array exported from Hinki — Foundations.",
  );
}
const mapped = new Set();
for (const { name, web, type, value } of figma) {
  const key = `--${name.replaceAll("/", "-")}`;
  if (mapped.has(key)) problems.push(`${key}: duplicate Figma token`);
  mapped.add(key);
  if (web !== `var(${key})`)
    problems.push(`${name}: invalid Figma Web syntax ${web}`);
  const cssValue = tokens.get(key);
  if (cssValue === undefined) problems.push(`${key}: missing in CSS`);
  else if (!matches(cssValue, type, value)) {
    problems.push(
      `${key}: CSS ${cssValue}, Figma ${type} ${JSON.stringify(value)}`,
    );
  }
}
for (const key of tokens.keys()) {
  if (!mapped.has(key)) problems.push(`${key}: missing in Figma`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Verified ${tokens.size} CSS and Figma tokens.`);
}
