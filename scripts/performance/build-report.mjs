import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

const graphFile = process.argv[2];
if (!graphFile)
  throw new Error("Pass the JSONL exported by next analyze export");

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return files(path);
    return entry.isFile() ? [path] : [];
  });
}

function du(path) {
  return (
    Number(
      execFileSync("du", ["-sk", path], { encoding: "utf8" }).split(/\s/)[0],
    ) * 1024
  );
}

const trackedBlobs = execFileSync("git", ["ls-tree", "-rlz", "HEAD"], {
  encoding: "utf8",
})
  .split("\0")
  .flatMap((row) => {
    const match = row.match(/^\d+ blob \S+\s+(\d+)\t/);
    return match ? [Number(match[1])] : [];
  });

const publicAssets = {};
for (const file of files("public")) {
  const type = extname(file) || "other";
  const group = (publicAssets[type] ??= { files: 0, bytes: 0 });
  group.files++;
  group.bytes += statSync(file).size;
}

const clientChunks = files(".next/static")
  .filter((path) => /\.(js|css)$/.test(path))
  .map((path) => {
    const contents = readFileSync(path);
    return {
      path,
      raw: contents.length,
      gzip: gzipSync(contents).length,
      brotli: brotliCompressSync(contents).length,
    };
  });
const totals = Object.fromEntries(
  ["js", "css"].map((extension) => {
    const chunks = clientChunks.filter(({ path }) =>
      path.endsWith(`.${extension}`),
    );
    return [
      extension,
      Object.fromEntries([
        ["files", chunks.length],
        ...["raw", "gzip", "brotli"].map((key) => [
          key,
          chunks.reduce((total, chunk) => total + chunk[key], 0),
        ]),
      ]),
    ];
  }),
);

const graph = readFileSync(graphFile, "utf8")
  .trim()
  .split("\n")
  .map(JSON.parse);
const routeNames = graph
  .filter(({ type }) => type === "route")
  .map(({ route }) => route);
const routes = Object.fromEntries(
  routeNames.map((route) => {
    const groups = graph.filter(
      (entry) => entry.type === "group" && entry.route === route,
    );
    const outputs = graph.filter(
      (entry) => entry.type === "output" && entry.route === route,
    );
    const client = outputs.filter(({ filename }) =>
      /\[client-fs\]|\/\.next\/static\//.test(filename),
    );
    const first = new Set(
      groups
        .filter(({ kind }) => kind === "bootstrap")
        .flatMap(({ outputs }) => outputs),
    );
    return [
      route,
      {
        bootstrapAssets: [...first].filter((asset) =>
          /\.(js|css)$/.test(asset),
        ),
        otherClientAssets: [
          ...new Set(client.map(({ filename }) => filename)),
        ].filter((asset) => /\.(js|css)$/.test(asset) && !first.has(asset)),
        appModules: [
          ...new Set(
            client
              .flatMap(({ modules }) => modules)
              .filter((name) => name.startsWith("[project]/src/")),
          ),
        ].sort(),
      },
    ];
  }),
);

const catalogParts = [
  ...new Map(
    graph
      .filter(
        (entry) =>
          entry.type === "part" &&
          entry.filename.startsWith("[client-fs]") &&
          /\/src\/features\/(catalog|quiz)\/(editorial\/|mock-catalog\.|quiz-catalog\.)/.test(
            entry.source_path,
          ),
      )
      .map(({ filename, source_path, size, compressed_size }) => [
        `${filename}:${source_path}`,
        { filename, source: source_path, size, compressed_size },
      ]),
  ).values(),
];
const folders = [
  ".",
  "node_modules",
  ".next/static",
  ".next/server",
  ".next/cache",
];
const allocatedDiskBytes = Object.fromEntries(
  folders.map((path) => [path, du(path)]),
);
console.log(
  JSON.stringify(
    {
      revision: execFileSync("git", ["rev-parse", "HEAD"], {
        encoding: "utf8",
      }).trim(),
      node: process.version,
      allocatedDiskBytes,
      trackedBlobs: {
        files: trackedBlobs.length,
        bytes: trackedBlobs.reduce((sum, size) => sum + size, 0),
      },
      publicAssets,
      totals,
      clientChunks,
      catalogParts,
      routes,
    },
    null,
    2,
  ),
);
