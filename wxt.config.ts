import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  manifest: {
    name: "GitHub Remote Links",
    description: "Adds links to open current repo in editors",
    permissions: ["contextMenus", "tabs"],
  },
  suppressWarnings: {
    firefoxDataCollection: true,
  },
});
