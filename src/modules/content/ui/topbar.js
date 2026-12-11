// Topbar UI component for search interface

import { gsap } from "gsap";
import { gcxConsole } from "../../shared/utils.js";
import {
  TOPBAR_WRAP,
  TOPBAR_INPUT,
  TOPBAR_ID,
  EXPANDED_CLASS,
  SVG_NS,
  ICON_PATH_DATA,
  RELOAD_ICON_PATH_DATA,
  SETTINGS_ICON_PATH_DATA,
  ERROR_ICON_PATHS,
  ERROR_ICON_COLOR,
  PLACEHOLDER_DEFAULT,
  STYLE_ID,
  STYLE_PATH,
} from "../constants.js";
import { getExtensionURL } from "../utils.js";

export let topbarInput = null;
const REFRESH_MENU_HOVER_DELAY_MS = 250;
const TOPBAR_HOST_ID = `${TOPBAR_ID}-host`;
const CLASSROOM_MAIN_SELECTORS = [
  "main",
  '[role="main"]',
  "[data-main-content]",
  ".YVvGBb",
  ".T4LgNb",
];

function applyMotionStyle(element, state) {
  if (!element?.style) return;
  const x = Number.isFinite(state.x) ? state.x : 0;
  const y = Number.isFinite(state.y) ? state.y : 0;
  const scale = Number.isFinite(state.scale) ? state.scale : 1;
  const opacity = Number.isFinite(state.opacity) ? state.opacity : 1;
  element.style.opacity = String(opacity);
  element.style.visibility = opacity <= 0 ? "hidden" : "visible";
  element.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
}

function createMotionState(element, initialState) {
  const state = {
    x: 0,
    y: 0,
    scale: 1,
    opacity: 1,
    ...initialState,
  };
  applyMotionStyle(element, state);
  return state;
}

function animateMotion(element, state, nextState) {
  gsap.to(state, {
    ...nextState,
    onUpdate: () => applyMotionStyle(element, state),
  });
}

export function ensureStyles() {
  try {
    const href = getExtensionURL(STYLE_PATH);
    const existing = document.getElementById(STYLE_ID);
    if (existing) {
      const current =
        existing instanceof HTMLLinkElement
          ? existing.getAttribute("href")
          : existing instanceof HTMLStyleElement
            ? existing.dataset.origin
            : null;
      if (current === href) return;
      existing.remove();
    }

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.dataset.origin = href;
    style.textContent = "/* [GCX] topbar styles loading... */";
    document.head.appendChild(style);

    fetch(href)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        return response.text();
      })
      .then((css) => {
        style.textContent = css;
      })
      .catch((error) => {
        gcxConsole.debug("[GCX] Stylesheet load failed (non-critical):", error.message || error);
      });
  } catch {
    gcxConsole.debug("[GCX] Cannot load styles (non-critical), UI will still work");
  }
}

export function setTopbarPlaceholder(text) {
  if (!topbarInput) {
    topbarInput = document.querySelector(`.${TOPBAR_INPUT}`);
  }
  if (topbarInput) {
    topbarInput.placeholder = text;
    if (text === "同期に失敗しました") {
      topbarInput.classList.add("is-error");
    } else {
      topbarInput.classList.remove("is-error");
    }
  }
}

function ensureSVG() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.classList.add("icon-svg");
  svg.setAttribute("viewBox", "0 0 512 512");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("aria-hidden", "true");

  ICON_PATH_DATA.forEach((d) => {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "currentColor");
    svg.appendChild(path);
  });

  return svg;
}

function ensureReloadSVG() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.classList.add("icon-svg", "reload-icon");
  svg.setAttribute("viewBox", "0 0 512 512");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", RELOAD_ICON_PATH_DATA);
  path.setAttribute("fill", "currentColor");
  svg.appendChild(path);
  return svg;
}

function ensureSettingsSVG() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.classList.add("icon-svg", "settings-icon");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", SETTINGS_ICON_PATH_DATA);
  path.setAttribute("fill", "currentColor");
  svg.appendChild(path);
  return svg;
}

function ensureErrorSVG() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.classList.add("error-icon-svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("aria-hidden", "true");
  ERROR_ICON_PATHS.forEach((d) => {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", ERROR_ICON_COLOR);
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
  });
  return svg;
}

function closeSettingsPanel(panel) {
  if (!panel || panel.hidden) return;
  const state = createMotionState(panel, { opacity: 1, y: 0, scale: 1 });
  animateMotion(panel, state, {
    opacity: 0,
    y: -6,
    scale: 0.98,
    duration: 0.16,
    ease: "power2.in",
    onComplete: () => {
      panel.hidden = true;
    },
  });
}

function openSettingsPanel(panel) {
  if (!panel) return;
  panel.hidden = false;
  const state = createMotionState(panel, { opacity: 0, y: -8, scale: 0.98 });
  animateMotion(panel, state, {
    opacity: 1,
    y: 0,
    scale: 1,
    duration: 0.24,
    ease: "back.out(1.4)",
  });
}

function createSettingsPanel() {
  const panel = document.createElement("section");
  panel.classList.add("gcx-settings-panel");
  panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Classroom Finder 設定");

  const header = document.createElement("div");
  header.classList.add("gcx-settings-header");

  const title = document.createElement("strong");
  title.textContent = "設定";

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.classList.add("gcx-settings-close");
  closeButton.setAttribute("aria-label", "設定を閉じる");
  closeButton.textContent = "×";
  closeButton.addEventListener("click", () => closeSettingsPanel(panel));

  header.append(title, closeButton);

  const userSection = document.createElement("div");
  userSection.classList.add("gcx-settings-section");
  userSection.innerHTML = `
    <span class="gcx-settings-kicker">User</span>
    <p>アカウントごとのClassroom API認証をここから管理します。</p>
  `;

  const developerSection = document.createElement("div");
  developerSection.classList.add("gcx-settings-section");
  developerSection.innerHTML = `
    <span class="gcx-settings-kicker">Developer</span>
    <p>同期状態や認証状態の確認項目をここに追加します。</p>
  `;

  panel.append(header, userSection, developerSection);
  return panel;
}

function createRefreshMenuRow({ className, label, help, icon, ariaLabel }) {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("gcx-refresh-menu-row", className);
  button.setAttribute("aria-label", ariaLabel);

  const iconWrap = document.createElement("span");
  iconWrap.classList.add("gcx-refresh-menu-icon");
  iconWrap.appendChild(icon);

  const copy = document.createElement("span");
  copy.classList.add("gcx-refresh-menu-copy");

  const labelNode = document.createElement("span");
  labelNode.classList.add("gcx-refresh-menu-label");
  labelNode.textContent = label;

  const helpNode = document.createElement("span");
  helpNode.classList.add("gcx-refresh-menu-help");
  helpNode.textContent = help;

  copy.append(labelNode, helpNode);
  button.append(iconWrap, copy);
  return button;
}

function createRefreshActionMenu(refreshBtn) {
  const actionWrap = document.createElement("div");
  actionWrap.classList.add("gcx-refresh-action-wrap");

  const refreshMenu = document.createElement("div");
  refreshMenu.classList.add("gcx-refresh-menu");
  refreshMenu.setAttribute("aria-hidden", "true");

  const settingsRow = createRefreshMenuRow({
    className: "gcx-refresh-menu-settings",
    label: "検索設定",
    help: "APIモードとデータ管理",
    icon: ensureSettingsSVG(),
    ariaLabel: "設定を開く",
  });

  const header = document.createElement("div");
  header.classList.add("gcx-refresh-menu-header");
  const headerTitle = document.createElement("span");
  headerTitle.classList.add("gcx-refresh-menu-title");
  headerTitle.textContent = "検索データ";
  const statusChip = document.createElement("span");
  statusChip.classList.add("gcx-refresh-menu-chip");
  statusChip.textContent = "最新";
  header.append(headerTitle, statusChip);

  const refreshAction = createRefreshMenuRow({
    className: "gcx-refresh-menu-sync",
    label: "再同期する",
    help: "課題と投稿を更新",
    icon: ensureReloadSVG(),
    ariaLabel: "検索データを再同期する",
  });

  const errorRow = document.createElement("div");
  errorRow.classList.add("gcx-refresh-menu-error");
  errorRow.setAttribute("role", "status");
  const errorIcon = document.createElement("span");
  errorIcon.classList.add("gcx-refresh-menu-error-icon");
  errorIcon.appendChild(ensureErrorSVG());
  const errorText = document.createElement("span");
  errorText.textContent = "更新に失敗しました";
  errorRow.append(errorIcon, errorText);

  const settingsPanel = createSettingsPanel();
  refreshMenu.append(header, refreshAction, settingsRow, errorRow);
  actionWrap.append(refreshBtn, refreshMenu, settingsPanel);

  let hoverTimerId = null;
  let closeTimerId = null;
  let isMenuOpen = false;
  const menuMotion = createMotionState(refreshMenu, {
    opacity: 0,
    y: -6,
    scale: 0.98,
  });

  const openMenu = () => {
    if (isMenuOpen) return;
    isMenuOpen = true;
    actionWrap.classList.add("is-refresh-menu-open");
    refreshMenu.setAttribute("aria-hidden", "false");
    animateMotion(refreshMenu, menuMotion, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.2,
      ease: "power2.out",
    });
  };

  const closeMenu = () => {
    if (hoverTimerId) {
      clearTimeout(hoverTimerId);
      hoverTimerId = null;
    }
    if (closeTimerId) {
      clearTimeout(closeTimerId);
      closeTimerId = null;
    }
    if (!isMenuOpen || !settingsPanel.hidden) return;
    isMenuOpen = false;
    actionWrap.classList.remove("is-refresh-menu-open");
    refreshMenu.setAttribute("aria-hidden", "true");
    animateMotion(refreshMenu, menuMotion, {
      opacity: 0,
      y: -6,
      scale: 0.98,
      duration: 0.14,
      ease: "power2.in",
    });
  };

  const scheduleCloseMenu = () => {
    if (hoverTimerId) {
      clearTimeout(hoverTimerId);
      hoverTimerId = null;
    }
    if (closeTimerId) clearTimeout(closeTimerId);
    closeTimerId = window.setTimeout(closeMenu, 180);
  };

  actionWrap.addEventListener("pointerenter", () => {
    if (hoverTimerId) clearTimeout(hoverTimerId);
    if (closeTimerId) {
      clearTimeout(closeTimerId);
      closeTimerId = null;
    }
    hoverTimerId = window.setTimeout(openMenu, REFRESH_MENU_HOVER_DELAY_MS);
  });
  actionWrap.addEventListener("pointerleave", scheduleCloseMenu);
  actionWrap.addEventListener("focusin", openMenu);
  actionWrap.addEventListener("focusout", (event) => {
    if (event.relatedTarget && actionWrap.contains(event.relatedTarget)) {
      return;
    }
    closeSettingsPanel(settingsPanel);
    closeMenu();
  });
  actionWrap.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSettingsPanel(settingsPanel);
      closeMenu();
    }
  });

  settingsRow.addEventListener("click", (event) => {
    event.stopPropagation();
    openSettingsPanel(settingsPanel);
  });
  refreshAction.addEventListener("click", (event) => {
    event.stopPropagation();
    refreshBtn.click();
  });

  return actionWrap;
}

function ensureSuggestionsStructure(container) {
  if (!container) return null;
  let wrap = container.querySelector(".suggestions-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.classList.add("suggestions-wrap");
    container.appendChild(wrap);
  }
  let list = wrap.querySelector("ul");
  if (!list) {
    list = document.createElement("ul");
    list.classList.add("suggestions-ul");
    wrap.appendChild(list);
  }
  return list;
}

function clearSuggestions(container) {
  if (!container) return;
  container.classList.remove("has-results");
  const list = container.querySelector(".suggestions-ul");
  if (list) {
    list.replaceChildren();
  }
}

function isUsableClassroomHostCandidate(element) {
  if (!element || element.id === TOPBAR_ID || element.id === TOPBAR_HOST_ID) {
    return false;
  }
  const currentTopbar = document.getElementById(TOPBAR_ID);
  if (currentTopbar && typeof currentTopbar.contains === "function" && currentTopbar.contains(element)) {
    return false;
  }

  const rect =
    typeof element.getBoundingClientRect === "function"
      ? element.getBoundingClientRect()
      : { width: 1, height: 1 };
  if (rect.width <= 0 || rect.height <= 0) {
    return false;
  }

  if (typeof window !== "undefined" && typeof window.getComputedStyle === "function") {
    const style = window.getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") {
      return false;
    }
  }

  return true;
}

function findClassroomSearchHostAnchor() {
  if (!document.body) return null;

  for (const selector of CLASSROOM_MAIN_SELECTORS) {
    let candidate = null;
    try {
      candidate = document.querySelector(selector);
    } catch {
      continue;
    }
    if (isUsableClassroomHostCandidate(candidate)) {
      return {
        parent: candidate,
        before: candidate.firstElementChild || null,
        placement: "main-start",
      };
    }
  }

  return {
    parent: document.body,
    before: document.body.firstElementChild || null,
    placement: "body-fallback",
  };
}

export function ensureTopbarHost() {
  const anchor = findClassroomSearchHostAnchor();
  if (!anchor?.parent) return null;

  let host = document.getElementById(TOPBAR_HOST_ID);
  if (!host) {
    host = document.createElement("div");
    host.id = TOPBAR_HOST_ID;
    host.classList.add("gcx-topbar-host");
  }

  host.dataset.placement = anchor.placement;
  host.classList.toggle("is-body-fallback", anchor.placement === "body-fallback");

  const isAlreadyPlaced =
    host.parentNode === anchor.parent && (anchor.before === host || host.nextSibling === anchor.before);
  if (!isAlreadyPlaced) {
    anchor.parent.insertBefore(host, anchor.before);
  }

  return host;
}

export class TopbarFocusController {
  constructor(wrapElement, inputElement, suggestionsElement) {
    this.wrap = wrapElement;
    this.input = inputElement;
    this.suggestions = suggestionsElement;
  }

  open() {
    this.wrap.classList.add(EXPANDED_CLASS);
  }

  close(options = {}) {
    this.wrap.classList.remove(EXPANDED_CLASS);
    clearSuggestions(this.suggestions);
    if (options.blur && this.input === document.activeElement) {
      this.input.blur();
    }
  }

  handleFocusOut(event) {
    const nextTarget = event.relatedTarget;
    if (nextTarget && this.wrap.contains(nextTarget)) {
      return;
    }

    const active = document.activeElement;
    if (active && this.wrap.contains(active)) {
      return;
    }

    this.close();
  }
}

export function createTopbar(handlers) {
  const wrap = document.createElement("div");
  wrap.classList.add(TOPBAR_WRAP);
  wrap.setAttribute("role", "search");
  wrap.setAttribute("aria-label", "クイック検索");
  const icon = ensureSVG();

  const field = document.createElement("div");
  field.classList.add("svg-input-wrap");

  const input = document.createElement("input");
  input.type = "search";
  input.classList.add(TOPBAR_INPUT);
  input.placeholder = PLACEHOLDER_DEFAULT;
  input.setAttribute("role", "searchbox");
  input.autocapitalize = "off";
  input.autocomplete = "off";
  input.spellcheck = false;
  topbarInput = input;

  const stop = (e) => e.stopPropagation();
  [
    "click",
    "mousedown",
    "mouseup",
    "pointerdown",
    "pointerup",
    "touchstart",
    "touchend",
    "touchmove",
    "keydown",
    "keypress",
    "keyup",
  ].forEach((t) => input.addEventListener(t, stop, { passive: true }));

  const suggestions = document.createElement("div");
  suggestions.classList.add("gcx-suggestions");
  suggestions.setAttribute("aria-live", "polite");
  ensureSuggestionsStructure(suggestions);

  const focusController = new TopbarFocusController(wrap, input, suggestions);
  input.addEventListener("focus", () => {
    focusController.open();

    const value = input.value.trim();
    if (value && handlers.onInputFocus) {
      handlers.onInputFocus(value);
    }
  });
  wrap.addEventListener(
    "focusout",
    (event) => {
      focusController.handleFocusOut(event);
    },
    true,
  );
  input.addEventListener("input", (e) => {
    if (handlers.onSearchInput) {
      handlers.onSearchInput(e);
    }
  });

  const handleOutsidePointerDown = (event) => {
    if (!wrap.contains(event.target)) {
      focusController.close({ blur: true });
    }
  };
  document.addEventListener("pointerdown", handleOutsidePointerDown, true);

  field.appendChild(icon);
  field.appendChild(input);
  field.appendChild(suggestions);
  wrap.appendChild(field);

  const refreshBtn = document.createElement("button");
  refreshBtn.type = "button";
  refreshBtn.classList.add("gcx-refresh-btn");
  refreshBtn.setAttribute("aria-label", "更新");
  refreshBtn.prepend(ensureReloadSVG());
  const errorTag = document.createElement("span");
  errorTag.classList.add("error-tag");
  errorTag.appendChild(ensureErrorSVG());
  errorTag.setAttribute("aria-hidden", "true");
  refreshBtn.append(errorTag);
  [
    "click",
    "mousedown",
    "mouseup",
    "pointerdown",
    "pointerup",
    "touchstart",
    "touchend",
    "keydown",
    "keyup",
  ].forEach((t) => refreshBtn.addEventListener(t, stop, { passive: true }));

  refreshBtn.addEventListener("click", async () => {
    if (handlers.onRefreshClick) {
      try {
        refreshBtn.disabled = true;
        refreshBtn.classList.add("is-spinning");
        await handlers.onRefreshClick();
      } catch (err) {
        gcxConsole.warn("[GCX] manual sync failed", err);
        if (handlers.flashRefreshError) {
          handlers.flashRefreshError(err);
        }
      } finally {
        refreshBtn.classList.remove("is-spinning");
        refreshBtn.disabled = false;
      }
    }
  });

  if (suggestions.parentNode === field) {
    field.removeChild(suggestions);
  }
  field.appendChild(createRefreshActionMenu(refreshBtn));
  field.appendChild(suggestions);

  return wrap;
}

export function ensureTopbar(handlers) {
  ensureStyles();
  if (!document.body) return null;

  let topbar = document.getElementById(TOPBAR_ID);
  const host = ensureTopbarHost();
  if (!host) return topbar;

  if (!topbar) {
    topbar = createTopbar(handlers);
    topbar.id = TOPBAR_ID;
  }
  if (topbar.parentNode !== host) {
    host.replaceChildren(topbar);
  }
  return topbar;
}
