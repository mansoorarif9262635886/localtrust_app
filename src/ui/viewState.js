(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LocalTrustViewState = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById("lt-view-state-styles")) return;
    const style = document.createElement("style");
    style.id = "lt-view-state-styles";
    style.textContent = `
      @keyframes ltPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .lt-vs-panel {
        width: 100%;
        border-radius: 12px;
        border: 1px solid #d5dddd;
        background: #ffffff;
        padding: 28px 20px;
        text-align: center;
        margin: 12px 0;
        font-family: Inter, system-ui, sans-serif;
      }
      .lt-vs-panel.is-error {
        border-color: #f5b4b4;
        background: #fff5f5;
      }
      .lt-vs-icon {
        width: 44px;
        height: 44px;
        margin: 0 auto 10px;
        border-radius: 9999px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(15, 118, 110, 0.12);
        color: #0f766e;
      }
      .lt-vs-panel.is-error .lt-vs-icon {
        background: #ffdad6;
        color: #ba1a1a;
      }
      .lt-vs-title {
        font-size: 16px;
        font-weight: 600;
        color: #191c1c;
        margin: 0 0 4px;
      }
      .lt-vs-subtitle {
        font-size: 13.5px;
        color: #404847;
        margin: 0 auto 14px;
        max-width: 420px;
        line-height: 1.45;
      }
      .lt-vs-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 38px;
        padding: 0 16px;
        border-radius: 8px;
        border: none;
        background: #0f766e;
        color: #ffffff;
        font-size: 13.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .lt-vs-btn:hover { background: #115e59; }
      .lt-vs-skeleton-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
        gap: 16px;
        width: 100%;
        margin: 12px 0;
      }
      .lt-vs-skeleton-card {
        background: #ffffff;
        border: 1px solid #dde5e4;
        border-radius: 12px;
        padding: 16px;
        animation: ltPulse 1.4s ease-in-out infinite;
      }
      .lt-vs-skel-line {
        height: 12px;
        border-radius: 6px;
        background: #e7eceb;
        margin-bottom: 10px;
      }
    `;
    document.head.appendChild(style);
  }

  function createViewController(viewKey, { contentEl, mountTarget, emptyTitle, emptySubtitle, emptyActionLabel, onEmptyAction, onRetry } = {}) {
    ensureStyles();
    let stateEl = null;
    const state = { isLoading: false, errorMessage: "", isEmpty: false };

    function ensureStateEl() {
      if (stateEl) return stateEl;
      stateEl = document.createElement("div");
      stateEl.className = "lt-view-state-host";
      stateEl.dataset.viewStateFor = viewKey;
      stateEl.style.display = "none";
      const parent = mountTarget || (contentEl && contentEl.parentElement);
      if (parent) {
        if (contentEl && contentEl.parentElement === parent) {
          parent.insertBefore(stateEl, contentEl.nextSibling);
        } else {
          parent.appendChild(stateEl);
        }
      }
      return stateEl;
    }

    function render(patch = {}) {
      Object.assign(state, patch);
      const host = ensureStateEl();

      if (state.isLoading) {
        if (contentEl) contentEl.style.display = "none";
        host.style.display = "block";
        host.innerHTML = `
          <div class="lt-vs-skeleton-grid" role="status" aria-live="polite" aria-label="Loading ${viewKey}">
            ${[1, 2, 3]
              .map(
                () => `
              <div class="lt-vs-skeleton-card">
                <div class="lt-vs-skel-line" style="width:45%;height:14px;"></div>
                <div class="lt-vs-skel-line" style="width:92%;"></div>
                <div class="lt-vs-skel-line" style="width:76%;"></div>
                <div class="lt-vs-skel-line" style="width:35%;margin-top:18px;margin-bottom:0;"></div>
              </div>`
              )
              .join("")}
          </div>
        `;
        return;
      }

      if (state.errorMessage) {
        if (contentEl) contentEl.style.display = "none";
        host.style.display = "block";
        host.innerHTML = `
          <div class="lt-vs-panel is-error" role="alert">
            <div class="lt-vs-icon"><span class="material-symbols-outlined">error_outline</span></div>
            <h3 class="lt-vs-title">Unable to load ${viewKey}</h3>
            <p class="lt-vs-subtitle"></p>
            ${onRetry ? '<button type="button" class="lt-vs-btn" data-vs-action="retry">Try Again</button>' : ""}
          </div>
        `;
        host.querySelector(".lt-vs-subtitle").textContent = state.errorMessage;
        const retryBtn = host.querySelector('[data-vs-action="retry"]');
        if (retryBtn && onRetry) retryBtn.addEventListener("click", () => onRetry(controller));
        return;
      }

      if (state.isEmpty) {
        host.style.display = "block";
        host.innerHTML = `
          <div class="lt-vs-panel" role="status">
            <div class="lt-vs-icon"><span class="material-symbols-outlined">inbox</span></div>
            <h3 class="lt-vs-title"></h3>
            <p class="lt-vs-subtitle"></p>
            ${emptyActionLabel && onEmptyAction ? `<button type="button" class="lt-vs-btn" data-vs-action="empty"></button>` : ""}
          </div>
        `;
        host.querySelector(".lt-vs-title").textContent = emptyTitle || `No ${viewKey} found`;
        host.querySelector(".lt-vs-subtitle").textContent = emptySubtitle || "Try adjusting your filters or check back shortly.";
        const actBtn = host.querySelector('[data-vs-action="empty"]');
        if (actBtn && onEmptyAction) {
          actBtn.textContent = emptyActionLabel;
          actBtn.addEventListener("click", () => onEmptyAction(controller));
        }
        return;
      }

      // Normal loaded state
      if (contentEl) contentEl.style.display = "";
      host.style.display = "none";
      host.innerHTML = "";
    }

    const controller = {
      viewKey,
      getState: () => ({ ...state }),
      setState: render,
      setLoading: (isLoading) => render({ isLoading: Boolean(isLoading), errorMessage: "" }),
      setError: (errorMessage) => render({ isLoading: false, errorMessage: String(errorMessage || "") }),
      setEmpty: (isEmpty) => render({ isLoading: false, errorMessage: "", isEmpty: Boolean(isEmpty) }),
    };

    if (typeof window !== "undefined") {
      window.LocalTrustViewControllers = window.LocalTrustViewControllers || {};
      window.LocalTrustViewControllers[viewKey] = controller;
    }

    return controller;
  }

  return { createViewController };
});
