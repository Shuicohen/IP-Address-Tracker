const dns = require("node:dns").promises;

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
}

function visitorIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers["x-real-ip"] || "";
}

async function resolveTarget(query, req) {
  const raw = decodeURIComponent(String(query || "")).trim();
  if (!raw || raw === "undefined" || raw === "me") {
    return visitorIp(req);
  }
  const ipv4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
  const ipv6 = raw.includes(":");
  if (ipv4.test(raw) || ipv6) return raw;
  try {
    const { address } = await dns.lookup(raw);
    return address;
  } catch {
    return raw;
  }
}

function mapIpwho(data) {
  const timezone =
    (data.timezone && (data.timezone.utc || data.timezone.id)) || "";
  return {
    ip: data.ip,
    isp: data.connection?.isp || data.isp || "",
    location: {
      city: data.city || "",
      region: data.region || data.region_code || "",
      timezone,
      lat: data.latitude,
      lng: data.longitude,
    },
  };
}

module.exports = async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  try {
    const target = await resolveTarget(req.query.ip, req);
    const url = target
      ? `https://ipwho.is/${encodeURIComponent(target)}`
      : "https://ipwho.is/";
    const response = await fetch(url);
    const data = await response.json();
    if (!data || data.success === false) {
      res.status(502).json({ error: "Failed to fetch IP details" });
      return;
    }
    res.status(200).json(mapIpwho(data));
  } catch (error) {
    console.error("IP lookup failed:", error.message);
    res.status(500).json({ error: "Failed to fetch IP details" });
  }
};
