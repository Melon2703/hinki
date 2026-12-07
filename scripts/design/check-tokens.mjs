import { readFileSync, readdirSync } from "node:fs";
import postcss from "postcss";

const exportPath = process.argv[2];
if (!exportPath) {
  console.error("Usage: pnpm check:design-tokens <figma-export.json|->");
  process.exit(1);
}
const stylesDirectory = new URL("../../src/app/", import.meta.url);
const css = readFileSync(new URL("design-tokens.css", stylesDirectory), "utf8");
const tokens = new Map();
const problems = [];
postcss.parse(css).walkDecls(/^--/, ({ prop, value }) => {
  if (tokens.has(prop)) problems.push(`${prop}: duplicate CSS token`);
  tokens.set(prop, value);
});

function matches(cssValue, type, value) {
  if (value?.alias)
    return cssValue === `var(--${value.alias.replaceAll("/", "-")})`;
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

const exportData = JSON.parse(
  readFileSync(exportPath === "-" ? 0 : exportPath, "utf8"),
);
const figma = Array.isArray(exportData) ? exportData : exportData.variables;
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
const textStyles = new Map(
  (exportData.textStyles ?? []).map((style) => [
    `--role-${style.name.split(" / ").at(-1).toLowerCase().replaceAll(" ", "-")}`,
    style,
  ]),
);
for (const file of readdirSync(stylesDirectory).filter((name) =>
  name.endsWith(".css"),
)) {
  const stylesheet = readFileSync(new URL(file, stylesDirectory), "utf8");
  for (const match of stylesheet.matchAll(/var\((--role-[\w-]+)/g)) {
    if (!tokens.has(match[1])) {
      problems.push(`${file}: undefined CSS text role ${match[1]}`);
    }
  }
}
const weights = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
let checkedRoles = 0;
for (const [key, style] of textStyles) {
  if (!tokens.has(key) && !tokens.has(`${key}-tracking`)) continue;
  const expected = `${weights[style.font.style]} ${style.size}px/${style.lineHeight.value}px var(--poppins)`;
  const tracking = `${Number(style.tracking.value.toFixed(5))}px`;
  if (
    style.font.family !== "Poppins" ||
    style.lineHeight.unit !== "PIXELS" ||
    (style.tracking.unit !== "PIXELS" && style.tracking.value !== 0) ||
    tokens.get(key) !== expected ||
    tokens.get(`${key}-tracking`) !== tracking
  ) {
    problems.push(`${key}: CSS font or tracking differs from Figma`);
  }
  mapped.add(key);
  mapped.add(`${key}-tracking`);
  checkedRoles++;
}
for (const { name, value } of figma) {
  if (value?.alias && !mapped.has(`--${value.alias.replaceAll("/", "-")}`)) {
    problems.push(`${name}: unknown Figma alias target ${value.alias}`);
  }
}
for (const key of tokens.keys()) {
  if (!mapped.has(key)) problems.push(`${key}: missing in Figma`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log(
    `Verified ${figma.length} Figma variables and ${checkedRoles} CSS text roles.`,
  );
}
