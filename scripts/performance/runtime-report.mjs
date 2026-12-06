import { readFileSync } from "node:fs";

function layoutShift(entries) {
  if (!entries) return null;
  let max = 0;
  let first = 0;
  let previous = -Infinity;
  let total = 0;
  for (const { time, value } of entries.filter(
    (entry) => !entry.hadRecentInput,
  )) {
    if (time - previous >= 1000 || time - first >= 5000) {
      first = time;
      total = 0;
    }
    previous = time;
    total += value;
    max = Math.max(max, total);
  }
  return max;
}

function summarize(snap) {
  const { observations, resources, navigation, dpr } = snap;
  const maximumEventTiming = new Map();
  for (const { interactionId, duration } of observations.event ?? []) {
    if (interactionId) {
      maximumEventTiming.set(
        interactionId,
        Math.max(duration, maximumEventTiming.get(interactionId) ?? 0),
      );
    }
  }
  const byInitiator = {};
  for (const timing of resources) {
    const group = (byInitiator[timing.initiator] ??= {
      entries: 0,
      transferBytes: 0,
      encodedBytes: 0,
    });
    group.entries++;
    group.transferBytes += timing.transferBytes;
    group.encodedBytes += timing.encodedBytes;
  }
  return {
    dpr,
    navigation,
    lcpMs: observations["largest-contentful-paint"]?.at(-1)?.time ?? null,
    cls: layoutShift(observations["layout-shift"]),
    maxObservedInteractionMs: maximumEventTiming.size
      ? Math.max(...maximumEventTiming.values())
      : null,
    sampledInteractions: maximumEventTiming.size,
    longTasks: observations.longtask?.length ?? null,
    longTaskTimeMs:
      observations.longtask?.reduce((sum, { duration }) => sum + duration, 0) ??
      null,
    byInitiator,
    resourceTransferBytes: resources.reduce(
      (sum, { transferBytes }) => sum + transferBytes,
      0,
    ),
  };
}
const files = process.argv.slice(2);
if (files.length === 0)
  throw new Error("Supply the baseline JSON attachments from Playwright");
console.log(
  JSON.stringify(
    files.map((file) => {
      const { snapshots, network, ...record } = JSON.parse(
        readFileSync(file, "utf8"),
      );
      const requests = {};
      for (const { phase, type, rsc, prefetch, status, failure } of network) {
        const group = (requests[phase] ??= {
          requests: 0,
          rsc: 0,
          prefetch: 0,
          failed: 0,
          types: {},
          statuses: {},
        });
        group.requests++;
        group.rsc += Number(rsc);
        group.prefetch += Number(prefetch);
        group.failed += Number(Boolean(failure));
        group.types[type] = (group.types[type] ?? 0) + 1;
        if (status) group.statuses[status] = (group.statuses[status] ?? 0) + 1;
      }
      const lastSnapshotByDocument = new Map(
        Object.values(snapshots).map((snapshot) => [
          snapshot.timeOrigin,
          snapshot,
        ]),
      );
      const observedDocumentAndResourceBytes = [
        ...lastSnapshotByDocument.values(),
      ].reduce(
        (sum, snapshot) =>
          sum +
          (snapshot.navigation?.transferBytes ?? 0) +
          snapshot.resources.reduce(
            (bytes, resource) => bytes + resource.transferBytes,
            0,
          ),
        0,
      );
      return {
        ...record,
        observedDocumentAndResourceBytes,
        snapshots: Object.fromEntries(
          Object.entries(snapshots).map(([name, snap]) => [
            name,
            summarize(snap),
          ]),
        ),
        requests,
      };
    }),
    null,
    2,
  ),
);
