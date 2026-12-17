(function (root) {
  "use strict";

  const Parser = root.ArbitrationLogParser;
  const OWNER_KEY = "arbi-analyzer-share-owner-v1";
  const MAX_BYTES = 1_500_000;
  const MAX_JSON = 16 * 1024 * 1024;
  const timestampFields = ["droneTimestamps", "droneDespawnTimestamps", "rewardTimestamps",
    "enemyTimestamps", "waveEnds", "waveCountdowns"];
  const writers = new Set();
  let owner;

  function check(ok) {
    if (!ok) throw new Error("Invalid shared report.");
  }

  function counts(input, pattern, limit) {
    const entries = Object.entries(input);
    check(entries.length <= limit && entries.every(([key, n]) =>
      pattern.test(key) && Number.isSafeInteger(n) && n >= 0 && n <= 1000000));
    return Object.fromEntries(entries);
  }

  // Allow only report measurements. Player labels come from the viewer's own log.
  function measurements(run) {
    const data = {};
    for (const key of ["startTime", "endTime", "activeDuration", "droneKills", "enemySpawns", "simCap"]) {
      check(Number.isFinite(run[key]) && run[key] >= 0);
      data[key] = run[key];
    }
    data.totalDuration = data.endTime - data.startTime;
    check(data.totalDuration > 0 && data.totalDuration <= 86400 && data.activeDuration <= data.totalDuration);
    for (const key of timestampFields) {
      const times = run[key];
      check(Array.isArray(times) && times.length <= (key === "rewardTimestamps" ? 1024 : 300000)
        && times.every(Number.isFinite));
      data[key] = times;
    }
    check(data.droneKills === data.droneTimestamps.length && data.enemySpawns === data.enemyTimestamps.length);
    if (Number.isSafeInteger(run.legacyEnemySpawns) && run.legacyEnemySpawns >= data.enemySpawns) {
      data.legacyEnemySpawns = run.legacyEnemySpawns;
    }
    data.lastReward = data.rewardTimestamps.at(-1) || 0;
    for (const [key, width, limit] of [["liveCounts", 3, 400000], ["pauseIntervals", 2, 5000]]) {
      const rows = run[key];
      check(Array.isArray(rows) && rows.length <= limit && rows.every(row =>
        Array.isArray(row) && row.length === width && row.every(Number.isFinite)));
      data[key] = rows;
    }
    const waves = Object.entries(run.waveStarts);
    check(waves.length <= 4096 && waves.every(([w, t]) => /^\d{1,4}$/.test(w) && Number.isFinite(t)));
    data.waveStarts = Object.fromEntries(waves);
    data.enemyTypes = counts(run.enemyTypes, /^[\w -]{1,120}$/, 512);
    const points = Object.values(run.spawnPoints);
    check(points.length <= 1500);
    data.spawnPoints = {};
    for (const { key, ident, count, x, y, z, waveCounts } of points) {
      check(typeof key === "string" && /^\/[\w/]{1,250}$/.test(key)
        && typeof ident === "string" && /^NpcSpawnPoint\d+$/i.test(ident)
        && key.endsWith("/" + ident) && Number.isSafeInteger(count) && count > 0
        && [x, y, z].every(n => n === null || Number.isFinite(n)));
      data.spawnPoints[key] = { key, ident, count, x, y, z, waveCounts: counts(waveCounts, /^\d{1,4}$/, 4096) };
    }
    if (Number.isInteger(run.blessedDroneKills)) {
      check(run.blessedDroneKills >= 0 && run.blessedDroneKills <= data.droneKills);
      data.blessedDroneKills = run.blessedDroneKills;
      if (Number.isFinite(run.resourceBlessingExpiresAt)) data.resourceBlessingExpiresAt = run.resourceBlessingExpiresAt;
    }
    if (run.resourceBlessingRefreshUnconfirmed) data.resourceBlessingRefreshUnconfirmed = true;
    return data;
  }

  async function encode(run, utc) {
    const json = JSON.stringify({ version: 1, utc, node: run.nodeKey,
      date: run.sourceDate.valueOf(), data: measurements(run) });
    check(json.length <= MAX_JSON);
    const compressed = new Blob([json]).stream().pipeThrough(new CompressionStream("gzip"));
    return new Response(compressed).arrayBuffer();
  }

  async function decode(client, bytes, utc) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    let size = 0;
    const limited = stream.pipeThrough(new TransformStream({
      transform(chunk, controller) {
        size += chunk.byteLength;
        check(size <= MAX_JSON);
        controller.enqueue(chunk);
      },
    }));
    const report = await new Response(limited).json();
    check(report.version === 1 && report.node === client.nodeKey && Number.isInteger(report.utc)
      && Math.abs(report.utc - utc) <= 15 && Number.isSafeInteger(report.date)
      && Math.abs(report.date - report.utc * 1000) <= 86400000);
    const data = measurements(report.data);
    const { nodeKey, node, planet, missionType, faction, tileset, levelPath, levelComponents,
      host, squadmates, roboticCompanions } = client;
    return Parser.calculateReport({
      nodeKey, node, planet, missionType, faction, tileset, levelPath, levelComponents,
      host, squadmates, roboticCompanions, ...data, sourceDate: new Date(report.date),
      sharedReport: true, isArbitration: true,
    });
  }

  // The lookup capability is one-way derived from the AES key, never the reverse.
  async function capability(secret) {
    const token = await crypto.subtle.digest("SHA-256", secret);
    const key = await crypto.subtle.importKey("raw", secret, "AES-GCM", false, ["encrypt", "decrypt"]);
    return { key, token };
  }

  function request(action, parts) {
    return fetch("/api/analyzer/share/" + action, {
      method: "POST", credentials: "omit", cache: "no-store", redirect: "error",
      referrerPolicy: "no-referrer", signal: AbortSignal.timeout(10000),
      body: new Blob(parts, { type: "application/octet-stream" }),
    });
  }

  function ownerToken(create) {
    try {
      const saved = JSON.parse(localStorage.getItem(OWNER_KEY));
      if (saved?.until > Date.now() && saved.bytes?.length === 32) owner = new Uint8Array(saved.bytes);
      else if (saved) {
        owner = null;
        localStorage.removeItem(OWNER_KEY);
      }
    } catch {}
    if (create && !owner) owner = crypto.getRandomValues(new Uint8Array(32));
    return owner;
  }

  async function publish(run, enabled) {
    if (run.clientOnly || run.sharedReport) return;
    const [match] = await Parser.matchKeys(run);
    if (!match || !enabled()) return;
    const { token, key } = await capability(match.secret);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, await encode(run, match.utc));
    check(iv.length + encrypted.byteLength <= MAX_BYTES);
    if (!enabled()) return;
    const bytes = ownerToken(true);
    try {
      localStorage.setItem(OWNER_KEY, JSON.stringify({ bytes: [...bytes], until: Date.now() + 3610000 }));
    } catch {}
    const pending = request("write", [token, bytes, iv, encrypted]);
    writers.add(pending);
    try {
      const response = await pending;
      if (!response.ok && response.status !== 409) throw new Error("Could not share this report.");
    } finally {
      writers.delete(pending);
    }
  }

  async function lookup(run, enabled) {
    if (!run.clientOnly) return null;
    for (const match of await Parser.matchKeys(run)) {
      const { token, key } = await capability(match.secret);
      if (!enabled()) return null;
      const response = await request("read", [token]);
      if (response.status === 404) continue;
      check(response.ok && response.headers.get("Content-Type") === "application/octet-stream");
      const bytes = new Uint8Array(await response.arrayBuffer());
      check(bytes.length >= 128 && bytes.length <= MAX_BYTES);
      const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12));
      if (enabled()) return decode(run, decrypted, match.utc);
    }
    return null;
  }

  async function revoke() {
    const bytes = ownerToken(false);
    if (!bytes) return;
    await Promise.allSettled([...writers]);
    const response = await request("revoke", [bytes]);
    if (!response.ok) throw new Error("Could not revoke existing shares.");
    owner = null;
    try { localStorage.removeItem(OWNER_KEY); } catch {}
  }

  root.ArbitrationClientShare = { publish, lookup, revoke };
})(globalThis);
