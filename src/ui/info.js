import { t } from "../i18n.js";
import { esc } from "./dom.js";

// Explanations behind an ⓘ, as in indoor-log: on a computer a panel under the ⓘ on hover or focus (a click focuses
// it; a click elsewhere, Tab or Esc closes it), on a phone a sheet from the bottom headed by the card's title.

// The text laid out: the first line says what it is about; each "term: meaning" line after it becomes a row of a
// table; any other line a note under a rule.
export function infoBody(text) {
  const [intro, ...lines] = String(text).trim().split("\n");
  const rows = [];
  const notes = [];
  for (const line of lines) {
    const at = line.indexOf(": ");
    if (at < 0) notes.push(`<span class="tile-info-note">${esc(line)}</span>`);
    else rows.push(`<span class="tile-info-term">${esc(line.slice(0, at))}</span><span>${esc(line.slice(at + 2))}</span>`);
  }
  return `<span class="tile-info-intro">${esc(intro)}</span>${rows.length ? `<span class="tile-info-table">${rows.join("")}</span>` : ""}${notes.join("")}`;
}

// The ⓘ drawn, so the i sits exactly in the middle of its circle whatever the font.
const INFO_ICON = `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.1" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="4.8" r="1.05" fill="currentColor"/><path d="M8 7.3v4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;

// The ⓘ itself; opensRight when it sits at the left of the card (beside a field's label), so the panel stays inside.
export const infoTip = (text, { opensRight = false } = {}) =>
  text
    ? `<span class="tile-info${opensRight ? " opens-right" : ""}" tabindex="0" role="button" aria-label="${esc(`${t("infoOpen")}: ${String(text).replace(/\n/g, " ")}`)}">${INFO_ICON}<span class="tile-info-text" role="tooltip">${infoBody(text)}</span></span>`
    : "";

// A heading with its ⓘ at the right, in the card's top right corner.
export const tipHeading = (tag, title, text) => `<${tag} class="with-tip"><span>${esc(title)}</span>${infoTip(text)}</${tag}>`;

// A field's label with its ⓘ just after it.
export const tipLabel = (title, text, forId = "") =>
  `<div class="field-tip">${forId ? `<label class="field" for="${forId}">` : `<span class="field">`}${esc(title)}${forId ? "</label>" : "</span>"}${infoTip(text, { opensRight: true })}</div>`;

function sheet() {
  let dialog = document.getElementById("info-sheet");
  if (dialog) return dialog;
  dialog = document.createElement("dialog");
  dialog.id = "info-sheet";
  dialog.className = "info-sheet";
  dialog.setAttribute("aria-labelledby", "info-sheet-title");
  dialog.innerHTML = `<div class="info-sheet-head"><h2 id="info-sheet-title"></h2><button type="button" class="card-max" data-info-close>✕</button></div><div class="info-sheet-text"></div>`;
  // The close button and a tap on the backdrop, outside the sheet, close it; Esc closes a dialog by itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog || event.target.closest("[data-info-close]")) dialog.close();
  });
  document.body.append(dialog);
  return dialog;
}

const phone = () => matchMedia("(max-width: 640px)").matches;

export function setupInfo() {
  document.addEventListener("click", (event) => {
    const tip = event.target.closest(".tile-info");
    if (!tip) return;
    // Inside a summary or a label the ⓘ must not open the details or focus the field.
    event.preventDefault();
    event.stopPropagation();
    if (!phone()) return tip.focus();
    tip.blur();
    const box = tip.closest(".with-tip, .field-tip") ?? tip.parentElement;
    const title = [...box.childNodes].filter((n) => n !== tip).map((n) => n.textContent).join("").trim();
    const dialog = sheet();
    dialog.querySelector("#info-sheet-title").textContent = title;
    const close = dialog.querySelector("[data-info-close]");
    close.setAttribute("aria-label", t("infoClose"));
    close.title = t("infoClose");
    dialog.querySelector(".info-sheet-text").innerHTML = tip.querySelector(".tile-info-text").innerHTML;
    dialog.showModal();
  }, true);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.activeElement?.classList.contains("tile-info")) document.activeElement.blur();
    if ((event.key === "Enter" || event.key === " ") && document.activeElement?.classList.contains("tile-info") && phone()) {
      event.preventDefault();
      document.activeElement.click();
    }
  });
}
