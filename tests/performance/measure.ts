import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import type { Page, Request, TestInfo } from "@playwright/test";

export async function measure(page: Page, info: TestInfo, chromium: boolean) {
  const throttle = info.project.metadata.throttle === true;
  const cdp = chromium ? await page.context().newCDPSession(page) : null;
  if (throttle && cdp) {
    // Apply latency to loopback as well as transfer shaping to the browser.
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (1600 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
      connectionType: "cellular4g",
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }

  const traceEvents: Array<{
    name: string;
    ts: number;
    dur?: number;
    tid: number;
    pid: number;
  }> = [];
  if (cdp) {
    cdp.on("Tracing.dataCollected", ({ value }) => {
      // Chromium sends numeric trace fields although CDP types this payload as strings.
      for (const event of value) {
        const record: Record<string, unknown> = event;
        const { name, ts, dur, pid, tid } = record;
        if (
          typeof name === "string" &&
          typeof ts === "number" &&
          typeof pid === "number" &&
          typeof tid === "number"
        ) {
          traceEvents.push({
            ...event,
            name,
            ts,
            pid,
            tid,
            dur: typeof dur === "number" ? dur : undefined,
          });
        }
      }
    });
    await cdp.send("Tracing.start", {
      categories:
        "devtools.timeline,disabled-by-default-devtools.timeline.frame,blink.user_timing,toplevel",
      transferMode: "ReportEvents",
    });
  }

  const navigation: string[] = [];
  const errors: string[] = [];
  const network: Array<{
    phase: string;
    path: string;
    type: string;
    rsc: boolean;
    prefetch: boolean;
    status?: number;
    failure?: string;
  }> = [];
  let phase = "setup";
  const requests = new Map<Request, (typeof network)[number]>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    const headers = request.headers();
    const rsc = url.searchParams.has("_rsc") || headers.rsc === "1";
    url.searchParams.delete("_rsc");
    const entry = {
      phase,
      path: url.pathname + url.search,
      type: request.resourceType(),
      rsc,
      prefetch: Boolean(
        headers["next-router-prefetch"] ||
        headers["next-router-segment-prefetch"],
      ),
    };
    network.push(entry);
    requests.set(request, entry);
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      navigation.push(phase);
    }
  });
  page.on("response", (response) => {
    const request = requests.get(response.request());
    if (request) request.status = response.status();
  });
  page.on("requestfailed", (request) => {
    const entry = requests.get(request);
    if (entry) entry.failure = request.failure()?.errorText;
  });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type()))
      errors.push(message.text());
  });

  await page.addInitScript(() => {
    const supported = PerformanceObserver.supportedEntryTypes;
    const entries: Record<
      string,
      {
        time: number;
        duration: number;
        value?: number;
        interactionId?: number;
        hadRecentInput?: boolean;
      }[]
    > = {};
    for (const type of [
      "largest-contentful-paint",
      "layout-shift",
      "event",
      "longtask",
    ]) {
      if (!supported.includes(type)) continue;
      entries[type] = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const details = entry.toJSON();
          entries[type].push({
            time: entry.startTime,
            duration: entry.duration,
            value: details.value,
            interactionId: details.interactionId,
            hadRecentInput: details.hadRecentInput,
          });
        }
      }).observe({
        type,
        buffered: true,
        ...(type === "event" ? { durationThreshold: 16 } : {}),
      });
    }
    Object.assign(window, { hinkiPerformance: entries });
    performance.setResourceTimingBufferSize(2000);
    performance.mark("hinki:document-start");
  });

  async function readPage() {
    return page.evaluate(() => {
      const nav = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming;
      const resources = performance.getEntriesByType(
        "resource",
      ) as PerformanceResourceTiming[];
      const observations = window as typeof window & {
        hinkiPerformance?: Record<string, unknown[]>;
      };
      return {
        url: location.pathname + location.search,
        timeOrigin: performance.timeOrigin,
        time: performance.now(),
        dpr: devicePixelRatio,
        supported: PerformanceObserver.supportedEntryTypes,
        navigation: nav
          ? {
              ttfbMs: nav.responseStart,
              domContentLoadedMs: nav.domContentLoadedEventEnd,
              loadMs: nav.loadEventEnd,
              transferBytes: nav.transferSize,
            }
          : null,
        resources: resources.map((entry) => {
          const url = new URL(entry.name);
          url.searchParams.delete("_rsc");
          return {
            url: url.pathname + url.search,
            initiator: entry.initiatorType,
            startMs: entry.startTime,
            durationMs: entry.duration,
            transferBytes: entry.transferSize,
            encodedBytes: entry.encodedBodySize,
          };
        }),
        observations: observations.hinkiPerformance,
      };
    });
  }

  const steps: {
    name: string;
    startMs?: number;
    endMs?: number;
    driverMs: number;
  }[] = [];
  const snapshots: Record<string, Awaited<ReturnType<typeof readPage>>> = {};
  async function step(name: string, action: () => Promise<unknown>) {
    phase = name;
    const startMs = await page.evaluate(
      (label) => performance.mark(label).startTime,
      `hinki:start:${name}`,
    );
    const started = Date.now();
    try {
      await action();
    } finally {
      const endMs = await page.evaluate(
        (label) => performance.mark(label).startTime,
        `hinki:end:${name}`,
      );
      steps.push({ name, startMs, endMs, driverMs: Date.now() - started });
    }
  }

  function snapshot(name: string) {
    return readPage().then((value) => {
      snapshots[name] = value;
    });
  }

  async function finish() {
    if (cdp) {
      const complete = new Promise<void>((resolve) =>
        cdp.once("Tracing.tracingComplete", () => resolve()),
      );
      await cdp.send("Tracing.end");
      await complete;
    }
    const timing = steps.map(({ name }) => {
      let start = traceEvents.find(
        (event) => event.name === `hinki:start:${name}`,
      );
      const end = traceEvents.find(
        (event) => event.name === `hinki:end:${name}`,
      );
      if (end && (name === "cold home" || name === "warm home")) {
        start = traceEvents
          .filter(
            (event) =>
              event.name === "hinki:document-start" &&
              event.pid === end.pid &&
              event.ts < end.ts,
          )
          .at(-1);
      }
      if (!start || !end || start.pid !== end.pid) return { name, trace: null };
      const all = traceEvents.filter(
        (event) => event.ts >= start.ts && event.ts < end.ts,
      );
      const main = all.filter(
        (event) => event.tid === end.tid && event.pid === end.pid,
      );
      const durations = (names: string[]) =>
        main
          .filter(({ name }) => names.includes(name))
          .reduce((sum, event) => sum + (event.dur ?? 0), 0) / 1000;
      return {
        name,
        trace: {
          scriptEventMs: durations([
            "EvaluateScript",
            "FunctionCall",
            "RunMicrotasks",
          ]),
          styleMs: durations(["UpdateLayoutTree"]),
          layoutMs: durations(["Layout"]),
          paintMs: durations(["Paint"]),
          longRunTasks: main.filter(
            (event) => event.name === "RunTask" && (event.dur ?? 0) >= 50_000,
          ).length,
          droppedFrameEvents: all.filter(
            (event) => event.name === "DroppedFrame",
          ).length,
          drawFrameEvents: all.filter((event) => event.name === "DrawFrame")
            .length,
        },
      };
    });
    // Preserve artifacts for the command-line reporter as well as report viewers.
    if (cdp) {
      const path = info.outputPath("chromium-trace.json.gz");
      writeFileSync(path, gzipSync(JSON.stringify({ traceEvents })));
      await info.attach("chromium-trace.json.gz", {
        path,
        contentType: "application/gzip",
      });
    }
    const path = info.outputPath("baseline.json");
    writeFileSync(
      path,
      JSON.stringify(
        {
          revision: execFileSync("git", ["rev-parse", "HEAD"], {
            encoding: "utf8",
          }).trim(),
          buildId: readFileSync(".next/BUILD_ID", "utf8").trim(),
          environment: {
            platform: process.platform,
            arch: process.arch,
            node: process.version,
          },
          profile: info.project.name,
          throttle,
          browser: page.context().browser()?.version(),
          viewport: page.viewportSize(),
          snapshots,
          steps,
          timing,
          network,
          navigation,
          errors,
        },
        null,
        2,
      ),
    );
    await info.attach("baseline.json", {
      path,
      contentType: "application/json",
    });
  }

  return { step, snapshot, finish, navigation, errors, cdp };
}
