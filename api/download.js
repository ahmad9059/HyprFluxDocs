// Sends /download/latest to the ISO that is published on Cloudflare R2 right now.
// HyprFlux-ISO/scripts/upload-r2.sh writes latest.json after checking an upload.
const HOST = "https://dl.hyprflux.dev";

export default async function handler(req, res) {
  let latest;
  try {
    const response = await fetch(`${HOST}/latest.json`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    latest = await response.json();
    if (!/^v[\d.]+\/hyprflux-[\d.]+-x86_64\.iso$/.test(latest.path)) throw new Error("Invalid path");
  } catch (error) {
    console.error("Could not read latest.json:", error);
    res.setHeader("Cache-Control", "no-store");
    res.status(502).send("The latest ISO could not be looked up. Please try again, or use https://sourceforge.net/projects/hyprflux/files/");
    return;
  }

  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
  if (req.query.type === "json") {
    res.status(200).json(latest);
    return;
  }
  res.redirect(307, `${HOST}/${latest.path}${req.query.type === "sha256" ? ".sha256" : ""}`);
}
