import { isRepo } from "github-url-detection";
import { browser } from "wxt/browser";

const menuIDs = {
  vscode: "remote::vscode",
  cursor: "remote::cursor",
};

const menus = [
  {
    id: menuIDs.vscode,
    title: "Open with VS Code",
    remoteUrl: "vscode://ms-vscode.remote-repositories/open?url=%s",
  },
  {
    id: menuIDs.cursor,
    title: "Open with Cursor",
    remoteUrl: "cursor://ms-vscode.remote-repositories/open?url=%s",
  },
];

// gets the URL of the active tab, if any
async function resolveActiveTabUri() {
  const tabs = await browser.tabs.query({ active: true, currentWindow: true });
  const uri = tabs[0]?.url;
  return uri ? new URL(uri) : null;
}

// create the context menu item for opening in editors
function createContextMenu() {
  for (const menu of menus) {
    browser.contextMenus.create({
      id: menu.id,
      title: menu.title,
      contexts: ["action"],
      enabled: false,
    });
  }
}

// update the context menus based on the active tab's URL
async function updateContextMenu() {
  const url = await resolveActiveTabUri();
  // exit if there's no active tab or URL
  if (!url) return;

  // update the context menu
  const enabled = isRepo(url);
  for (const menu of menus) {
    browser.contextMenus.update(menu.id, {
      enabled,
      onclick: () => {
        if (!url || !enabled) return;
        const remoteURL = menu.remoteUrl.replace("%s", url.href);
        browser.tabs.update({ url: remoteURL });
      },
    });
  }
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(createContextMenu);
  browser.tabs.onActivated.addListener(updateContextMenu);
  browser.tabs.onUpdated.addListener(updateContextMenu);
});
