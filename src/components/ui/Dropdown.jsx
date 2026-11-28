import { useEffect, useId, useRef, useState } from "react";

/**
 * Viewport-aware Popover Dropdown (button-revealing-a-panel pattern).
 * Uses the native Popover API (`popover="auto"`) with CSS Anchor Positioning
 * and a bounding-rect fallback for browsers without `position-area`.
 */
export function Dropdown({
  trigger,
  align = "end",
  widthClass = "w-56",
  children,
  className = "",
}) {
  const id = useId();
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Conditionally load popover polyfill only when native support is missing
    if (typeof HTMLElement !== "undefined" && !Object.hasOwn(HTMLElement.prototype, "popover")) {
      import("@oddbird/popover-polyfill").catch(() => {});
    }
  }, []);

  useEffect(() => {
    const panel = panelRef.current;
    const triggerEl = triggerRef.current;
    if (!panel || !triggerEl) return;

    const positionFallback = () => {
      if (typeof CSS !== "undefined" && CSS.supports("position-area", "block-end")) return;
      const tr = triggerEl.getBoundingClientRect();
      const pr = panel.getBoundingClientRect();
      const pad = 8;
      let top = tr.bottom + 6;
      if (top + pr.height > window.innerHeight - pad && tr.top - pr.height - 6 > pad) {
        top = tr.top - pr.height - 6;
      }
      let left = align === "end" ? tr.right - pr.width : tr.left;
      left = Math.max(pad, Math.min(left, window.innerWidth - pr.width - pad));
      panel.style.position = "fixed";
      panel.style.margin = "0";
      panel.style.inset = "auto";
      panel.style.top = `${top}px`;
      panel.style.left = `${left}px`;
    };

    const onToggle = (e) => {
      const isNowOpen = e.newState === "open";
      setOpen(isNowOpen);
      if (isNowOpen) {
        requestAnimationFrame(positionFallback);
      }
    };

    panel.addEventListener("toggle", onToggle);
    return () => panel.removeEventListener("toggle", onToggle);
  }, [align]);

  const close = () => {
    try {
      panelRef.current?.hidePopover?.();
    } catch {
      // ignore
    }
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <div
        ref={triggerRef}
        className="inline-flex"
        onClick={() => {
          const panel = panelRef.current;
          if (!panel) return;
          if (typeof panel.togglePopover === "function") {
            panel.togglePopover();
          } else {
            setOpen((v) => !v);
          }
        }}
      >
        {typeof trigger === "function" ? trigger({ open, popoverId: id }) : trigger}
      </div>

      <div
        ref={panelRef}
        id={id}
        popover="auto"
        className={`anchored-dropdown ${widthClass} rounded-xl border border-[#E2E8F0] bg-white p-1.5 text-sm text-[#0F172A] shadow-lg`}
        onClick={(e) => {
          if (e.target.closest("[data-dropdown-close='true']")) close();
        }}
      >
        {typeof children === "function" ? children({ close }) : children}
      </div>
    </div>
  );
}

export function DropdownItem({ icon = null, danger = false, onClick, children, className = "", ...props }) {
  return (
    <button
      type="button"
      data-dropdown-close="true"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
        danger
          ? "text-[#DC2626] hover:bg-[#FEF2F2]"
          : "text-[#0F172A] hover:bg-[#F8FAFC]"
      } ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0 text-[#64748B]" aria-hidden="true">{icon}</span>}
      <span className="flex-1 truncate">{children}</span>
    </button>
  );
}

export function DropdownDivider() {
  return <div className="my-1 border-t border-[#E2E8F0]" />;
}

export default Dropdown;
