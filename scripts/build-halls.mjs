#!/usr/bin/env node
// Build public zero-PII dist/halls.json and dist/index.html from guild.config.yaml for GitHub Pages.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function formatLevelLabel(code) {
  return String(code || "").replace(/^L([0-5])$/i, "Level $1");
}

function scanOutsideQuotes(text, onUnquoted) {
  let quote = null;
  let atScalarStart = true;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\" && quote === '"') {
        i += 1;
        continue;
      }
      if (quote === "'" && ch === "'" && text[i + 1] === "'") {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if ((ch === '"' || ch === "'") && atScalarStart) {
      quote = ch;
      atScalarStart = false;
      continue;
    }
    const result = onUnquoted(ch, i);
    if (result !== undefined) return result;
    if (
      (ch === ":" && /\s/.test(text[i + 1] ?? "")) ||
      ch === "," ||
      ch === "[" ||
      ch === "{" ||
      (ch === "-" && i === 0 && /\s/.test(text[i + 1] ?? ""))
    ) {
      atScalarStart = true;
    } else if (!/\s/.test(ch)) {
      atScalarStart = false;
    }
  }
  return undefined;
}

function stripUnquotedComment(line) {
  const text = line.trimStart();
  const cut = scanOutsideQuotes(text, (ch, i) =>
    ch === "#" && (i === 0 || /\s/.test(text[i - 1])) ? i : undefined,
  );
  return (cut === undefined ? text : text.slice(0, cut)).trim();
}

function splitOutsideQuotes(text, delimiter = ",") {
  const parts = [];
  let start = 0;
  scanOutsideQuotes(text, (ch, i) => {
    if (ch === delimiter) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
    return undefined;
  });
  parts.push(text.slice(start));
  return parts;
}

function unquote(raw) {
  const s = raw.trim();
  if (s.length >= 2 && s.startsWith('"') && s.endsWith('"')) {
    return s.slice(1, -1);
  }
  if (s.length >= 2 && s.startsWith("'") && s.endsWith("'")) {
    return s.slice(1, -1).replaceAll("''", "'");
  }
  return s;
}

function parseFlowMap(inner) {
  const obj = {};
  for (const part of splitOutsideQuotes(inner, ",")) {
    const idx = part.indexOf(":");
    if (idx === -1) continue;
    obj[part.slice(0, idx).trim()] = unquote(part.slice(idx + 1));
  }
  return obj;
}

export function parseGuildConfig(text) {
  const config = { tiers: [], regions: [], adventures: [] };
  let section = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = stripUnquotedComment(rawLine);
    if (!line) continue;
    if (/^[a-z_]+:$/.test(line)) {
      section = line.slice(0, -1);
      continue;
    }
    if (line.startsWith("- ") && section) {
      if (!Array.isArray(config[section])) config[section] = [];
      const val = line.slice(2).trim();
      if (val.startsWith("{") && val.endsWith("}")) {
        config[section].push(parseFlowMap(val.slice(1, -1)));
      } else {
        config[section].push(unquote(val));
      }
      continue;
    }
    const sep = line.indexOf(":");
    if (sep !== -1) {
      section = null;
      config[line.slice(0, sep).trim()] = unquote(line.slice(sep + 1));
    }
  }
  return config;
}

const REGION_META = {
  "photon-mountain": {
    title: "Photon Mountain",
    cities: ["Boulder", "Golden", "Arvada", "Denver"],
    summary: "Boulder, Golden, Arvada, and Denver quantum, photonics, and software founders.",
  },
  "fluxon-ridge": {
    title: "Fluxon Ridge",
    cities: ["Colorado Springs", "Fountain"],
    summary: "Colorado Springs and Fountain aerospace, defense, and orbital systems builders.",
  },
  "plasma-prairie": {
    title: "Plasma Prairie",
    cities: ["Fort Collins", "Loveland", "Windsor", "Greeley"],
    summary: "Fort Collins, Loveland, Windsor, and Greeley clean-energy, hardware, and deep-tech builders.",
  },
  "neuron-basin": {
    title: "Neuron Basin",
    cities: ["Aurora", "Glendale", "Cherry Hills Village"],
    summary: "Aurora, Glendale, and Cherry Hills Village biotech, health, and life sciences founders.",
  },
  "graviton-upland": {
    title: "Graviton Upland",
    cities: ["Centennial", "Lone Tree", "Greenwood Village"],
    summary: "Centennial, Lone Tree, and Greenwood Village aviation and autonomous systems hub.",
  },
  "therma-mesa": {
    title: "Therma Mesa",
    cities: ["Durango", "Bayfield", "Ignacio"],
    summary: "Durango, Bayfield, and Ignacio geothermal, rural tech, and Southwest Colorado builders.",
  },
  "zeolite-plateau": {
    title: "Zeolite Plateau",
    cities: ["Grand Junction", "Fruita", "Palisade"],
    summary: "Grand Junction, Fruita, and Palisade Western Slope founders and builders.",
  },
};

export function buildHalls(root = ROOT) {
  const cfg = parseGuildConfig(readFileSync(join(root, "guild.config.yaml"), "utf8"));
  const primaryDomain =
    typeof cfg.primary_domain === "string" && cfg.primary_domain.trim()
      ? cfg.primary_domain.trim()
      : "guild.coloradostartups.org";
  const primaryOrigin = `https://${primaryDomain}`;

  const levelHalls = cfg.tiers.map((t, index) => {
    if (!t || typeof t !== "object") {
      throw new Error(`Invalid tier entry at index ${index}`);
    }
    for (const key of ["code", "name", "hall", "band"]) {
      if (typeof t[key] !== "string" || !t[key].trim()) {
        throw new Error(`Missing required tier field "${key}" at index ${index}`);
      }
    }
    return {
      slug: t.hall,
      title: `${formatLevelLabel(t.code)} ${t.name} (${t.band})`,
      category: "level",
      tier_code: t.code,
      band: t.band,
      region_id: null,
      url: `${primaryOrigin}/halls/${t.hall}`,
      sort_order: 10 + index,
    };
  });

  const regionHalls = cfg.regions.map((id, index) => {
    const meta = REGION_META[id];
    if (!meta) throw new Error(`Unknown region in guild.config.yaml: ${id}`);
    return {
      slug: id,
      title: meta.title,
      category: "region",
      tier_code: null,
      region_id: id,
      cities: meta.cities,
      summary: meta.summary,
      url: `${primaryOrigin}/halls/${id}`,
      sort_order: 20 + index,
    };
  });

  const guildHalls = [
    {
      slug: "quest-board",
      title: "Quest Board and Build Logs",
      category: "guild",
      tier_code: null,
      region_id: null,
      url: `${primaryOrigin}/halls/quest-board`,
      sort_order: 30,
    },
    {
      slug: "tavern",
      title: "Guild Tavern and Introductions",
      category: "guild",
      tier_code: null,
      region_id: null,
      url: `${primaryOrigin}/halls/tavern`,
      sort_order: 31,
    },
  ];

  const payload = {
    schema: "colorado-startups.guild.halls/v1",
    community_name: cfg.community_name,
    primary_domain: primaryDomain,
    site_url: primaryOrigin,
    main_site_url: cfg.main_site_url,
    co_brand_line: cfg.co_brand_line,
    decision_ref: cfg.decision_ref,
    adventures: cfg.adventures,
    tiers: cfg.tiers,
    halls: [...levelHalls, ...regionHalls, ...guildHalls],
  };

  const outDir = join(root, "dist");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "halls.json"), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  writeFileSync(
    join(outDir, "index.html"),
    [
      "<!doctype html>",
      '<html lang="en"><head><meta charset="utf-8"><title>Colorado Startups Guild Feed</title></head>',
      "<body><h1>Colorado Startups Guild Public Feed</h1>",
      `<p>Public hall and tier metadata for <a href="${primaryOrigin}">${primaryDomain}</a> (zero PII).</p>`,
      '<ul><li><a href="./halls.json">halls.json</a></li></ul>',
      "</body></html>",
      "",
    ].join("\n"),
    "utf8",
  );
  return payload;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const payload = buildHalls(ROOT);
  console.log(`Built dist/halls.json (${payload.halls.length} public halls, ${payload.tiers.length} tiers).`);
}
