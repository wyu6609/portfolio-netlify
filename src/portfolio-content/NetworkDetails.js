import { useEffect, useRef, useState } from "react";
import { Box, Button, Card } from "@mui/material";
import Computer from "@mui/icons-material/ComputerRounded";
import Location from "@mui/icons-material/MyLocationRounded";
import Public from "@mui/icons-material/PublicRounded";
import Speed from "@mui/icons-material/SpeedRounded";
import useWeather from "../dashboard/Weather";

const ipify = "https://api.ipify.org?format=json";

function systemName() {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Mac/.test(ua)) return "macOS";
  if (/X11|Linux/.test(ua)) return "Linux";
  return "Unknown";
}

function browserName() {
  const ua = navigator.userAgent;
  if (/Firefox|FxiOS/.test(ua)) return "Mozilla Firefox";
  if (/SamsungBrowser/.test(ua)) return "Samsung Internet";
  if (/Opera|OPR/.test(ua)) return "Opera";
  if (/Trident/.test(ua)) return "Internet Explorer";
  if (/Edg/.test(ua)) return "Microsoft Edge";
  if (/Chrome|CriOS/.test(ua)) return "Google Chrome";
  if (/Safari/.test(ua)) return "Apple Safari";
  return "Unknown";
}

async function inspectDevice() {
  const details = {
    Browser: browserName(),
    "Operating system": systemName(),
    "Effective connection": navigator.connection?.effectiveType,
    "CPU cores": navigator.hardwareConcurrency,
    "Device memory": navigator.deviceMemory && navigator.deviceMemory + " GB",
    Screen: window.screen.width + " × " + window.screen.height + " px",
    "Color depth": window.screen.colorDepth + " bit",
  };
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    const debug = gl?.getExtension("WEBGL_debug_renderer_info");
    if (debug) {
      details["GPU vendor"] = gl.getParameter(debug.UNMASKED_VENDOR_WEBGL);
      details["GPU renderer"] = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    // Browsers may block hardware identification.
  }
  try {
    const devices = await navigator.mediaDevices?.enumerateDevices();
    if (devices) {
      const list = (kind, label) => devices.filter(d => d.kind === kind)
        .map((device, index) => device.label || label + " " + (index + 1)).join(", ") || "None listed";
      details["Audio input"] = list("audioinput", "Microphone");
      details["Audio output"] = list("audiooutput", "Speaker");
    }
  } catch {
    // Device enumeration can be unavailable without media permissions.
  }
  return details;
}

async function request(url, signal, options) {
  const response = await fetch(url, { cache: "no-store", signal, ...options });
  if (!response.ok) throw new Error("Check failed");
  return response;
}

async function publicNetwork(signal) {
  let data = {};
  try {
    const info = await (await request("https://ipapi.co/json/", signal)).json();
    if (info.ip && !info.error) data = info;
  } catch {
    // Fall back to an address-only lookup.
  }
  if (!data.ip || data.ip.includes(":")) {
    try {
      const ipv4 = await (await request("https://ipv4.icanhazip.com/", signal)).text();
      data.ip = ipv4.trim() || data.ip;
    } catch {
      const fallback = await request(ipify, signal).then(res => res.json()).catch(() => null);
      data.ip = fallback?.ip || data.ip;
    }
  }
  if (!data.ip) throw new Error("IP lookup unavailable");
  return {
    "Public IP": data.ip,
    Provider: [data.org, data.asn].filter(Boolean).join(" "),
    "VPN reported": typeof data.is_vpn === "boolean" ? (data.is_vpn ? "Yes" : "No") : undefined,
    "Approximate city": data.city,
    Region: data.region,
    Country: data.country_name,
    "Postal code": data.postal,
    Latitude: data.latitude?.toFixed?.(6),
    Longitude: data.longitude?.toFixed?.(6),
    "Time zone": data.timezone,
    Currency: data.currency,
  };
}

async function checkDNS(signal) {
  try {
    await request("https://dns.google/resolve?name=google.com&type=A", signal);
    return "Google DNS";
  } catch {
    await request("https://1.1.1.1/dns-query?name=example.com", signal, {
      headers: { Accept: "application/dns-json" },
    });
    return "Cloudflare DNS";
  }
}

async function networkDetails(signal) {
  const [address, dns, ipv6] = await Promise.all([
    publicNetwork(signal).catch(() => ({ "Public IP": "Unavailable" })),
    checkDNS(signal).catch(() => "Unconfirmed"),
    request("https://ipv6.icanhazip.com/", signal, { method: "HEAD" })
      .then(() => "Reachable").catch(() => "Unconfirmed"),
  ]);
  return { ...address, "DNS service reached": dns, "IPv6 endpoint": ipv6 };
}

function throughput(bytes, start) {
  const elapsed = performance.now() - start;
  return elapsed > 0 ? (bytes * 8 / elapsed / 1000).toFixed(2) + " Mbps" : "Unavailable";
}

// This existing 1 MiB sample measures a local blob read, not an internet download.
async function localRead(signal) {
  const sample = new Blob([new ArrayBuffer(1024 * 1024)]);
  const url = URL.createObjectURL(sample);
  try {
    const start = performance.now();
    await (await request(url, signal)).blob();
    return throughput(sample.size, start);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function measurements(signal) {
  const samples = [];
  const result = {};
  try {
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      await request(ipify, signal, { method: "HEAD" });
      samples.push(performance.now() - start);
    }
    const average = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    result["Average latency"] = average.toFixed(2) + " ms";
    result["Jitter (range)"] = (Math.max(...samples) - Math.min(...samples)).toFixed(2) + " ms";
    result["Response quality"] = average > 100 ? "Poor" : average > 50 ? "Fair" : average > 20 ? "Good" : "Excellent";
  } catch {
    result["Average latency"] = "Unavailable";
  }
  result["Local read"] = await localRead(signal).catch(() => "Unavailable");
  const sample = new Blob([new ArrayBuffer(512 * 1024)]);
  const start = performance.now();
  result["Upload estimate"] = await request("https://httpbin.org/post", signal, { method: "POST", body: sample })
    .then(() => throughput(sample.size, start)).catch(() => "Unavailable");
  return result;
}

function Details({ values }) {
  return (
    <Box component="dl" sx={{ m: 0, mt: 1, fontSize: 14 }}>
      {Object.entries(values).map(([label, value]) => (
        <Box key={label} sx={{
          display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr)",
          gap: 1.5, py: 1.3, borderTop: "1px solid var(--edge)", overflowWrap: "anywhere",
        }}>
          <dt>{label}</dt>
          <Box component="dd" sx={{ m: 0, color: "var(--ink)", fontWeight: 565, textAlign: "right" }}>
            {value || value === 0 ? value : "Unavailable"}
          </Box>
        </Box>
      ))}
    </Box>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <Card component="section" sx={{ px: { xs: 2.25, sm: 3 }, py: 2.5, minWidth: 0, color: "var(--muted)" }}>
      <Box component="h2" sx={{
        m: 0, mb: 1.5, display: "flex", alignItems: "center", gap: 1.25, color: "var(--ink)",
        fontSize: 21, fontWeight: 670, letterSpacing: "-.04em",
      }}>
        <Icon sx={{ color: "var(--active)" }} />{title}
      </Box>
      {children}
    </Card>
  );
}

function TestPanel({ run, label, busyLabel, btnSound, children, ...props }) {
  const [busy, setBusy] = useState(false);
  const [details, setDetails] = useState(null);
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);

  async function start() {
    btnSound();
    const task = new AbortController();
    controller.current = task;
    const timeout = setTimeout(() => task.abort(), 20000);
    setBusy(true);
    try {
      const results = await run(task.signal);
      setDetails(task.signal.aborted ? { Result: "Timed out. Please try again." } : results);
    } catch {
      setDetails({ Result: "Unavailable. Please try again." });
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  return (
    <Panel {...props}>
      <p>{children}</p>
      <Button variant="contained" disabled={busy} onClick={start}>{busy ? busyLabel : label}</Button>
      <div role="status" aria-busy={busy}>{details && <Details values={details} />}</div>
    </Panel>
  );
}

function LocationPanel({ btnSound }) {
  const { coords, reading, loading, locating, locationError, locate } = useWeather();
  const [requested, setRequested] = useState(false);
  const visible = requested && Boolean(coords);
  function toggleLocation() {
    btnSound();
    setRequested(!visible);
    if (!coords) locate();
  }
  return (
    <Panel title="Device location" icon={Location}>
      <p>Show coordinates from your browser. The weather widget uses rounded coordinates to look up your city.</p>
      {locate ? (
        <Button variant="contained" disabled={locating} aria-expanded={visible} onClick={toggleLocation}>
          {locating ? "Locating…" : visible ? "Hide my location" : "Show my location"}
        </Button>
      ) : <p>Location is unavailable in this browser.</p>}
      <div role="status">
        {requested && locationError && <p>Location unavailable. Check your browser permissions.</p>}
        {visible && <Details values={{
          City: loading ? "Checking…" : reading?.city,
          Latitude: coords.latitude.toFixed(6),
          Longitude: coords.longitude.toFixed(6),
          Accuracy: coords.accuracy.toFixed(2) + " m",
        }} />}
      </div>
    </Panel>
  );
}

export default function NetworkDetails({ btnSound }) {
  const [device, setDevice] = useState();
  useEffect(() => {
    inspectDevice().then(setDevice);
  }, []);

  return (
    <>
      <div className="work-intro">
        <h1 style={{ margin: 0 }}>Device diagnostics<span>.</span></h1>
      </div>
      <Box sx={{
        display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0,1fr))" },
        alignItems: "start", gap: 2.5, mt: 4, fontSize: 15,
        "& p": { m: 0, lineHeight: 1.6 },
        "& .MuiButton-root": {
          bgcolor: "var(--button-bg)", color: "var(--button-ink)",
          mt: 2, mb: 1, minHeight: 44, px: 2,
          "&:hover": { bgcolor: "var(--button-hover)" },
          "&:disabled": { bgcolor: "var(--edge)", color: "var(--muted)" },
        },
      }}>
        <Panel title="Browser & device" icon={Computer}>
          {device ? <Details values={device} /> : <p>Reading device details…</p>}
        </Panel>
        <Box sx={{ display: "grid", gap: 2.5, minWidth: 0 }}>
          <TestPanel title="IP & network" icon={Public} run={networkDetails} btnSound={btnSound}
            label="Check network" busyLabel="Checking…">
            Look up your public IP address, provider and approximate location. Check access to DNS and IPv6 services.
          </TestPanel>
          <TestPanel title="Performance" icon={Speed} run={measurements} btnSound={btnSound}
            label="Run tests" busyLabel="Testing…">
            Measure latency with ipify, read a local sample and upload 512 KB of blank test data to httpbin.
          </TestPanel>
          <LocationPanel btnSound={btnSound} />
        </Box>
      </Box>
    </>
  );
}
