// The popup of a part that stands for something wrong: a hover opens it, and a click or a tap pins it, so its buttons can
// be pressed. It is a popover, drawn over everything, so no card or column clips it, and a click elsewhere or Esc closes
// it. The popup is the element right after its button.

/** How far the popup is from its button, and from the window's edges. */
const GAP_PX = 6;
const EDGE_PX = 8;

let shown: HTMLElement | undefined;

/** It is placed in the window, so it would stay behind when the page scrolls. */
function hideShown(): void {
    shown?.togglePopover(false);
}

function popupOf(button: HTMLElement): HTMLElement {
    return button.nextElementSibling as HTMLElement;
}

/** Under its button, or over it where the window has no room below. */
function show(button: HTMLElement): void {
    const popup = popupOf(button);
    popup.togglePopover(true);
    const at = button.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = popup;
    const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - EDGE_PX);
    const below = at.bottom + GAP_PX;
    popup.style.left = `${Math.max(left, EDGE_PX)}px`;
    popup.style.top = `${below + height <= window.innerHeight - EDGE_PX ? below : Math.max(at.top - GAP_PX - height, EDGE_PX)}px`;
    shown = popup;
    window.addEventListener("scroll", hideShown, true);
}

export function enterPopup(event: PointerEvent): void {
    const button = event.currentTarget as HTMLButtonElement;
    // Makes the button the popup's own, so the browser doesn't take a press on it for one outside the popup.
    button.popoverTargetElement = popupOf(button);
    if (event.pointerType === "mouse" && !button.classList.contains("open")) show(button);
}

export function leavePopup(event: PointerEvent): void {
    const button = event.currentTarget as HTMLButtonElement;
    if (event.pointerType === "mouse" && !button.classList.contains("open")) popupOf(button).togglePopover(false);
}

/** Pins the popup, or closes a pinned one, in place of the browser's own toggle, which would close one opened by hover. */
export function pinPopup(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const button = event.currentTarget as HTMLButtonElement;
    if (button.classList.toggle("open")) show(button);
    else popupOf(button).togglePopover(false);
}

/** However the popup closes, it is no longer pinned. */
export function closingPopup(event: Event): void {
    if ((event as ToggleEvent).newState !== "closed") return;
    const popup = event.currentTarget as HTMLElement;
    popup.previousElementSibling?.classList.remove("open");
    if (shown === popup) {
        shown = undefined;
        window.removeEventListener("scroll", hideShown, true);
    }
}
