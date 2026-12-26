(() => {
  "use strict";
  try {
    const prefs = JSON.parse(localStorage.getItem("sticky_notes_prefs_v2") || "{}");
    const allowed = new Set([
      "dark",
      "neon-blue",
      "cyber-emerald",
      "crimson-carbon",
      "rose-luxe",
      "lavender-dream",
      "peach-cream",
    ]);
    if (allowed.has(prefs.theme)) {
      document.documentElement.setAttribute("data-theme", prefs.theme);
    }
  } catch {}
})();
