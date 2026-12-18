/**
 * WHIMSY & WOE
 * Shared keyboard accessibility navigation.
 */

const KeyboardNavigation = (() => {
  let container = null;
  let controls = [];
  let buttons = [];
  let signature = "";

  let keyboardMode = false;
  let currentScreen = "";
  const rememberedFocus = new Map();

  function rememberFocus() {
    const index = buttons.indexOf(document.activeElement);

    if (index >= 0 && currentScreen && controls[index]) {
      rememberedFocus.set(
        currentScreen,
        controls[index].id
      );
    }
  }

  let heldControl = null;

  function releaseHold() {
    heldControl = null;
  }

  function isHolding(id) {
    return heldControl?.id === id &&
           heldControl.element === document.activeElement &&
           heldControl.element.isConnected &&
           document.hasFocus();
  }


  function initialize() {
    if (container) return;

    container = document.createElement("div");
    container.id = "ww-keyboard-navigation";
    container.setAttribute("role", "group");
    container.setAttribute("aria-label", "Game navigation");

    document.body.appendChild(container);

    document.addEventListener("keydown", event => {
      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.isComposing
      ) {
        keyboardMode = true;
      }
    }, true);

    document.addEventListener("pointerdown", () => {
      keyboardMode = false;
      rememberFocus();
      releaseHold();

      if (buttons.includes(document.activeElement)) {
        document.activeElement.blur();
      }
    }, true);

    document.addEventListener("keyup", event => {
      if (heldControl?.key === event.key.toLowerCase()) {
        releaseHold();
      }
    }, true);

    window.addEventListener("blur", releaseHold);
    document.addEventListener("visibilitychange", releaseHold);


    container.addEventListener("keydown", event => {
      if (event.key === "Tab") {
        event.stopPropagation();
      }
    });

    const style = document.createElement("style");

    style.textContent = `
      .ww-keyboard-control {
        position: fixed;
        background: transparent;
        color: transparent;
        border: 3px solid transparent;
        border-radius: 9px;
        pointer-events: none;
        padding: 0;
        z-index: 1000;
        box-sizing: border-box;
      }

      .ww-keyboard-control:focus-visible {
        outline: 3px solid #ffe0a0;
        outline-offset: 3px;
        box-shadow: 0 0 14px #ffd071;
      }
    `;

    document.head.appendChild(style);
  }

  function clear() {
    rememberFocus();
    releaseHold();
    controls = [];
    buttons = [];
    signature = "";

    if (container) container.replaceChildren();
  }

  function focus(index) {
    if (buttons[index]) {
      buttons[index].focus({ preventScroll: true });
    }
  }

  function directionalIndex(index, dx, dy) {
    const current = controls[index];

    if (!current) return -1;

    const cx = current.x + current.w / 2;
    const cy = current.y + current.h / 2;

    let best = -1;
    let bestScore = Infinity;

    controls.forEach((item, i) => {
      if (i === index) return;

      const x = item.x + item.w / 2 - cx;
      const y = item.y + item.h / 2 - cy;

      const forward = x * dx + y * dy;
      const sideways = Math.abs(x * dy - y * dx);

      if (forward <= 0) return;

      const score = forward + sideways * 3;

      if (score < bestScore) {
        bestScore = score;
        best = i;
      }
    });

    return best;
  }

  function handleKey(event, index) {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.isComposing
    ) return;

    const key = event.key.toLowerCase();

    const directions = {
      arrowup: [0, -1],
      w: [0, -1],
      arrowdown: [0, 1],
      s: [0, 1],
      arrowleft: [-1, 0],
      a: [-1, 0],
      arrowright: [1, 0],
      d: [1, 0]
    };

    if (directions[key]) {
      event.preventDefault();
      event.stopPropagation();

      const next = directionalIndex(
        index,
        ...directions[key]
      );

      if (next >= 0) focus(next);

      return;
    }

    if (/^[1-7]$/.test(key)) {
      event.preventDefault();
      event.stopPropagation();

      const next = Number(key) - 1;

      if (next < buttons.length) focus(next);

      return;
    }

    if (key === "enter" || key === " ") {
      event.preventDefault();
      event.stopPropagation();

      if (!event.repeat) {
        controls[index]?.activate?.();
      }
    }
  }

  function update(screen, items) {
    initialize();

    const nextSignature = JSON.stringify([
      screen,
      items.map(item => [item.id, item.label, item.type])
    ]);

    const previousId =
      controls[buttons.indexOf(document.activeElement)]?.id;

    const previousScreen = currentScreen;

    rememberFocus();
    currentScreen = screen;
    controls = items;

    if (signature !== nextSignature) {
      signature = nextSignature;
      container.replaceChildren();

      buttons = controls.map((item, index) => {
        const button = document.createElement(
          item.type === "range" ? "input" : "button"
        );

        button.type = item.type === "range" ? "range" : "button";

        if (item.type === "range") {
          button.min = item.min;
          button.max = item.max;
          button.step = 5;
          button.style.opacity = "0";
          button.addEventListener("input", () => {
            controls[index]?.set(Number(button.value));
          });
        }
        button.className = "ww-keyboard-control";
        button.dataset.controlId = item.id;

        if (item.type === "info") {
          button.setAttribute("role", "group");
          button.tabIndex = 0;
        }
        button.textContent = item.label;
        button.setAttribute("aria-label", item.label);

        button.addEventListener("keydown", event => {

          const pressed = event.key.toLowerCase();

          if (
            controls[index]?.type === "hold" &&
            (pressed === "enter" || pressed === " ")
          ) {
            event.preventDefault();
            event.stopPropagation();

            if (!event.repeat && !heldControl) {
              heldControl = {
                id: controls[index].id,
                element: button,
                key: pressed
              };
            }

            return;
          }

          if (controls[index]?.type === "range") {
            const key = event.key.toLowerCase();

            if (["arrowleft", "arrowright", "a", "d"].includes(key)) {
              event.preventDefault();
              event.stopPropagation();

              const item = controls[index];
              const change =
                ["arrowleft", "a"].includes(key) ? -5 : 5;

              item.set(Math.max(
                item.min,
                Math.min(item.max, item.get() + change)
              ));
              return;
            }

            if (key === "enter" || key === " ") {
              event.preventDefault();
              event.stopPropagation();
              return;
            }
          }

          handleKey(event, index);
        });

        button.addEventListener("click", () => {
          controls[index]?.activate?.();
        });

        button.addEventListener("blur", () => {
          if (heldControl?.element === button) {
            releaseHold();
          }
        });

        container.appendChild(button);

        return button;
      });

      if (keyboardMode && buttons.length) {
        const changedScreen = previousScreen !== screen;

        const preferredId = changedScreen
          ? rememberedFocus.get(screen)
          : previousId || rememberedFocus.get(screen);

        let next = controls.findIndex(
          item => item.id === preferredId
        );

        const cancelIndex = controls.findIndex(
          item => /^cancel$/i.test(item.label)
        );

        if (
          cancelIndex >= 0 &&
          (changedScreen || !previousId)
        ) {
          next = cancelIndex;
        }

        const active = document.activeElement;

        const typing = active && (
          active.tagName === "TEXTAREA" ||
          active.isContentEditable ||
          (
            active.tagName === "INPUT" &&
            active.type !== "range"
          )
        );

        if (!typing) {
          focus(next >= 0 ? next : 0);
        }
      }
    }

    const canvas = document.querySelector("canvas");

    if (!canvas) return;

    const bounds = canvas.getBoundingClientRect();

    const sx = bounds.width / width;
    const sy = bounds.height / height;

    controls.forEach((item, index) => {
      const button = buttons[index];

      if (item.type === "range") {
        button.value = Math.round(item.get());
      }

      Object.assign(button.style, {
        left: `${bounds.left + item.x * sx}px`,
        top: `${bounds.top + item.y * sy}px`,
        width: `${item.w * sx}px`,
        height: `${item.h * sy}px`
      });
    });
  }

  function drawFocus() {
    const index = buttons.indexOf(document.activeElement);
    const item = controls[index];

    if (!item || item.type !== "range") return;

    push();
    rectMode(CORNER);
    noFill();
    stroke("#ffe0a0");
    strokeWeight(3);
    rect(item.x - 4, item.y - 4,
         item.w + 8, item.h + 8, 8);
    pop();
  }

  return { update, clear, drawFocus, isHolding };
})();
