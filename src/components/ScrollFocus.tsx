"use client";
import { useEffect } from "react";

// A region that scrolls sideways must be reachable by keyboard. Only regions that really overflow get a tab stop,
// so wide screens, where nothing overflows, keep a clean tab order. Labs add tables later, so this also watches for those.
export function ScrollFocus() {
  useEffect(() => {
    const mark = () => {
      document.querySelectorAll<HTMLElement>(".tablewrap, .tex-block").forEach((el) => {
        const overflow = el.scrollWidth > el.clientWidth + 1;
        if (overflow && !el.hasAttribute("tabindex")) {
          el.setAttribute("tabindex", "0");
          el.setAttribute("role", "group");
          el.setAttribute("aria-label", el.classList.contains("tex-block") ? "Equation, scrolls sideways" : "Table, scrolls sideways");
        } else if (!overflow && el.getAttribute("tabindex") === "0") {
          el.removeAttribute("tabindex"); el.removeAttribute("role"); el.removeAttribute("aria-label");
        }
      });
    };
    mark();
    const ro = new ResizeObserver(mark);
    ro.observe(document.body);
    const mo = new MutationObserver(mark);
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", mark);
    return () => { ro.disconnect(); mo.disconnect(); window.removeEventListener("resize", mark); };
  }, []);
  return null;
}
