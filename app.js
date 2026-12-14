(() => {
  "use strict";

  const STORAGE_KEY = "localtrust_barasat_v2";
  // One-time migration: auto-purge legacy v1 cached browser state on load
  try {
    if (localStorage.getItem("localtrust_state_v1") || localStorage.getItem("localtrust_queries")) {
      localStorage.removeItem("localtrust_state_v1");
      localStorage.removeItem("localtrust_queries");
      sessionStorage.removeItem("localtrust_selected_post");
    }
  } catch {}
  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const CURRENT_SCREEN = pathParts.length >= 2 ? pathParts[pathParts.length - 2] : "local_feed_geo_fenced_radar";
  const URL_PARAMS = new URLSearchParams(window.location.search);

  function loadState() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function saveState(patch) {
    const next = { ...loadState(), ...patch };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
    return next;
  }

  function navigateTo(slug, params = {}) {
    if (!slug) return;
    try {
      sessionStorage.setItem("localtrust_prev_screen", CURRENT_SCREEN);
    } catch {}

    const qs = new URLSearchParams(params).toString();
    const querySuffix = qs ? `?${qs}` : "";

    if (window.parent && window.parent !== window) {
      try {
        if (typeof window.parent.localtrustNavigate === "function") {
          const handled = window.parent.localtrustNavigate(slug, querySuffix);
          if (handled === true) return;
        }
      } catch {}
    }
    window.location.href = `../${slug}/code.html${querySuffix}`;
  }

  function goBack(fallbackSlug = "local_feed_geo_fenced_radar") {
    let prev = fallbackSlug;
    try {
      const stored = sessionStorage.getItem("localtrust_prev_screen");
      if (stored && stored !== CURRENT_SCREEN) prev = stored;
    } catch {}
    navigateTo(prev);
  }

  // ---------- Inject minimal utility styles for toast, modal, drawer ----------
  const style = document.createElement("style");
  style.textContent = `
    #lt-toast-container {
      position: fixed; bottom: 24px; right: 24px; z-index: 99999;
      display: flex; flex-direction: column; gap: 8px; pointer-events: none;
    }
    .lt-toast {
      background: #191c1e; color: #f8fafc; padding: 12px 16px; border-radius: 10px;
      font-family: Inter, system-ui, sans-serif; font-size: 14px; font-weight: 500;
      box-shadow: 0 10px 30px rgba(0,0,0,0.25); display: flex; align-items: center; gap: 8px;
      opacity: 0; transform: translateY(10px); transition: all 0.2s ease; pointer-events: auto;
      max-width: 340px; border: 1px solid rgba(255,255,255,0.1);
    }
    .lt-toast.show { opacity: 1; transform: translateY(0); }
    .lt-toast-dot { width: 8px; height: 8px; border-radius: 999px; background: #22c55e; flex-shrink: 0; }
    .lt-toast.warn .lt-toast-dot { background: #f59e0b; }
    .lt-toast.error .lt-toast-dot { background: #ef4444; }

    #lt-modal-backdrop {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(2px);
      z-index: 99990; display: none; align-items: center; justify-content: center; padding: 16px;
    }
    #lt-modal-backdrop.open { display: flex; }
    #lt-modal-box {
      position: relative; z-index: 1; pointer-events: auto;
      background: #ffffff; color: #191c1e; border-radius: 14px; width: 100%; max-width: 480px;
      box-shadow: 0 24px 60px rgba(0,0,0,0.3); overflow: hidden; font-family: Inter, system-ui, sans-serif;
      max-height: 88vh; display: flex; flex-direction: column;
    }
    #lt-modal-header {
      padding: 16px 20px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between;
    }
    #lt-modal-header h3 { font-size: 16px; font-weight: 700; margin: 0; color: #0f172a; }
    #lt-modal-close {
      background: transparent; border: none; font-size: 20px; cursor: pointer; color: #64748b;
      width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center;
    }
    #lt-modal-close:hover { background: #f1f5f9; color: #0f172a; }
    #lt-modal-body { padding: 18px 20px; overflow-y: auto; font-size: 14px; line-height: 1.5; color: #334155; }
    #lt-modal-footer {
      padding: 12px 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; gap: 8px; background: #f8fafc;
    }
    .lt-btn {
      padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid #cbd5e1;
      background: #fff; color: #0f172a; transition: background 0.15s;
    }
    .lt-btn:hover { background: #f1f5f9; }
    .lt-btn-primary { background: #0f766e; border-color: #0f766e; color: #fff; }
    .lt-btn-primary:hover { background: #115e59; }
    .lt-btn-danger { background: #ba1a1a; border-color: #ba1a1a; color: #fff; }
    .lt-input {
      width: 100%; border: 1px solid #c0c8c7; border-radius: 8px; padding: 9px 12px; font-size: 14px;
      margin-top: 4px; margin-bottom: 12px; outline: none; font-family: inherit;
    }
    .lt-input:focus { border-color: #0f766e; box-shadow: 0 0 0 2px rgba(15,118,110,0.18); }
    .lt-active-pill {
      background: #0f766e !important; color: #ffffff !important; border-color: #0f766e !important;
    }
    .lt-toggled {
      background: rgba(15,118,110,0.12) !important; color: #0f766e !important; border-color: #0f766e !important;
    }
    .lt-clickable-card { cursor: pointer; transition: transform 0.12s ease, box-shadow 0.12s ease; }
    .lt-clickable-card:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
    .lt-mobile-drawer-open {
      display: flex !important; position: fixed !important; left: 0 !important; top: 0 !important;
      z-index: 99980 !important; box-shadow: 12px 0 40px rgba(0,0,0,0.25) !important;
    }
  `;
  document.head.appendChild(style);

  // ---------- Toast ----------
  let toastContainer = null;
  function showToast(message, type = "ok") {
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.id = "lt-toast-container";
      document.body.appendChild(toastContainer);
    }
    const el = document.createElement("div");
    el.className = `lt-toast ${type}`;
    el.innerHTML = `<span class="lt-toast-dot"></span><span></span>`;
    el.lastElementChild.textContent = message;
    toastContainer.appendChild(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => el.remove(), 220);
    }, 2800);
  }

  // ---------- Modal ----------
  let modalBackdrop, modalTitle, modalBody, modalFooter;
  function ensureModal() {
    if (modalBackdrop) return;
    modalBackdrop = document.createElement("div");
    modalBackdrop.id = "lt-modal-backdrop";
    modalBackdrop.innerHTML = `
      <div id="lt-modal-box" role="dialog" aria-modal="true">
        <div id="lt-modal-header">
          <h3 id="lt-modal-title"></h3>
          <button type="button" id="lt-modal-close" aria-label="Close">×</button>
        </div>
        <div id="lt-modal-body"></div>
        <div id="lt-modal-footer"></div>
      </div>
    `;
    document.body.appendChild(modalBackdrop);
    modalTitle = modalBackdrop.querySelector("#lt-modal-title");
    modalBody = modalBackdrop.querySelector("#lt-modal-body");
    modalFooter = modalBackdrop.querySelector("#lt-modal-footer");
    modalBackdrop.querySelector("#lt-modal-close").addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    });
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function openModal({ title, html, actions = [{ label: "Close", primary: true }] }) {
    ensureModal();
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalFooter.innerHTML = "";
    for (const act of actions) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lt-btn" + (act.primary ? " lt-btn-primary" : "") + (act.danger ? " lt-btn-danger" : "");
      btn.textContent = act.label;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const res = act.onClick ? act.onClick(modalBody) : true;
        if (res !== false) closeModal();
      });
      modalFooter.appendChild(btn);
    }
    modalBackdrop.classList.add("open");
  }

  function closeModal() {
    if (modalBackdrop) {
      modalBackdrop.classList.remove("open");
      const box = modalBackdrop.querySelector("#lt-modal-box");
      if (box) box.style.maxWidth = "";
    }
    inboxModalState.isOpen = false;
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatShortTime(iso) {
    if (!iso) return "";
    const diffMs = Date.now() - new Date(iso).getTime();
    if (!Number.isFinite(diffMs) || diffMs < 60000) return "Just now";
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  // ---------- Multi-User Business Messaging Inbox & Live Polling ----------
  const inboxState = {
    threads: [],
    businessGroups: [],
    totalUnread: 0,
    userId: "",
    loaded: false,
  };
  const inboxModalState = {
    isOpen: false,
    activeThreadId: null,
  };
  let inboxPollTimer = null;

  function syncMessageBadges() {
    try {
      const count = Number(inboxState.totalUnread) || 0;
      document.querySelectorAll("[data-msg-unread-badge]").forEach((badge) => {
        badge.textContent = count > 99 ? "99+" : String(count);
        badge.classList.toggle("has-unread", count > 0);
      });
    } catch {}
    syncNotificationBadges();
  }

  async function refreshMessageInbox({ silent = true } = {}) {
    const api = getApi();
    if (!api || !api.isAuthenticated()) {
      inboxState.threads = [];
      inboxState.businessGroups = [];
      inboxState.totalUnread = 0;
      inboxState.userId = "";
      inboxState.loaded = false;
      syncMessageBadges();
      return inboxState;
    }
    try {
      const data = await api.getMessageInbox();
      inboxState.threads = Array.isArray(data.threads) ? data.threads : [];
      inboxState.businessGroups = Array.isArray(data.businessGroups) ? data.businessGroups : [];
      inboxState.totalUnread = Number(data.totalUnread) || 0;
      inboxState.userId = data.userId || "";
      inboxState.loaded = true;
      syncMessageBadges();
      if (inboxModalState.isOpen) {
        renderMessagesInboxContent(false);
      }
      return inboxState;
    } catch (err) {
      if (!silent && !err.isNetworkError) {
        showToast(err.message || "Could not load messages", "error");
      }
      return inboxState;
    }
  }

  function startMessageInboxPolling() {
    if (inboxPollTimer) clearInterval(inboxPollTimer);
    refreshMessageInbox({ silent: true });
    inboxPollTimer = setInterval(() => {
      if (document.visibilityState === "hidden") return;
      const api = getApi();
      if (api && api.isAuthenticated()) {
        refreshMessageInbox({ silent: true });
      }
    }, 6000);
  }

  function openMessageBusinessModal({ businessId = "", businessName = "Local Business", ownerId = "", ownerName = "" } = {}) {
    const api = getApi();
    if (!api) {
      showToast("API client not available", "error");
      return;
    }
    if (!api.isAuthenticated()) {
      openAuthModal({
        reason: `Sign in to send a message to ${businessName}.`,
        onSuccess: () => openMessageBusinessModal({ businessId, businessName, ownerId, ownerName }),
      });
      return;
    }

    openModal({
      title: `Message ${businessName}`,
      html: `
        <div style="padding:10px 12px;border-radius:10px;background:#f4f7f6;border:1px solid #dde5e4;margin-bottom:12px;">
          <div style="font-weight:700;color:#0f766e;font-size:14px;">${escHtml(businessName)}</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">
            ${ownerName ? `Business Owner: <strong>${escHtml(ownerName)}</strong> · ` : ""}Direct LocalTrust message
          </div>
        </div>
        <label for="lt-biz-msg" style="font-size:13px;font-weight:600;color:#0f172a;">Your message</label>
        <textarea id="lt-biz-msg" class="lt-input" rows="4" maxlength="2000" placeholder="Hi! I saw your listing on LocalTrust Barasat and had a quick question..."></textarea>
        <p id="lt-biz-msg-err" style="display:none;color:#ba1a1a;font-size:12.5px;font-weight:600;margin-top:-6px;"></p>
      `,
      actions: [
        { label: "Cancel" },
        {
          label: "Send Message",
          primary: true,
          onClick: (body) => {
            const textarea = body.querySelector("#lt-biz-msg");
            const errEl = body.querySelector("#lt-biz-msg-err");
            const txt = textarea ? textarea.value.trim() : "";
            if (!txt) {
              if (errEl) {
                errEl.textContent = "Please type a message first.";
                errEl.style.display = "block";
              }
              if (textarea) textarea.focus();
              return false;
            }
            if (errEl) errEl.style.display = "none";
            const sendBtn = modalFooter.querySelector(".lt-btn-primary");
            if (sendBtn) {
              sendBtn.disabled = true;
              sendBtn.textContent = "Sending...";
            }
            api
              .sendBusinessMessage({
                businessId: businessId || undefined,
                businessName,
                receiverId: ownerId || undefined,
                text: txt,
              })
              .then(async (res) => {
                await refreshMessageInbox({ silent: true });
                closeModal();
                showToast(`Message sent to ${businessName}!`);
                if (res && res.threadId) {
                  // Make it easy to view sent thread right from Messages sidebar
                  inboxModalState.activeThreadId = res.threadId;
                }
              })
              .catch((err) => {
                if (sendBtn) {
                  sendBtn.disabled = false;
                  sendBtn.textContent = "Send Message";
                }
                if (errEl) {
                  errEl.textContent = err.message || "Failed to send message.";
                  errEl.style.display = "block";
                }
              });
            return false;
          },
        },
      ],
    });
    setTimeout(() => modalBody?.querySelector("#lt-biz-msg")?.focus(), 40);
  }

  function renderMessagesInboxContent(shouldMarkRead = true) {
    if (!inboxModalState.isOpen || !modalBody) return;
    const api = getApi();
    const me = api ? api.getCurrentUser() : null;
    const meId = inboxState.userId || (me && (me.id || me._id)) || "";

    // Preserve any in-progress reply text while background poll refreshes
    const existingReplyEl = modalBody.querySelector("#lt-inbox-reply-input");
    const savedDraft = existingReplyEl ? existingReplyEl.value : "";
    const hadFocus = existingReplyEl && document.activeElement === existingReplyEl;

    const groups = inboxState.businessGroups || [];
    const threads = inboxState.threads || [];

    if (!threads.length) {
      modalBody.innerHTML = `
        <div style="text-align:center;padding:28px 16px;">
          <span class="material-symbols-outlined" style="font-size:40px;color:#0f766e;">forum</span>
          <div style="font-weight:700;font-size:15px;color:#0f172a;margin-top:8px;">No messages yet</div>
          <p style="font-size:13px;color:#64748b;margin-top:4px;">
            Message any Barasat business from the Local Directory, or wait here for incoming customer inquiries if you registered a business.
          </p>
        </div>
      `;
      return;
    }

    let activeThread = threads.find((t) => t.threadId === inboxModalState.activeThreadId) || threads[0];
    inboxModalState.activeThreadId = activeThread.threadId;

    if (shouldMarkRead && activeThread.unreadCount > 0 && api && api.isAuthenticated()) {
      api
        .markThreadRead(activeThread.threadId)
        .then((res) => {
          activeThread.unreadCount = 0;
          if (res && typeof res.totalUnread === "number") {
            inboxState.totalUnread = res.totalUnread;
            syncMessageBadges();
          }
        })
        .catch(() => {});
    }

    const sidebarListHtml = groups
      .map((g) => {
        const rows = g.threads
          .map((t) => {
            const selected = t.threadId === activeThread.threadId;
            const badge =
              t.unreadCount > 0
                ? `<span style="background:#ba1a1a;color:#fff;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;">${t.unreadCount}</span>`
                : "";
            return `
              <button type="button" data-inbox-thread="${escHtml(t.threadId)}"
                style="width:100%;text-align:left;padding:9px 10px;border-radius:8px;border:1px solid ${selected ? "#0f766e" : "#e2e8f0"};background:${selected ? "rgba(15,118,110,0.1)" : "#fff"};cursor:pointer;display:flex;flex-direction:column;gap:3px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-weight:600;font-size:13px;color:#0f172a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(t.counterpartyName)}</span>
                  ${badge}
                </div>
                <div style="font-size:12px;color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(t.lastMessage)}</div>
                <div style="font-size:11px;color:#94a3b8;">${escHtml(formatShortTime(t.lastMessageAt))}</div>
              </button>
            `;
          })
          .join("");
        return `
          <div style="margin-bottom:10px;">
            <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 6px;margin-bottom:4px;">
              <span style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.03em;color:#0f766e;">${escHtml(g.businessName)}</span>
              ${g.isOwnerView ? `<span style="font-size:10.5px;font-weight:600;background:#d0e4e1;color:#0f766e;padding:1px 6px;border-radius:999px;">Your Business</span>` : ""}
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">${rows}</div>
          </div>
        `;
      })
      .join("");

    const bubblesHtml = activeThread.messages
      .map((m) => {
        const isMine = m.senderId === meId;
        return `
          <div style="display:flex;flex-direction:column;align-items:${isMine ? "flex-end" : "flex-start"};margin-bottom:8px;">
            <div style="font-size:11px;color:#64748b;margin-bottom:2px;">${escHtml(isMine ? "You" : m.senderName)} · ${escHtml(formatShortTime(m.createdAt))}</div>
            <div style="max-width:85%;padding:9px 12px;border-radius:12px;font-size:13.5px;line-height:1.45;background:${isMine ? "#0f766e" : "#f1f5f9"};color:${isMine ? "#ffffff" : "#0f172a"};word-break:break-word;">
              ${escHtml(m.text)}
            </div>
          </div>
        `;
      })
      .join("");

    modalBody.innerHTML = `
      <div style="display:grid;grid-template-columns:minmax(200px,240px) 1fr;gap:14px;min-height:360px;">
        <div style="border-right:1px solid #e2e8f0;padding-right:10px;max-height:420px;overflow-y:auto;">
          ${sidebarListHtml}
        </div>
        <div style="display:flex;flex-direction:column;min-width:0;max-height:420px;">
          <div style="padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:14.5px;color:#0f172a;">${escHtml(activeThread.businessName)}</div>
              <div style="font-size:12px;color:#64748b;">
                ${activeThread.isOwnerView ? `Customer: ${escHtml(activeThread.counterpartyName)}` : `Business Owner: ${escHtml(activeThread.counterpartyName)}`}
              </div>
            </div>
            <span style="font-size:11px;color:#0f766e;background:#f0fdfa;border:1px solid #99f6e4;padding:2px 8px;border-radius:999px;white-space:nowrap;">Live · Auto-sync</span>
          </div>
          <div id="lt-inbox-messages-list" style="flex:1;overflow-y:auto;padding:4px 2px 8px;">
            ${bubblesHtml}
          </div>
          <form id="lt-inbox-reply-form" style="display:flex;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid #e2e8f0;">
            <input id="lt-inbox-reply-input" type="text" maxlength="2000" autocomplete="off"
              placeholder="Write a reply..."
              style="flex:1;height:38px;border:1px solid #cbd5e1;border-radius:8px;padding:0 12px;font-size:13.5px;outline:none;"/>
            <button type="submit" id="lt-inbox-reply-btn" class="lt-btn lt-btn-primary" style="height:38px;white-space:nowrap;">Send Reply</button>
          </form>
        </div>
      </div>
    `;

    const msgListEl = modalBody.querySelector("#lt-inbox-messages-list");
    if (msgListEl) msgListEl.scrollTop = msgListEl.scrollHeight;

    const replyInput = modalBody.querySelector("#lt-inbox-reply-input");
    if (replyInput && savedDraft) {
      replyInput.value = savedDraft;
      if (hadFocus) {
        replyInput.focus();
        replyInput.setSelectionRange(savedDraft.length, savedDraft.length);
      }
    }

    modalBody.querySelectorAll("[data-inbox-thread]").forEach((btn) => {
      btn.addEventListener("click", () => {
        inboxModalState.activeThreadId = btn.dataset.inboxThread;
        renderMessagesInboxContent(true);
      });
    });

    const replyForm = modalBody.querySelector("#lt-inbox-reply-form");
    if (replyForm) {
      replyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const txt = replyInput ? replyInput.value.trim() : "";
        if (!txt) return;
        const rBtn = modalBody.querySelector("#lt-inbox-reply-btn");
        if (rBtn) {
          rBtn.disabled = true;
          rBtn.textContent = "Sending...";
        }
        try {
          await api.replyToMessageThread(activeThread.threadId, txt);
          if (replyInput) replyInput.value = "";
          await refreshMessageInbox({ silent: true });
          showToast("Reply sent!");
        } catch (err) {
          showToast(err.message || "Failed to send reply", "error");
          if (rBtn) {
            rBtn.disabled = false;
            rBtn.textContent = "Send Reply";
          }
        }
      });
    }
  }

  async function openMessagesInboxModal(initialThreadId = null) {
    const api = getApi();
    if (!api || !api.isAuthenticated()) {
      openAuthModal({
        reason: "Sign in to view your business messages and reply to neighbors.",
        onSuccess: () => openMessagesInboxModal(initialThreadId),
      });
      return;
    }

    if (initialThreadId) inboxModalState.activeThreadId = initialThreadId;
    inboxModalState.isOpen = true;

    openModal({
      title: "Business Messages Inbox",
      html: `<div style="padding:24px;text-align:center;color:#64748b;font-size:13.5px;">Loading conversations...</div>`,
      actions: [
        {
          label: "Refresh",
          onClick: () => {
            refreshMessageInbox({ silent: false });
            return false;
          },
        },
        {
          label: "Close",
          primary: true,
          onClick: () => {
            closeModal();
            return false;
          },
        },
      ],
    });

    const box = modalBackdrop && modalBackdrop.querySelector("#lt-modal-box");
    if (box) box.style.maxWidth = "760px";

    await refreshMessageInbox({ silent: false });
    renderMessagesInboxContent(true);
  }

  function syncNotificationBadges() {
    try {
      const notifRead = Boolean(loadState().notificationsRead);
      const msgUnread = Number(inboxState.totalUnread) || 0;
      const totalUnread = (notifRead ? 0 : 2) + msgUnread;
      document.querySelectorAll("button, a").forEach((el) => {
        if (getIconName(el) !== "notifications") return;
        el.dataset.unreadCount = String(totalUnread);
        el.querySelectorAll("span.bg-error, [data-notif-badge], .lt-notif-badge").forEach((badge) => {
          badge.style.display = totalUnread > 0 ? "" : "none";
          badge.setAttribute("aria-hidden", totalUnread > 0 ? "false" : "true");
        });
      });
    } catch {}
  }

  // ---------- Helpers for reading button/link labels & icons ----------
  function getCleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll(".material-symbols-outlined, svg").forEach((n) => n.remove());
    return clone.textContent.replace(/\s+/g, " ").trim();
  }

  function getIconName(el) {
    const icon = el.querySelector(".material-symbols-outlined");
    return icon ? icon.textContent.trim() : "";
  }

  // ---------- Notifications Modal ----------
  function openNotificationsModal() {
    const state = loadState();
    const read = !!state.notificationsRead;
    const msgThreads = (inboxState.threads || []).slice(0, 4);
    const msgNotifHtml = msgThreads.length
      ? `
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#0f766e;margin-bottom:2px;">
          Business Messages (${inboxState.totalUnread} unread)
        </div>
        ${msgThreads
          .map(
            (t) => `
          <div class="lt-notif-msg-item" data-thread-id="${escHtml(t.threadId)}" style="padding:10px 12px;border-radius:10px;background:${t.unreadCount > 0 ? "#ecfdf5" : "#f8fafc"};border:1px solid ${t.unreadCount > 0 ? "#6ee7b7" : "#e2e8f0"};cursor:pointer;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="font-weight:600;color:#0f172a;">${escHtml(t.businessName)} · ${escHtml(t.counterpartyName)}</div>
              ${t.unreadCount > 0 ? `<span style="background:#ba1a1a;color:#fff;font-size:11px;font-weight:700;padding:1px 7px;border-radius:999px;">${t.unreadCount} new</span>` : ""}
            </div>
            <div style="font-size:12px;color:#475569;margin-top:2px;">"${escHtml(t.lastMessage)}" · ${escHtml(formatShortTime(t.lastMessageAt))}</div>
          </div>
        `
          )
          .join("")}
        <div style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#64748b;margin-top:4px;">
          Community Activity
        </div>
      `
      : "";

    openModal({
      title: "Neighborhood Notifications",
      html: `
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${msgNotifHtml}
          <div class="lt-notif-item" data-nav="query_thread_detailed_responses" style="padding:10px 12px;border-radius:10px;background:${read ? "#f8fafc" : "#eff6ff"};border:1px solid #e2e8f0;cursor:pointer;">
            <div style="font-weight:600;color:#0f172a;">Moumita Das replied to your plumbing query</div>
            <div style="font-size:12px;color:#64748b;margin-top:2px;">"Highly recommend Barasat Home Plumbing — fixed ours same day for ₹300!" · 12m ago</div>
          </div>
          <div class="lt-notif-item" data-nav="safety_alerts_community_security" style="padding:10px 12px;border-radius:10px;background:${read ? "#f8fafc" : "#fef2f2"};border:1px solid #fecaca;cursor:pointer;">
            <div style="font-weight:600;color:#991b1b;">Safety Alert: Road closure on Colony More, Barasat</div>
            <div style="font-size:12px;color:#64748b;margin-top:2px;">Verified by 12 neighbors · 38m ago</div>
          </div>
          <div class="lt-notif-item" data-nav="karma_leaderboard_community_champions" style="padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;cursor:pointer;">
            <div style="font-weight:600;color:#0f172a;">+25 Karma earned for Helpful Answer</div>
            <div style="font-size:12px;color:#64748b;margin-top:2px;">You are now #4 in your neighborhood · 2h ago</div>
          </div>
        </div>
      `,
      actions: [
        {
          label: "Open Messages",
          onClick: () => {
            closeModal();
            openMessagesInboxModal();
            return false;
          },
        },
        {
          label: "Mark all read",
          onClick: () => {
            saveState({ notificationsRead: true });
            if (modalBody) {
              modalBody.querySelectorAll(".lt-notif-item").forEach((item) => {
                item.style.background = "#f8fafc";
                item.style.borderColor = "#e2e8f0";
              });
            }
            const api = getApi();
            if (api && api.isAuthenticated() && inboxState.threads.length) {
              inboxState.threads
                .filter((t) => t.unreadCount > 0)
                .forEach((t) => api.markThreadRead(t.threadId).catch(() => {}));
              inboxState.totalUnread = 0;
              inboxState.threads.forEach((t) => (t.unreadCount = 0));
              syncMessageBadges();
            }
            syncNotificationBadges();
            closeModal();
            showToast("All notifications marked as read");
            return false;
          },
        },
        {
          label: "Done",
          primary: true,
          onClick: () => {
            closeModal();
            return false;
          },
        },
      ],
    });
    modalBody.querySelectorAll(".lt-notif-msg-item").forEach((item) => {
      item.addEventListener("click", () => {
        const tid = item.dataset.threadId;
        closeModal();
        openMessagesInboxModal(tid);
      });
    });
    modalBody.querySelectorAll(".lt-notif-item").forEach((item) => {
      item.addEventListener("click", () => {
        closeModal();
        navigateTo(item.dataset.nav);
      });
    });
  }

  // ---------- Universal Navigation & Common Buttons ----------
  const NAV_EXACT_MAP = {
    "home": "local_feed_geo_fenced_radar",
    "home feed": "local_feed_geo_fenced_radar",
    "local feed": "local_feed_geo_fenced_radar",
    "feed": "local_feed_geo_fenced_radar",
    "back to feed": "local_feed_geo_fenced_radar",
    "back to community": "local_feed_geo_fenced_radar",
    "community": "local_feed_geo_fenced_radar",
    "community map": "community_map_view",
    "map": "community_map_view",
    "local directory": "commercial_directory_local_businesses",
    "business directory": "commercial_directory_local_businesses",
    "directory": "commercial_directory_local_businesses",
    "karma dashboard": "karma_leaderboard_community_champions",
    "karma leaderboard": "karma_leaderboard_community_champions",
    "leaderboard": "karma_leaderboard_community_champions",
    "ranks": "karma_leaderboard_community_champions",
    "my profile": "account_profile_settings",
    "karma profile": "account_profile_settings",
    "profile": "account_profile_settings",
    "view impact profile": "account_profile_settings",
    "settings": "account_settings",
    "account": "account_settings",
    "account & profile settings": "account_settings",
    "account settings": "account_settings",
    "community preferences": "community_preferences",
    "interaction & language preferences": "community_preferences",
    "privacy & security": "privacy_security_settings",
    "privacy policy": "privacy_security_settings",
    "privacy": "privacy_security_settings",
    "safety alerts": "safety_alerts_community_security",
    "alerts": "safety_alerts_community_security",
    "safety": "safety_alerts_community_security",
    "resources": "community_resources_hub",
    "community resources": "community_resources_hub",
    "safety guidelines": "community_resources_hub",
    "read safety guidelines": "community_resources_hub",
    "community charter": "community_resources_hub",
    "community guidelines": "community_resources_hub",
    "help": "community_resources_hub",
    "support": "community_resources_hub",
    "activity": "account_profile_settings",
    "tool library": "tool_library",
    "view all tools": "tool_library",
    "list your business": "business_registration_step_1_basics",
    "+ register business": "business_registration_step_1_basics",
    "register business": "business_registration_step_1_basics",
  };

  const POST_TRIGGER_LABELS = new Set([
    "post a query",
    "post an update",
    "new post",
    "new report",
    "create alert",
    "report an alert",
    "report issue",
    "report emergency issue",
    "offer help",
  ]);

  const CATEGORY_NAV_LABELS = new Set(["services", "medical", "playdate", "pets"]);

  function getApi() {
    return window.LocalTrustAPI || null;
  }

  function getGeo() {
    return window.LocalTrustGeo || null;
  }

  function isMongoId(val) {
    return /^[a-f0-9]{24}$/i.test(String(val || ""));
  }

  function shortAreaBadge(areaStr) {
    if (!areaStr) return "Barasat";
    const first = String(areaStr).split(",")[0].split("(")[0].trim();
    return first.slice(0, 14) || "Barasat";
  }

  const DEFAULT_AVATAR_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' fill='%23d0e4e1'/%3E%3Ccircle cx='48' cy='36' r='16' fill='%23386663'/%3E%3Cpath d='M20 84c4-16 16-24 28-24s24 8 28 24' fill='%23386663'/%3E%3C/svg%3E";

  function getActiveProfile() {
    const api = getApi();
    const apiUser = api ? api.getCurrentUser() : null;
    if (apiUser) {
      return {
        id: apiUser.id || apiUser._id || "",
        name: apiUser.name || "",
        email: apiUser.email || "",
        approximateArea: apiUser.approximateArea || "",
        neighborhood: apiUser.neighborhood || "Barasat, Kolkata, West Bengal",
        phone: apiUser.phone || "",
        bio: apiUser.bio || "",
        defaultRadiusKm: Number(apiUser.defaultRadiusKm) || 5,
        avatarUrl: apiUser.avatarUrl || "",
        showExactLocation: Boolean(apiUser.showExactLocation),
        allowDirectMessages: apiUser.allowDirectMessages !== false,
        karmaPoints: apiUser.karmaPoints != null ? Number(apiUser.karmaPoints) : 0,
        badges: Array.isArray(apiUser.badges) ? apiUser.badges : [],
        createdAt: apiUser.createdAt || null,
      };
    }
    const localProf = loadState().profile || {};
    return {
      id: "",
      name: localProf.name || "",
      email: localProf.email || "",
      approximateArea: localProf.approximateArea || "",
      neighborhood: localProf.neighborhood || "Barasat, Kolkata, West Bengal",
      phone: localProf.phone || "",
      bio: localProf.bio || "",
      defaultRadiusKm: Number(localProf.defaultRadiusKm) || 5,
      avatarUrl: localProf.avatarUrl || "",
      showExactLocation: Boolean(localProf.showExactLocation),
      allowDirectMessages: localProf.allowDirectMessages !== false,
      karmaPoints: localProf.karmaPoints != null ? Number(localProf.karmaPoints) : 0,
      badges: Array.isArray(localProf.badges) ? localProf.badges : [],
      createdAt: localProf.createdAt || null,
    };
  }

  async function saveActiveProfile(patch = {}) {
    const current = getActiveProfile();
    const merged = { ...current, ...patch };
    saveState({ profile: merged });

    const geo = getGeo();
    if (geo && patch.approximateArea) {
      geo.setManualLocality(patch.approximateArea);
    }

    const api = getApi();
    if (api && api.isAuthenticated()) {
      try {
        const payload = {
          ...(patch.name !== undefined ? { name: merged.name } : {}),
          ...(patch.email !== undefined ? { email: merged.email } : {}),
          ...(patch.approximateArea !== undefined ? { approximateArea: merged.approximateArea } : {}),
          ...(patch.neighborhood !== undefined ? { neighborhood: merged.neighborhood } : {}),
          ...(patch.phone !== undefined ? { phone: merged.phone } : {}),
          ...(patch.bio !== undefined ? { bio: merged.bio } : {}),
          ...(patch.defaultRadiusKm !== undefined ? { defaultRadiusKm: merged.defaultRadiusKm } : {}),
          ...(patch.avatarUrl !== undefined ? { avatarUrl: merged.avatarUrl } : {}),
          ...(patch.showExactLocation !== undefined ? { showExactLocation: Boolean(merged.showExactLocation) } : {}),
          ...(patch.allowDirectMessages !== undefined ? { allowDirectMessages: Boolean(merged.allowDirectMessages) } : {}),
          ...(patch.exactLocation ? { exactLocation: patch.exactLocation } : {}),
        };
        const res = await api.updateProfile(payload);
        if (res && res.user) {
          saveState({ profile: { ...merged, ...res.user } });
          syncAuthUI();
          return { user: res.user, syncedToApi: true };
        }
      } catch (err) {
        if (!err.isNetworkError) throw err;
      }
    }

    syncAuthUI();
    return { user: merged, syncedToApi: false };
  }

  function buildInitialsAvatarSvg(name) {
    const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    const initials = parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts.length === 1
        ? parts[0].slice(0, 2).toUpperCase()
        : "LT";
    const safe = initials.replace(/[^A-Z0-9]/g, "") || "LT";
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#0f766e"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,Arial,sans-serif" font-size="36" font-weight="700">${safe}</text></svg>`
      )
    );
  }

  function applyGlobalAvatars(avatarSrc, userName = "") {
    const resolved = avatarSrc || buildInitialsAvatarSvg(userName);
    document.querySelectorAll('[data-user-avatar], .lt-sb-karma img').forEach((img) => {
      if (img && img.tagName === "IMG") {
        img.src = resolved;
      }
    });
  }

  function syncAuthUI() {
    const api = getApi();
    const geo = getGeo();
    const isAuthed = Boolean(api && api.isAuthenticated());
    const user = isAuthed && api ? api.getCurrentUser() : null;
    const detected = geo ? geo.getSavedDetectedLocation() : null;
    const titleEl = document.querySelector(".lt-sb-karma-title");
    const subEl = document.querySelector(".lt-sb-karma-sub");
    const badgeEl = document.querySelector(".lt-sb-badge");
    const authLabel = document.querySelector(".lt-sb-auth-label");
    const authIcon = document.querySelector(".lt-sb-auth-trigger .material-symbols-outlined");

    const activeArea =
      (user && user.approximateArea) ||
      (detected && detected.approximateArea) ||
      "Barasat";
    if (badgeEl) badgeEl.textContent = shortAreaBadge(activeArea);

    const activeAvatar = (user && user.avatarUrl) || "";
    const activeNameForInitials = (user && user.name) || "";
    applyGlobalAvatars(activeAvatar, activeNameForInitials);

    const displayName = (user && user.name) || "Sign In / Account";
    const displayKarma = user && user.karmaPoints != null ? Number(user.karmaPoints) : 0;

    document.querySelectorAll("[data-user-display-name]").forEach((el) => {
      el.textContent = displayName;
    });
    document.querySelectorAll("[data-user-karma-label]").forEach((el) => {
      el.textContent = user ? `Karma: ${displayKarma.toLocaleString()}` : "Sign in to earn Karma";
    });
    document.querySelectorAll("[data-user-karma-points]").forEach((el) => {
      el.textContent = user
        ? `${displayKarma.toLocaleString()} Karma Points · ${shortAreaBadge(activeArea)}`
        : "Sign in to view Karma";
    });
    const previewKarmaEl = document.getElementById("preview-karma");
    if (previewKarmaEl) previewKarmaEl.textContent = displayKarma.toLocaleString();
    const previewJoinedEl = document.getElementById("preview-joined");
    if (previewJoinedEl) {
      const created = user && user.createdAt;
      const yr = created ? new Date(created).getFullYear() : null;
      previewJoinedEl.textContent = yr && Number.isFinite(yr) ? String(yr) : "—";
    }

    if (user) {
      if (titleEl) titleEl.textContent = user.name || "Verified Neighbor";
      if (subEl) subEl.textContent = `${displayKarma.toLocaleString()} Karma · ${shortAreaBadge(user.approximateArea)}`;
      if (authLabel) authLabel.textContent = `Sign Out (${user.name.split(" ")[0]})`;
      if (authIcon) authIcon.textContent = "logout";
    } else {
      if (titleEl) titleEl.textContent = "Sign In / Account";
      if (subEl) subEl.textContent = "Sign in to earn Karma";
      if (authLabel) authLabel.textContent = "Sign In / Account";
      if (authIcon) authIcon.textContent = "login";
    }
  }

  async function detectAndSyncUserLocation({ silent = true } = {}) {
    const geo = getGeo();
    const api = getApi();
    if (!geo) return null;
    try {
      const detected = await geo.detectCurrentLocation({ timeoutMs: 7000 });
      if (api && api.isAuthenticated()) {
        await api
          .updateLocation({
            lat: detected.lat,
            lng: detected.lng,
            approximateArea: detected.approximateArea,
            neighborhood: detected.neighborhood,
          })
          .catch(() => {});
      }
      syncAuthUI();
      if (!silent) showToast(`Location updated: ${detected.approximateArea}`);
      return detected;
    } catch (err) {
      if (!silent) showToast(err.message || "Could not detect GPS location", "warn");
      return null;
    }
  }

  function openAuthModal({ mode = "login", reason = "", onSuccess = null } = {}) {
    const api = getApi();
    const geo = getGeo();
    if (!api) {
      showToast("API client not loaded", "error");
      return;
    }

    const currentUser = api.getCurrentUser();
    if (currentUser && !reason) {
      openModal({
        title: "LocalTrust Account",
        html: `
          <div style="padding:12px;border-radius:10px;background:#f4f7f6;border:1px solid #dde5e4;margin-bottom:12px;">
            <div style="font-weight:700;color:#0f766e;font-size:15px;">${currentUser.name}</div>
            <div style="font-size:13px;color:#475569;margin-top:2px;">${currentUser.email || ""}</div>
            <div style="font-size:13px;color:#0f172a;margin-top:6px;">
              <strong>${currentUser.karmaPoints ?? 0} Karma Points</strong> · <span id="lt-acc-area">${currentUser.approximateArea || "Kazipara, Barasat"}</span>
            </div>
          </div>
          <button type="button" id="lt-acc-detect-loc" class="lt-btn" style="width:100%;margin-bottom:10px;display:inline-flex;align-items:center;justify-content:center;gap:6px;">
            <span class="material-symbols-outlined" style="font-size:18px;color:#0f766e;">my_location</span>
            <span>Detect &amp; Update My Location</span>
          </button>
          <p style="font-size:12px;color:#64748b;">Exact GPS coordinates stay private on the server; only your approximate locality is shown publicly.</p>
        `,
        actions: [
          {
            label: "Sign Out",
            danger: true,
            onClick: () => {
              api.clearAuth();
              saveState({ profile: null });
              syncAuthUI();
              window.dispatchEvent(new CustomEvent("localtrust:profile-hydrated"));
              showToast("Signed out of LocalTrust");
            },
          },
          { label: "Close", primary: true },
        ],
      });
      modalBody.querySelector("#lt-acc-detect-loc")?.addEventListener("click", async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        b.textContent = "Detecting location...";
        const loc = await detectAndSyncUserLocation({ silent: false });
        b.disabled = false;
        b.innerHTML = `<span class="material-symbols-outlined" style="font-size:18px;color:#0f766e;">my_location</span><span>Detect &amp; Update My Location</span>`;
        if (loc) {
          const areaEl = modalBody.querySelector("#lt-acc-area");
          if (areaEl) areaEl.textContent = loc.approximateArea;
        }
      });
      return;
    }

    let activeMode = mode === "register" ? "register" : "login";
    let pendingCoords = (geo && geo.getSavedDetectedLocation()) || null;

    function renderAuthModal() {
      const fallbackOpts = (geo ? geo.FALLBACK_LOCALITIES : [])
        .map((l) => `<option value="${l.label}">${l.label}</option>`)
        .join("");

      openModal({
        title: activeMode === "login" ? "Sign In to LocalTrust" : "Create Neighbor Account",
        html: `
          ${reason ? `<div style="padding:10px 12px;border-radius:8px;background:#fef3c7;color:#92400e;font-size:13px;margin-bottom:12px;">${reason}</div>` : ""}
          <div style="display:flex;gap:8px;margin-bottom:14px;">
            <button type="button" id="lt-tab-login" class="lt-btn ${activeMode === "login" ? "lt-btn-primary" : ""}" style="flex:1;">Sign In</button>
            <button type="button" id="lt-tab-register" class="lt-btn ${activeMode === "register" ? "lt-btn-primary" : ""}" style="flex:1;">Create Account</button>
          </div>
          ${activeMode === "register" ? `
            <label style="font-size:13px;font-weight:600;">Full Name</label>
            <input id="lt-auth-name" class="lt-input" placeholder="e.g., Ananya Roy" autocomplete="name" />
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:2px;">
              <label style="font-size:13px;font-weight:600;">Neighborhood / Locality</label>
              <button type="button" id="lt-reg-detect-loc" style="background:none;border:none;color:#0f766e;font-size:12px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:4px;padding:0;">
                <span class="material-symbols-outlined" style="font-size:15px;">my_location</span>
                <span>Detect My Location</span>
              </button>
            </div>
            <input id="lt-auth-area" class="lt-input" list="lt-auth-localities" value="${pendingCoords ? pendingCoords.approximateArea : ""}" placeholder="e.g., Kazipara, Barasat" />
            <datalist id="lt-auth-localities">${fallbackOpts}</datalist>
            <p id="lt-reg-geo-status" style="font-size:11.5px;color:#64748b;margin:-6px 0 10px;">
              ${pendingCoords && pendingCoords.source === "gps" ? "Location auto-detected via GPS (exact coordinates stay private)." : "Click Detect My Location or enter/select your Barasat/Kolkata locality."}
            </p>
          ` : ""}
          <label style="font-size:13px;font-weight:600;">Email</label>
          <input id="lt-auth-email" type="email" class="lt-input" placeholder="name@localtrust.in" autocomplete="email" />
          <label style="font-size:13px;font-weight:600;">Password</label>
          <input id="lt-auth-pass" type="password" class="lt-input" placeholder="Enter your password (min 6 chars)" autocomplete="${activeMode === "login" ? "current-password" : "new-password"}" />
          ${activeMode === "login" ? `
            <div id="lt-login-geo-banner" style="display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:8px;background:#f0fdfa;border:1px solid #99f6e4;font-size:12px;color:#0f766e;margin-bottom:8px;">
              <span class="material-symbols-outlined" style="font-size:16px;">my_location</span>
              <span id="lt-login-geo-text">Your current location is detected automatically on every Sign In (exact GPS stays private).</span>
            </div>
          ` : ""}
          <p id="lt-auth-error" style="display:none;color:#ba1a1a;font-size:12.5px;font-weight:600;margin-top:4px;"></p>
        `,
        actions: [
          { label: "Continue Browsing" },
          {
            label: activeMode === "login" ? "Sign In" : "Create Account",
            primary: true,
            onClick: (body) => {
              const errEl = body.querySelector("#lt-auth-error");
              const email = body.querySelector("#lt-auth-email")?.value.trim() || "";
              const password = body.querySelector("#lt-auth-pass")?.value || "";
              const name = body.querySelector("#lt-auth-name")?.value.trim() || "";
              const areaVal = body.querySelector("#lt-auth-area")?.value.trim() || "Kazipara, Barasat";

              if (!email || !password || (activeMode === "register" && !name)) {
                errEl.textContent = "Please fill in all required fields.";
                errEl.style.display = "block";
                return false;
              }
              if (activeMode === "register" && password.length < 6) {
                errEl.textContent = "Password must be at least 6 characters.";
                errEl.style.display = "block";
                return false;
              }

              errEl.style.display = "none";
              const submitBtn = modalFooter.querySelector(".lt-btn-primary");
              const loginGeoText = body.querySelector("#lt-login-geo-text");

              (async () => {
                try {
                  let data = null;
                  if (activeMode === "login") {
                    // STEP 1: Detect fresh user location FIRST on every Sign In
                    let detectedLoc = null;
                    if (geo) {
                      if (submitBtn) {
                        submitBtn.disabled = true;
                        submitBtn.textContent = "Detecting location...";
                      }
                      if (loginGeoText) {
                        loginGeoText.textContent = "Detecting your current GPS location before signing in...";
                      }
                      try {
                        detectedLoc = await geo.detectCurrentLocation({ timeoutMs: 6500, fresh: true });
                        if (loginGeoText) {
                          loginGeoText.textContent = `Detected: ${detectedLoc.approximateArea} · Saving login...`;
                        }
                      } catch {
                        if (loginGeoText) {
                          loginGeoText.textContent = "GPS unavailable — signing in with saved locality...";
                        }
                      }
                    }

                    // STEP 2: Authenticate and save newly detected location in MongoDB
                    if (submitBtn) {
                      submitBtn.disabled = true;
                      submitBtn.textContent = "Signing in...";
                    }
                    const loginPayload = {
                      email,
                      password,
                      ...(detectedLoc
                        ? {
                            approximateArea: detectedLoc.approximateArea,
                            neighborhood: detectedLoc.neighborhood,
                            exactLocation: { lat: detectedLoc.lat, lng: detectedLoc.lng },
                          }
                        : {}),
                    };
                    data = await api.login(loginPayload);
                  } else {
                    if (submitBtn) {
                      submitBtn.disabled = true;
                      submitBtn.textContent = "Creating account...";
                    }
                    const coords =
                      pendingCoords && Number.isFinite(pendingCoords.lat)
                        ? { lat: pendingCoords.lat, lng: pendingCoords.lng }
                        : geo
                          ? geo.getCoordsForLocality(areaVal)
                          : { lat: 22.7248, lng: 88.4789 };
                    data = await api.register({
                      name,
                      email,
                      password,
                      approximateArea: areaVal,
                      neighborhood: (pendingCoords && pendingCoords.neighborhood) || "Barasat, Kolkata, West Bengal",
                      exactLocation: { lat: coords.lat, lng: coords.lng },
                    });
                  }

                  // STEP 3: Persist login details & refresh UI across all views
                  if (data && data.user) saveState({ profile: data.user });
                  syncAuthUI();
                  window.dispatchEvent(new CustomEvent("localtrust:profile-hydrated"));
                  closeModal();
                  const areaNote = data && data.user && data.user.approximateArea ? ` (${data.user.approximateArea})` : "";
                  showToast(`Welcome, ${data.user.name}!${areaNote}`);
                  if (typeof onSuccess === "function") onSuccess(data.user);
                } catch (err) {
                  if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = activeMode === "login" ? "Sign In" : "Create Account";
                  }
                  errEl.textContent = err.isNetworkError
                    ? "Could not reach the LocalTrust backend (https://localtrust-app.onrender.com). If the server is waking up, wait a few seconds and try again."
                    : err.message;
                  errEl.style.display = "block";
                }
              })();
              return false;
            },
          },
        ],
      });

      modalBody.querySelector("#lt-tab-login")?.addEventListener("click", () => {
        activeMode = "login";
        renderAuthModal();
      });
      modalBody.querySelector("#lt-tab-register")?.addEventListener("click", () => {
        activeMode = "register";
        renderAuthModal();
      });
      modalBody.querySelector("#lt-reg-detect-loc")?.addEventListener("click", async (e) => {
        const btn = e.currentTarget;
        const areaField = modalBody.querySelector("#lt-auth-area");
        const statusEl = modalBody.querySelector("#lt-reg-geo-status");
        if (!geo) return;
        btn.disabled = true;
        if (statusEl) statusEl.textContent = "Detecting your GPS locality via OpenStreetMap...";
        try {
          const detected = await geo.detectCurrentLocation({ timeoutMs: 8000 });
          pendingCoords = detected;
          if (areaField) areaField.value = detected.approximateArea;
          if (statusEl) {
            statusEl.style.color = "#0f766e";
            statusEl.textContent = `Detected: ${detected.approximateArea} (exact GPS kept private).`;
          }
        } catch (err) {
          if (statusEl) {
            statusEl.style.color = "#b45309";
            statusEl.textContent = err.message;
          }
        } finally {
          btn.disabled = false;
        }
      });
    }

    renderAuthModal();
  }

  async function checkBackendOnline() {
    const api = getApi();
    if (!api) return false;
    try {
      await api.health();
      return true;
    } catch {
      return false;
    }
  }

  function bindGlobalNavigation() {
    // Bind shared sidebar Karma widget explicitly
    document.querySelectorAll(".lt-sb-karma").forEach((el) => {
      if (el.dataset.ltBound) return;
      el.dataset.ltBound = "1";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        const api = getApi();
        if (api && !api.isAuthenticated()) {
          openAuthModal();
        } else {
          navigateTo("karma_leaderboard_community_champions");
        }
      });
    });

    // Bind shared sidebar Auth trigger
    document.querySelectorAll(".lt-sb-auth-trigger").forEach((el) => {
      if (el.dataset.ltBound) return;
      el.dataset.ltBound = "1";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openAuthModal();
      });
    });

    // Bind shared sidebar Messages Inbox trigger
    document.querySelectorAll(".lt-sb-messages-trigger").forEach((el) => {
      if (el.dataset.ltBound) return;
      el.dataset.ltBound = "1";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        if (typeof window.ltCloseSidebar === "function") window.ltCloseSidebar();
        openMessagesInboxModal();
      });
    });

    syncAuthUI();
    syncNotificationBadges();
    window.addEventListener("localtrust:auth-changed", () => {
      syncAuthUI();
      refreshMessageInbox({ silent: true });
    });
    window.addEventListener("storage", (e) => {
      if (!e || !e.key || e.key.startsWith("localtrust_")) {
        syncAuthUI();
        window.dispatchEvent(new CustomEvent("localtrust:profile-hydrated"));
        refreshMessageInbox({ silent: true });
      }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        refreshMessageInbox({ silent: true });
      }
    });
    startMessageInboxPolling();
    const api = getApi();
    const geo = getGeo();
    if (api && api.isAuthenticated()) {
      api.getMe().then((res) => {
        if (res && res.user) saveState({ profile: res.user });
        syncAuthUI();
        window.dispatchEvent(new CustomEvent("localtrust:profile-hydrated"));
      }).catch(() => {});
      // Auto-detect location once per session for signed-in users
      if (geo && !geo.getSavedDetectedLocation()) {
        detectAndSyncUserLocation({ silent: true });
      }
    }

    document.querySelectorAll("a, button").forEach((el) => {
      if (el.dataset.ltBound) return;
      const text = getCleanText(el).toLowerCase();
      const icon = getIconName(el);

      // Keep screen-specific handlers free to bind first (we bind those before or exclude them)
      if (POST_TRIGGER_LABELS.has(text)) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          const preset = text.includes("alert") || text.includes("report") || text.includes("emergency")
            ? "safety"
            : text.includes("offer")
              ? "services"
              : "";
          navigateTo("post_creation_modal", preset ? { preset } : {});
        });
        return;
      }

      if (CATEGORY_NAV_LABELS.has(text) && el.tagName === "A") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          if (CURRENT_SCREEN === "local_feed_geo_fenced_radar") {
            applyFeedCategoryFilter(text);
          } else {
            navigateTo("local_feed_geo_fenced_radar", { category: text });
          }
        });
        return;
      }

      if (NAV_EXACT_MAP[text]) {
        // Don't hijack "List" / "Map" or "Services" filter pills on feed/directory/map unless it's a nav link or Map toggle
        if (text === "services" && el.tagName === "BUTTON") return;
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo(NAV_EXACT_MAP[text]);
        });
        return;
      }

      // Icon-only utility buttons
      if (!text && icon) {
        if (icon === "notifications") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            openNotificationsModal();
          });
        } else if (icon === "account_circle") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            navigateTo("account_profile_settings");
          });
        } else if (icon === "verified_user") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            openModal({
              title: "Verified Neighbor Status",
              html: `<p>Your address is verified within the <strong>Barasat, Kolkata (700124)</strong> geo-fence.</p>
                     <p style="margin-top:8px;">Current Standing: <strong>Trusted Local Hero · 1,250 Karma</strong></p>`,
              actions: [
                { label: "View Profile", onClick: () => navigateTo("account_profile_settings") },
                { label: "Close", primary: true },
              ],
            });
          });
        } else if (icon === "menu") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            if (typeof window.ltToggleSidebar === "function") {
              window.ltToggleSidebar();
              return;
            }
            const nav = document.querySelector("nav, aside");
            if (nav) {
              nav.classList.toggle("lt-mobile-drawer-open");
              showToast(nav.classList.contains("lt-mobile-drawer-open") ? "Navigation menu opened" : "Navigation menu closed");
            }
          });
        } else if (icon === "search") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            const searchInput = document.querySelector('input[type="text"], input[type="search"]');
            if (searchInput) {
              searchInput.focus();
              searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              openModal({
                title: "Quick Search LocalTrust",
                html: `<label style="font-size:13px;font-weight:600;">Search queries, businesses, or alerts</label>
                       <input id="lt-quick-search" class="lt-input" placeholder="e.g. plumber, road closure, pediatrician..." />`,
                actions: [
                  { label: "Cancel" },
                  {
                    label: "Search Feed",
                    primary: true,
                    onClick: (body) => {
                      const q = body.querySelector("#lt-quick-search").value.trim();
                      navigateTo("local_feed_geo_fenced_radar", q ? { q } : {});
                    },
                  },
                ],
              });
            }
          });
        } else if (icon === "chat_bubble") {
          el.dataset.ltBound = "1";
          el.addEventListener("click", (e) => {
            e.preventDefault();
            const ta = document.querySelector("textarea");
            if (ta) {
              ta.focus();
              ta.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              navigateTo("query_thread_detailed_responses");
            }
          });
        }
      }
    });
  }

  // ---------- Persist all form controls automatically on settings/wizard screens ----------
  function bindPersistentInputs(scopeKey) {
    const state = loadState();
    const saved = state[scopeKey] || {};
    const fields = document.querySelectorAll("input, textarea, select");
    fields.forEach((el, idx) => {
      if (el.type === "file") return;
      if (el.dataset && (el.dataset.profileField || el.dataset.profileToggle)) return;
      const key = el.id || el.name || `${el.type}_${idx}`;
      if (key in saved) {
        if (el.type === "checkbox" || el.type === "radio") {
          el.checked = !!saved[key];
        } else {
          el.value = saved[key];
        }
      }
      const handler = () => {
        const cur = loadState()[scopeKey] || {};
        cur[key] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
        saveState({ [scopeKey]: cur });
      };
      el.addEventListener("change", handler);
      if (el.tagName === "TEXTAREA" || ["text", "email", "tel", "url", "range"].includes(el.type)) {
        el.addEventListener("input", handler);
      }
    });
  }

  // ---------- Toggleable Counter Button Helper ----------
  function bindCounterToggle(btn, labelPrefix = "") {
    btn.dataset.ltBound = "1";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const active = btn.classList.toggle("lt-toggled");
      const raw = btn.innerHTML;
      const match = btn.textContent.match(/(\d+)/);
      if (match) {
        const current = parseInt(match[1], 10);
        const next = active ? current + 1 : Math.max(0, current - 1);
        // Replace only the number in text nodes
        const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (/\d+/.test(node.nodeValue)) {
            node.nodeValue = node.nodeValue.replace(/\d+/, String(next));
            break;
          }
        }
      }
      showToast(active ? `${labelPrefix || "Marked"} (+1)` : `${labelPrefix || "Removed"} (-1)`);
    });
  }

  // =====================================================================
  // SCREEN-SPECIFIC INTERACTIVITY
  // =====================================================================

  // 1. LOCAL FEED
  let feedCategory = "all";
  let feedSearch = "";
  let feedUrgentOnly = false;

  function applyFeedFilter() {
    const articles = Array.from(document.querySelectorAll("article"));
    let shown = 0;
    articles.forEach((art) => {
      const txt = art.textContent.toLowerCase();
      const catOk =
        feedCategory === "all" ||
        feedCategory === "all categories" ||
        txt.includes(feedCategory) ||
        (feedCategory === "medical" && (txt.includes("doctor") || txt.includes("pediatric") || txt.includes("clinic") || txt.includes("medical"))) ||
        (feedCategory === "services" && (txt.includes("plumb") || txt.includes("electric") || txt.includes("handyman") || txt.includes("service") || txt.includes("repair"))) ||
        (feedCategory === "playdate" && (txt.includes("park") || txt.includes("playdate") || txt.includes("kid") || txt.includes("school"))) ||
        (feedCategory === "pets" && (txt.includes("dog") || txt.includes("cat") || txt.includes("pet") || txt.includes("vet")));
      const searchOk = !feedSearch || txt.includes(feedSearch);
      const urgentOk = !feedUrgentOnly || txt.includes("urgent") || txt.includes("alert") || txt.includes("help");
      const visible = catOk && searchOk && urgentOk;
      art.style.display = visible ? "" : "none";
      if (visible) shown++;
    });

    if (feedViewCtrl) {
      feedViewCtrl.setEmpty(shown === 0 && articles.length > 0);
    }
  }

  function setActivePill(el, active) {
    el.classList.remove("bg-[#0f766e]", "text-white", "border-[#0f766e]", "bg-primary", "text-on-primary", "border-primary");
    el.classList.toggle("lt-active-pill", active);
    el.classList.toggle("bg-surface-container-lowest", !active);
    el.classList.toggle("text-on-surface-variant", !active);
    el.classList.toggle("border-outline-variant", !active);
  }

  function applyFeedCategoryFilter(cat) {
    feedCategory = cat.toLowerCase();
    document.querySelectorAll("button").forEach((b) => {
      const t = getCleanText(b).toLowerCase();
      if (["all categories", "medical", "services", "playdate", "pets"].includes(t)) {
        setActivePill(b, t === feedCategory || (feedCategory === "all" && t === "all categories"));
      }
    });
    applyFeedFilter();
    showToast(`Filtered feed: ${cat.charAt(0).toUpperCase() + cat.slice(1)}`);
  }

  function getDataModule() {
    return window.LocalTrustData || null;
  }

  function normalizePost(raw) {
    const mod = getDataModule();
    if (mod && typeof mod.normalizeQueryPost === "function") {
      return mod.normalizeQueryPost(raw);
    }
    return raw;
  }

  function formatPostMeta(post) {
    const mod = getDataModule();
    if (mod && typeof mod.formatCategoryMeta === "function") {
      return mod.formatCategoryMeta(post.category, post.categoryMeta);
    }
    return post.quickMeta || "";
  }

  function createViewState(viewKey, opts) {
    if (window.LocalTrustViewState && typeof window.LocalTrustViewState.createViewController === "function") {
      return window.LocalTrustViewState.createViewController(viewKey, opts);
    }
    return { setLoading() {}, setError() {}, setEmpty() {}, setState() {} };
  }

  function formatPostTime(ts) {
    if (!ts) return "Just now";
    const epoch = typeof ts === "number" ? ts : Date.parse(ts);
    if (!Number.isFinite(epoch)) return "Just now";
    const diffSec = Math.max(0, Math.floor((Date.now() - epoch) / 1000));
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return `${Math.floor(diffHr / 24)}d ago`;
  }

  let feedViewCtrl = null;

  function initLocalFeed() {
    // Inject newly created user posts from localStorage using normalized post shape
    const rawPosts = loadState().posts || [];
    const posts = rawPosts.map(normalizePost);
    const firstArticle = document.querySelector("article");
    const gridEl = firstArticle ? firstArticle.parentElement : null;

    feedViewCtrl = createViewState("Neighborhood Feed", {
      contentEl: gridEl,
      emptyTitle: "No matching neighborhood queries",
      emptySubtitle: "Try clearing your category or search filters, or post a new question to Barasat neighbors.",
      emptyActionLabel: "Reset Filters",
      onEmptyAction: () => {
        feedCategory = "all";
        feedSearch = "";
        feedUrgentOnly = false;
        const inp = document.querySelector('input[type="text"]');
        if (inp) inp.value = "";
        applyFeedCategoryFilter("all categories");
      },
      onRetry: (ctrl) => ctrl.setState({ isLoading: false, errorMessage: "", isEmpty: false }),
    });

    if (posts.length && firstArticle && gridEl) {
      const catIcons = {
        Services: "home_repair_service",
        Medical: "medical_services",
        "Tool Library": "build",
        General: "forum",
      };
      for (const post of [...posts].reverse()) {
        const card = document.createElement("article");
        card.dataset.postId = post.id;
        const isUrgent = Boolean(post.isUrgent);
        const isResolved = post.status === "Resolved";
        card.className = isUrgent
          ? "bg-surface-container-lowest border border-[#f59e0b] rounded-xl p-4 flex flex-col justify-between h-full gap-3 relative shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow lt-clickable-card"
          : "bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col justify-between h-full gap-3 relative shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow lt-clickable-card";
        const iconName = isUrgent ? "priority_high" : (catIcons[post.category] || "forum");
        const iconBg = isUrgent ? "#fef3c7" : "rgba(15, 118, 110, 0.12)";
        const iconColor = isUrgent ? "#d97706" : "#0f766e";
        const metaText = formatPostMeta(post);
        const locLabel = `${post.neighborhoodArea} · ${post.radiusKm} km`;

        card.innerHTML = `
          ${isUrgent ? '<div class="absolute top-0 left-0 w-full h-1 bg-[#f59e0b] rounded-t-xl"></div>' : ""}
          <div>
            <div class="flex justify-between items-start gap-2 mb-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style="background:${iconBg};color:${iconColor};">
                  <span class="material-symbols-outlined">${iconName}</span>
                </div>
                <div class="min-w-0">
                  <h3 class="text-headline-md font-headline-md text-on-surface leading-snug"></h3>
                  <div class="flex items-center flex-wrap gap-1.5 mt-0.5">
                    <span class="lt-cat-badge inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(15,118,110,0.12);color:#0f766e;"></span>
                    ${isUrgent ? '<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold" style="background:#fef3c7;color:#b45309;"><span class="material-symbols-outlined text-[13px]">error</span>Urgent</span>' : ""}
                    ${isResolved ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-[#0f766e]">Resolved</span>' : ""}
                    ${metaText ? '<span class="lt-quick-meta inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-container text-on-surface-variant"></span>' : ""}
                  </div>
                </div>
              </div>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant shrink-0">+${post.karmaReward} Karma</span>
            </div>
            <p class="lt-post-body text-body-md font-body-md text-on-surface-variant line-clamp-2 mt-2"></p>
          </div>
          <div class="flex justify-between items-center mt-auto pt-3 border-t border-outline-variant gap-2">
            <div class="flex flex-wrap gap-x-3 gap-y-1 text-label-sm font-label-sm text-outline">
              <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">location_on</span><span class="lt-post-loc"></span></span>
              <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">schedule</span>${formatPostTime(post.createdAt)}</span>
              ${post.voiceNote ? '<span class="flex items-center gap-1 text-primary"><span class="material-symbols-outlined text-[15px]">mic</span>Voice note</span>' : ""}
            </div>
            <div class="flex items-center gap-1 text-label-md font-label-md text-primary shrink-0">
              <span class="material-symbols-outlined text-[18px]">chat_bubble</span> ${post.replies || 0}
            </div>
          </div>
        `;
        card.querySelector("h3").textContent = post.title;
        card.querySelector(".lt-cat-badge").textContent = post.category;
        if (metaText) card.querySelector(".lt-quick-meta").textContent = metaText;
        card.querySelector(".lt-post-body").textContent = post.description;
        card.querySelector(".lt-post-loc").textContent = locLabel;
        card._ltPost = post;
        gridEl.insertBefore(card, firstArticle);
      }
    }

    // Make all feed cards clickable and store normalized selected post for thread view
    const seedPosts = (getDataModule() && getDataModule().INITIAL_QUERY_POSTS) || [];
    document.querySelectorAll("article").forEach((art, idx) => {
      art.classList.add("lt-clickable-card");
      art.addEventListener("click", (e) => {
        if (e.target.closest("button, a")) return;
        const postObj = art._ltPost || seedPosts[idx - posts.length] || normalizePost({
          id: art.dataset.postId || `feed_${idx}`,
          title: art.querySelector("h3")?.textContent.trim() || "Neighborhood Query",
          description: art.querySelector("p")?.textContent.trim() || "",
          isUrgent: art.textContent.toLowerCase().includes("urgent"),
          status: art.textContent.toLowerCase().includes("resolved") ? "Resolved" : "Open",
        });
        try {
          sessionStorage.setItem("localtrust_selected_post", JSON.stringify(postObj));
        } catch {}
        navigateTo(postObj.status === "Resolved" ? "query_thread_resolution" : "query_thread_detailed_responses");
      });
    });

    // Category filter buttons & List/Map/Filters buttons
    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      if (["all categories", "medical", "services", "playdate"].includes(t)) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => applyFeedCategoryFilter(t));
      } else if (t === "filters") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Feed Filters",
            html: `
              <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;cursor:pointer;">
                <input type="checkbox" id="lt-f-pets" ${feedCategory === "pets" ? "checked" : ""} />
                <span>Pets &amp; Lost Animals only</span>
              </label>
              <label style="display:flex;align-items:center;gap:8px;margin-bottom:12px;cursor:pointer;">
                <input type="checkbox" id="lt-f-urgent" ${feedUrgentOnly ? "checked" : ""} />
                <span>Show urgent / high-priority queries only</span>
              </label>
              <label style="font-size:13px;font-weight:600;display:block;">Geo-Fence Radius</label>
              <select id="lt-f-radius" class="lt-input">
                <option>Within 1 km</option>
                <option selected>Within 5 km</option>
                <option>Within 10 km</option>
              </select>
            `,
            actions: [
              {
                label: "Reset",
                onClick: () => {
                  feedCategory = "all";
                  feedSearch = "";
                  feedUrgentOnly = false;
                  const inp = document.querySelector('input[type="text"]');
                  if (inp) inp.value = "";
                  applyFeedCategoryFilter("all categories");
                  showToast("Filters reset");
                },
              },
              {
                label: "Apply Filters",
                primary: true,
                onClick: (body) => {
                  const petsOnly = body.querySelector("#lt-f-pets").checked;
                  feedUrgentOnly = body.querySelector("#lt-f-urgent").checked;
                  if (petsOnly) {
                    feedCategory = "pets";
                  } else if (feedCategory === "pets") {
                    feedCategory = "all";
                  }
                  applyFeedFilter();
                  showToast(petsOnly ? "Filtered feed: Pets" : "Feed filters applied");
                },
              },
            ],
          });
        });
      } else if (t === "list") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => showToast("Viewing Local Feed in List mode"));
      }
    });

    // Live search bar
    const searchInput = document.querySelector('input[type="text"]');
    if (searchInput) {
      if (URL_PARAMS.get("q")) {
        searchInput.value = URL_PARAMS.get("q");
        feedSearch = searchInput.value.toLowerCase();
      }
      searchInput.addEventListener("input", () => {
        feedSearch = searchInput.value.trim().toLowerCase();
        applyFeedFilter();
      });
    }

    if (URL_PARAMS.get("category")) {
      applyFeedCategoryFilter(URL_PARAMS.get("category"));
    } else if (feedSearch) {
      applyFeedFilter();
    }
  }

  // 2. POST CREATION MODAL
  function initPostCreation() {
    const form = document.getElementById("create-query-form") || document.querySelector("form");
    const titleInput = document.getElementById("queryTitle") || document.querySelector('input[type="text"]');
    const areaInput = document.getElementById("queryArea");
    const landmarkInput = document.getElementById("queryLandmark");
    const detailInput = document.getElementById("queryDescription") || document.querySelector("textarea");
    const descCounter = document.getElementById("desc-counter");
    const urgentInput = document.getElementById("queryUrgent") || document.querySelector('input[type="checkbox"]');
    const urgentBox = document.getElementById("urgent-box");
    const errCategory = document.getElementById("err-category");
    const errTitle = document.getElementById("err-title");
    const errDescription = document.getElementById("err-description");

    const PLACEHOLDERS = {
      services: "e.g., Need a plumber for leaking kitchen sink",
      medical: "e.g., Need pharmacy prescription pickup from Apollo Pharmacy near Champadali More",
      tool_library: "e.g., Borrowing a cordless drill for Saturday",
      general: "e.g., Lost golden retriever near Barasat Park",
    };

    const CATEGORY_LABELS = {
      services: "Services",
      medical: "Medical",
      tool_library: "Tool Library",
      general: "General",
    };

    const radios = Array.from(document.querySelectorAll('input[name="category"]'));
    const panels = Array.from(document.querySelectorAll("[data-cat-panel]"));

    function syncCategoryUI(selectedVal) {
      radios.forEach((r) => {
        const card = r.parentElement?.querySelector(".lt-cat-card");
        if (card) card.classList.toggle("is-selected", r.value === selectedVal);
      });
      panels.forEach((panel) => {
        const active = panel.dataset.catPanel === selectedVal;
        panel.classList.toggle("hidden", !active);
        panel.classList.toggle("grid", active);
      });
      if (titleInput && PLACEHOLDERS[selectedVal]) {
        titleInput.placeholder = PLACEHOLDERS[selectedVal];
      }
      if (errCategory) errCategory.classList.add("hidden");
    }

    const preset = (URL_PARAMS.get("preset") || "").toLowerCase();
    if (preset) {
      const targetVal = preset.includes("safety") ? "general" : preset.includes("tool") ? "tool_library" : preset;
      const matchRadio = radios.find((r) => r.value === targetVal);
      if (matchRadio) matchRadio.checked = true;
      if (preset.includes("safety") && urgentInput) {
        urgentInput.checked = true;
        if (urgentBox) urgentBox.classList.add("is-urgent");
      }
    }

    const initialRadio = radios.find((r) => r.checked) || radios[0];
    if (initialRadio) syncCategoryUI(initialRadio.value);

    radios.forEach((r) => {
      r.addEventListener("change", () => syncCategoryUI(r.value));
    });

    // Radius selector pills (1 km, 5 km, 10 km)
    let selectedRadius = "5 km";
    const radiusBtns = Array.from(document.querySelectorAll("[data-radius]"));
    radiusBtns.forEach((btn) => {
      btn.dataset.ltBound = "1";
      btn.addEventListener("click", () => {
        selectedRadius = btn.dataset.radius;
        radiusBtns.forEach((b) => b.classList.toggle("is-selected", b === btn));
      });
    });

    // Always start with blank, editable title/description/locality/custom fields (no pre-filled stale text)
    if (titleInput) titleInput.value = "";
    if (detailInput) detailInput.value = "";
    if (areaInput) areaInput.value = "";
    if (landmarkInput) landmarkInput.value = "";
    ["svcCustom", "medCustom", "toolCustom", "genCustom", "medUrgencyNote"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });

    // Dynamic "Other (Custom)" reveal toggle for every category dropdown
    const customSelects = Array.from(document.querySelectorAll("select[data-custom-target]"));
    function syncCustomToggle(sel) {
      const wrapId = sel.dataset.customTarget;
      const wrap = wrapId ? document.getElementById(wrapId) : null;
      const isOther = sel.value === "Other";
      if (wrap) wrap.classList.toggle("hidden", !isOther);
      const input = wrap ? wrap.querySelector("input") : null;
      const err = wrap ? wrap.querySelector('p[id^="err-"]') : null;
      if (!isOther) {
        if (input) input.classList.remove("lt-field-error");
        if (err) err.classList.add("hidden");
      } else if (input) {
        input.focus();
      }
    }
    customSelects.forEach((sel) => {
      syncCustomToggle(sel);
      sel.addEventListener("change", () => syncCustomToggle(sel));
      const wrap = document.getElementById(sel.dataset.customTarget);
      const input = wrap ? wrap.querySelector("input") : null;
      const err = wrap ? wrap.querySelector('p[id^="err-"]') : null;
      if (input) {
        input.addEventListener("input", () => {
          input.classList.remove("lt-field-error");
          if (err) err.classList.add("hidden");
        });
      }
    });

    // Live character counter + clear inline errors on input
    function updateCounter() {
      if (!detailInput || !descCounter) return;
      const len = detailInput.value.length;
      descCounter.textContent = `${len} / 500`;
    }
    if (detailInput) {
      updateCounter();
      detailInput.addEventListener("input", () => {
        updateCounter();
        detailInput.classList.remove("lt-field-error");
        if (errDescription) errDescription.classList.add("hidden");
      });
    }
    if (titleInput) {
      titleInput.addEventListener("input", () => {
        titleInput.classList.remove("lt-field-error");
        if (errTitle) errTitle.classList.add("hidden");
      });
    }

    // Urgent toggle visual highlight
    if (urgentInput) {
      urgentInput.addEventListener("change", () => {
        if (urgentBox) urgentBox.classList.toggle("is-urgent", urgentInput.checked);
      });
    }

    // Voice note recorder simulation
    let recording = false;
    let recTimer = null;
    let recSeconds = 0;
    let hasVoiceNote = false;

    function getCustomSpec(catKey) {
      if (catKey === "services") {
        return {
          selectEl: document.getElementById("svcType"),
          inputEl: document.getElementById("svcCustom"),
          errEl: document.getElementById("err-svcCustom"),
          label: "Please specify your custom service.",
        };
      }
      if (catKey === "medical") {
        return {
          selectEl: document.getElementById("medType"),
          inputEl: document.getElementById("medCustom"),
          errEl: document.getElementById("err-medCustom"),
          label: "Please specify your custom medical support.",
        };
      }
      if (catKey === "tool_library") {
        return {
          selectEl: document.getElementById("toolItem"),
          inputEl: document.getElementById("toolCustom"),
          errEl: document.getElementById("err-toolCustom"),
          label: "Please specify the custom tool or equipment.",
        };
      }
      return {
        selectEl: document.getElementById("genTopic"),
        inputEl: document.getElementById("genCustom"),
        errEl: document.getElementById("err-genCustom"),
        label: "Please specify your custom topic.",
      };
    }

    function buildCategoryMeta(catKey) {
      if (catKey === "services") {
        const selected = document.getElementById("svcType")?.value || "Plumbing (Pipe leak, tap, sink, drainage)";
        const customVal = document.getElementById("svcCustom")?.value.trim() || "";
        const isCustom = selected === "Other";
        return {
          serviceType: isCustom ? customVal : selected,
          selectedOption: selected,
          ...(isCustom ? { customService: customVal, customText: customVal } : {}),
          isCustom,
          timeWindow: document.getElementById("svcTime")?.value || "Today (Morning / Evening)",
        };
      }
      if (catKey === "medical") {
        const selected = document.getElementById("medType")?.value || "Medicine Pickup (Pharmacy prescription delivery)";
        const customVal = document.getElementById("medCustom")?.value.trim() || "";
        const isCustom = selected === "Other";
        return {
          supportType: isCustom ? customVal : selected,
          selectedOption: selected,
          ...(isCustom ? { customSupport: customVal, customText: customVal } : {}),
          isCustom,
          urgencyNote: document.getElementById("medUrgencyNote")?.value.trim() || "",
        };
      }
      if (catKey === "tool_library") {
        const selected = document.getElementById("toolItem")?.value || "Cordless Drill & Bit Set (Wall mounting, wood/metal drilling)";
        const customVal = document.getElementById("toolCustom")?.value.trim() || "";
        const isCustom = selected === "Other";
        return {
          itemNeeded: isCustom ? customVal : selected,
          selectedOption: selected,
          ...(isCustom ? { customItem: customVal, customText: customVal } : {}),
          isCustom,
          borrowDuration: document.getElementById("toolDuration")?.value || "1 Day",
        };
      }
      const selected = document.getElementById("genTopic")?.value || "Local Recommendation (Doctors, shops, eateries, schools)";
      const customVal = document.getElementById("genCustom")?.value.trim() || "";
      const isCustom = selected === "Other";
      return {
        topicTag: isCustom ? customVal : selected,
        selectedOption: selected,
        ...(isCustom ? { customTopic: customVal, customText: customVal } : {}),
        isCustom,
      };
    }

    function showError(inputEl, errEl, msg) {
      if (inputEl) inputEl.classList.add("lt-field-error");
      if (errEl) {
        errEl.textContent = msg;
        errEl.classList.remove("hidden");
      }
    }

    // Smart Location Badge + Current Detected vs Saved Home Locality switcher
    const postingBadge = document.getElementById("posting-near-badge");
    const geoStatusNote = document.getElementById("geo-status-note");
    const btnLocCurrent = document.getElementById("loc-mode-current");
    const btnLocHome = document.getElementById("loc-mode-home");
    const apiClient = getApi();
    const geoSvc = getGeo();
    const activeProf = getActiveProfile();
    const savedDetected = geoSvc ? geoSvc.getSavedDetectedLocation() : null;
    const savedHomeArea = activeProf.approximateArea || "Kazipara, Barasat";
    if (activeProf.defaultRadiusKm) {
      const targetRad = `${activeProf.defaultRadiusKm} km`;
      const matchBtn = radiusBtns.find((b) => b.dataset.radius === targetRad);
      if (matchBtn) {
        selectedRadius = targetRad;
        radiusBtns.forEach((b) => b.classList.toggle("is-selected", b === matchBtn));
      }
    }
    let activeCoords = savedDetected
      ? { lat: savedDetected.lat, lng: savedDetected.lng }
      : geoSvc
        ? geoSvc.getCoordsForLocality(savedHomeArea)
        : { lat: 22.7248, lng: 88.4789 };

    function updatePostingBadge() {
      const areaTxt = areaInput ? areaInput.value.trim() : "";
      if (postingBadge) {
        postingBadge.textContent = areaTxt
          ? `Posting near: ${areaTxt} • Exact GPS hidden`
          : "Enter your locality or use quick location buttons • Exact GPS hidden";
      }
    }

    function setLocModeUI(mode) {
      const isCur = mode === "current";
      const isHome = mode === "home";
      if (btnLocCurrent) {
        btnLocCurrent.classList.toggle("bg-[#0f766e]", isCur);
        btnLocCurrent.classList.toggle("text-white", isCur);
        btnLocCurrent.classList.toggle("border-[#0f766e]", isCur);
        btnLocCurrent.classList.toggle("bg-surface-container-lowest", !isCur);
        btnLocCurrent.classList.toggle("text-on-surface", !isCur);
      }
      if (btnLocHome) {
        btnLocHome.classList.toggle("bg-[#0f766e]", isHome);
        btnLocHome.classList.toggle("text-white", isHome);
        btnLocHome.classList.toggle("border-[#0f766e]", isHome);
        btnLocHome.classList.toggle("bg-surface-container-lowest", !isHome);
        btnLocHome.classList.toggle("text-on-surface", !isHome);
      }
    }

    if (areaInput) {
      updatePostingBadge();
      areaInput.addEventListener("input", () => {
        setLocModeUI("manual");
        updatePostingBadge();
        if (geoSvc && areaInput.value.trim()) {
          const ref = geoSvc.getCoordsForLocality(areaInput.value);
          activeCoords = { lat: ref.lat, lng: ref.lng };
        }
      });
    }
    setLocModeUI("manual");

    if (btnLocCurrent) {
      btnLocCurrent.dataset.ltBound = "1";
      btnLocCurrent.addEventListener("click", async () => {
        setLocModeUI("current");
        if (!geoSvc) return;
        if (geoStatusNote) geoStatusNote.textContent = "Checking current GPS...";
        try {
          const detected = await geoSvc.detectCurrentLocation({ timeoutMs: 8000 });
          activeCoords = { lat: detected.lat, lng: detected.lng };
          if (areaInput) areaInput.value = detected.approximateArea;
          updatePostingBadge();
          if (geoStatusNote) geoStatusNote.textContent = "Live GPS detected";
          if (apiClient && apiClient.isAuthenticated()) {
            apiClient
              .updateLocation({
                lat: detected.lat,
                lng: detected.lng,
                approximateArea: detected.approximateArea,
                neighborhood: detected.neighborhood,
              })
              .then(syncAuthUI)
              .catch(() => {});
          }
          showToast(`Using current locality: ${detected.approximateArea}`);
        } catch (err) {
          if (geoStatusNote) geoStatusNote.textContent = "GPS unavailable — choose locality below";
          showToast(err.message, "warn");
        }
      });
    }

    if (btnLocHome) {
      btnLocHome.dataset.ltBound = "1";
      btnLocHome.addEventListener("click", () => {
        setLocModeUI("home");
        const freshHome = getActiveProfile().approximateArea || savedHomeArea;
        if (areaInput) areaInput.value = freshHome;
        if (geoSvc) {
          const ref = geoSvc.getCoordsForLocality(freshHome);
          activeCoords = { lat: ref.lat, lng: ref.lng };
        }
        updatePostingBadge();
        if (geoStatusNote) geoStatusNote.textContent = "Using saved home locality";
      });
    }

    async function handleSubmit(e) {
      if (e) e.preventDefault();
      const checkedRadio = radios.find((r) => r.checked);
      const title = titleInput ? titleInput.value.trim() : "";
      const description = detailInput ? detailInput.value.trim() : "";
      let firstInvalid = null;

      if (!checkedRadio) {
        showError(null, errCategory, "Please select a category.");
        firstInvalid = errCategory;
      } else {
        const customSpec = getCustomSpec(checkedRadio.value);
        if (customSpec.selectEl && customSpec.selectEl.value === "Other") {
          const cVal = customSpec.inputEl ? customSpec.inputEl.value.trim() : "";
          if (!cVal) {
            showError(customSpec.inputEl, customSpec.errEl, customSpec.label);
            if (!firstInvalid) firstInvalid = customSpec.inputEl;
          }
        }
      }
      if (!title) {
        showError(titleInput, errTitle, "Please enter a clear query title.");
        if (!firstInvalid) firstInvalid = titleInput;
      }
      if (!description) {
        showError(detailInput, errDescription, "Please provide a brief description so neighbors can help.");
        if (!firstInvalid) firstInvalid = detailInput;
      }

      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        if (typeof firstInvalid.focus === "function") firstInvalid.focus();
        showToast("Please fill in the required fields", "warn");
        return;
      }

      const catKey = checkedRadio.value;
      const area = areaInput?.value.trim() || savedHomeArea;
      const landmark = landmarkInput?.value.trim() || "";
      const isUrgent = Boolean(urgentInput && urgentInput.checked);
      const radiusKm = parseInt(String(selectedRadius), 10) || 5;
      const approximateArea = landmark ? `${area} · ${landmark}` : area;
      const category = CATEGORY_LABELS[catKey] || "General";
      const categoryMeta = buildCategoryMeta(catKey);
      const exactLocation = activeCoords && Number.isFinite(activeCoords.lat) ? activeCoords : null;

      const submitBtn = document.querySelector('button[type="submit"], button[form="create-query-form"]');
      const originalBtnHtml = submitBtn ? submitBtn.innerHTML : "";
      const setSubmitting = (busy) => {
        if (!submitBtn) return;
        submitBtn.disabled = busy;
        submitBtn.innerHTML = busy
          ? `<span class="material-symbols-outlined text-[18px]">hourglass_top</span><span>Posting...</span>`
          : originalBtnHtml;
      };

      const finishSuccess = (savedPost, modeLabel) => {
        if (form) form.reset();
        if (urgentBox) urgentBox.classList.remove("is-urgent");
        hasVoiceNote = false;
        updateCounter();
        showToast(
          savedPost.isUrgent
            ? `Urgent query posted${modeLabel ? " " + modeLabel : ""}!`
            : `Query posted to your neighborhood feed${modeLabel ? " " + modeLabel : ""}!`
        );
        setTimeout(() => navigateTo("local_feed_geo_fenced_radar"), 450);
      };

      const api = getApi();
      if (api) {
        if (!api.isAuthenticated()) {
          const online = await checkBackendOnline();
          if (online) {
            openAuthModal({
              reason: "Sign in to publish your query to the live neighborhood feed and earn Karma.",
              onSuccess: () => handleSubmit(),
            });
            return;
          }
        } else {
          const curUser = api.getCurrentUser();
          setSubmitting(true);
          try {
            const res = await api.createQuery({
              category,
              title,
              description,
              radiusKm,
              isUrgent,
              categoryMeta,
              approximateArea,
              neighborhoodArea: approximateArea,
              exactLocation,
              ...(curUser
                ? {
                    authorId: curUser.id || curUser._id,
                    authorName: curUser.name,
                    authorAvatar: curUser.avatarUrl || "",
                    authorKarma: curUser.karmaPoints ?? 0,
                  }
                : {}),
            });
            if (res.user) {
              api.setAuth(api.getToken(), res.user);
              syncAuthUI();
            }
            setSubmitting(false);
            const karmaTag = res.karmaAwarded ? `(+${res.karmaAwarded} Karma)` : "(saved)";
            finishSuccess(normalizePost(res.query), karmaTag);
            return;
          } catch (err) {
            setSubmitting(false);
            if (!err.isNetworkError) {
              if (err.status === 401) {
                openAuthModal({ reason: "Your session expired. Sign in again to post your query.", onSuccess: () => handleSubmit() });
                return;
              }
              showError(titleInput, errTitle, err.message);
              showToast(err.message, "error");
              return;
            }
          }
        }
      }

      // Local offline fallback when backend isn't running yet
      const normalized = normalizePost({
        id: `q_${Date.now()}`,
        category,
        title,
        description,
        radiusKm,
        isUrgent,
        categoryMeta,
        status: "Open",
        authorName: getActiveProfile().name || "Verified Neighbor",
        neighborhoodArea: approximateArea,
        voiceNote: hasVoiceNote,
        createdAt: new Date().toISOString(),
        replies: 0,
      });
      if (exactLocation) {
        normalized.approxCoords = {
          lat: Number((exactLocation.lat + 0.0012).toFixed(4)),
          lng: Number((exactLocation.lng - 0.0012).toFixed(4)),
        };
      }

      const state = loadState();
      const posts = (state.posts || []).map(normalizePost);
      posts.unshift(normalized);
      saveState({ posts });
      finishSuccess(normalized, "(local preview)");
    }

    if (form) {
      form.addEventListener("submit", handleSubmit);
    }

    document.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.ltBound) return;
      const t = getCleanText(btn).toLowerCase();
      const icon = getIconName(btn);
      if (t === "cancel" || icon === "close") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          if (recording) clearInterval(recTimer);
          goBack("local_feed_geo_fenced_radar");
        });
      } else if (t.includes("record voice note")) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          recording = !recording;
          if (recording) {
            recSeconds = 0;
            btn.classList.add("lt-toggled");
            const updateLabel = () => {
              btn.innerHTML = `<span class="material-symbols-outlined text-[16px]">stop_circle</span><span>Stop (0:${String(recSeconds).padStart(2, "0")})</span>`;
            };
            updateLabel();
            recTimer = setInterval(() => {
              recSeconds++;
              updateLabel();
            }, 1000);
            showToast("Recording voice note...");
          } else {
            clearInterval(recTimer);
            hasVoiceNote = true;
            btn.classList.remove("lt-toggled");
            btn.innerHTML = `<span class="material-symbols-outlined text-[16px]">check_circle</span><span>Voice Note (0:${String(Math.max(1, recSeconds)).padStart(2, "0")})</span>`;
            showToast("Voice note attached to your query");
          }
        });
      } else if (t.includes("post query") || t.includes("publish query") || t.includes("post to neighborhood")) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", handleSubmit);
      }
    });
  }

  // 3. COMMERCIAL DIRECTORY (with Storefront Photo Upload, Timings, Days/Date, Structured Location & Owner Edit)
  function compressShopPhotoFile(file, maxWidth = 800, maxHeight = 600) {
    return new Promise((resolve, reject) => {
      const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!file || (file.type && !allowed.includes(file.type.toLowerCase()))) {
        reject(new Error("Please choose a JPG, PNG, or WebP shop photo."));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error("Shop photo exceeds the 5MB limit. Please choose a smaller image."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid or corrupted image file."));
        img.onload = () => {
          const srcW = img.naturalWidth || img.width || maxWidth;
          const srcH = img.naturalHeight || img.height || maxHeight;
          const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
          const outW = Math.max(1, Math.round(srcW * scale));
          const outH = Math.max(1, Math.round(srcH * scale));

          const canvas = document.createElement("canvas");
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(String(reader.result || ""));
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outW, outH);
          ctx.drawImage(img, 0, 0, outW, outH);

          let dataUrl = canvas.toDataURL("image/webp", 0.82);
          if (!dataUrl || !dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          }
          resolve(dataUrl);
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function formatTime12h(time24) {
    const m = String(time24 || "").match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return String(time24 || "").trim();
    let h = parseInt(m[1], 10);
    const suffix = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m[2]} ${suffix}`;
  }

  function summarizeBizDays(days) {
    const valid = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const list = Array.isArray(days) ? valid.filter((d) => days.includes(d)) : [];
    if (list.length === 7) return "All 7 Days";
    if (list.length === 6 && !list.includes("Sun")) return "Mon–Sat";
    if (list.length === 5 && !list.includes("Sat") && !list.includes("Sun")) return "Mon–Fri";
    return list.length ? list.join(", ") : "Mon–Sat";
  }

  function formatSpecialDateLabel(isoDate) {
    if (!isoDate) return "";
    const d = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return String(isoDate);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }

  function getCategoryVisual(category) {
    const c = String(category || "").toLowerCase();
    if (c.includes("food") || c.includes("cafe") || c.includes("bakery")) {
      return { icon: "restaurant", bg: "linear-gradient(135deg,#fef3c7 0%,#fde68a 100%)", color: "#92400e" };
    }
    if (c.includes("health") || c.includes("pharm") || c.includes("clinic")) {
      return { icon: "local_pharmacy", bg: "linear-gradient(135deg,#fee2e2 0%,#fecaca 100%)", color: "#991b1b" };
    }
    if (c.includes("home") || c.includes("plumb") || c.includes("electric") || c.includes("repair")) {
      return { icon: "home_repair_service", bg: "linear-gradient(135deg,#ccfbf1 0%,#99f6e4 100%)", color: "#0f766e" };
    }
    return { icon: "storefront", bg: "linear-gradient(135deg,#d0e4e1 0%,#a2d2ce 100%)", color: "#1e4e4c" };
  }

  function initDirectory() {
    let activeCat = "all";
    let searchTerm = "";
    let liveBusinesses = [];
    const bizMapById = new Map();

    const cardsGrid = Array.from(document.querySelectorAll("div")).find(
      (d) => d.className && d.className.includes("grid") && d.querySelectorAll("button").length >= 4 && d.textContent.includes("View Profile")
    );

    function openBusinessFormModal({ mode = "create", business = null, onSaved = null } = {}) {
      const api = getApi();
      const geo = getGeo();
      if (api && !api.isAuthenticated()) {
        openAuthModal({
          reason:
            mode === "edit"
              ? "Sign in as the business owner to edit this listing."
              : "Sign in to register your business so neighbors can discover and message you.",
          onSuccess: () => openBusinessFormModal({ mode, business, onSaved }),
        });
        return;
      }

      const isEdit = mode === "edit" && business;
      let uploadedImageUrl = (isEdit && business.imageUrl) || "";
      const initDays =
        isEdit && Array.isArray(business.workingDays) && business.workingDays.length
          ? business.workingDays
          : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const init24x7 = Boolean(isEdit && business.is24x7);
      const initOpen = (isEdit && business.openingTime) || "10:00";
      const initClose = (isEdit && business.closingTime) || "21:00";
      const initCat = (isEdit && business.category) || "Retail";
      const catOptions = ["Retail", "Home Services", "Food & Drink", "Health", "Education & Coaching", "Other"];
      const allDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

      const previewHtml = uploadedImageUrl
        ? `<img id="lt-biz-photo-img" src="${uploadedImageUrl}" alt="Shop preview" style="width:100%;height:100%;object-fit:cover;" />`
        : `<div id="lt-biz-photo-placeholder" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#475569;height:100%;">
             <span class="material-symbols-outlined" style="font-size:32px;color:#0f766e;">add_a_photo</span>
             <span style="font-size:12.5px;font-weight:600;">Upload Storefront / Shop Photo (JPG, PNG, WebP · max 5MB)</span>
           </div>`;

      openModal({
        title: isEdit ? `Edit Business · ${business.name}` : "Register Local Business",
        html: `
          <div style="display:flex;flex-direction:column;gap:14px;">
            <!-- 1. Storefront Photo Upload -->
            <div>
              <label style="font-size:13px;font-weight:700;color:#0f172a;display:block;margin-bottom:6px;">Storefront / Shop Photo</label>
              <div id="lt-biz-photo-box" style="width:100%;height:150px;border-radius:10px;border:1.5px dashed #94a3b8;background:#f4f7f6;overflow:hidden;cursor:pointer;position:relative;">
                ${previewHtml}
              </div>
              <input id="lt-biz-photo-input" type="file" accept="image/jpeg,image/png,image/webp" style="display:none;" />
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;flex-wrap:wrap;">
                <div style="display:flex;gap:8px;">
                  <button type="button" id="lt-biz-photo-btn" class="lt-btn" style="font-size:12px;padding:5px 10px;">Upload Storefront Photo</button>
                  <button type="button" id="lt-biz-photo-clear" class="lt-btn" style="font-size:12px;padding:5px 10px;${uploadedImageUrl ? "" : "display:none;"}">Remove Photo</button>
                </div>
                <span id="lt-biz-photo-status" style="font-size:11.5px;color:#64748b;">${uploadedImageUrl ? "Photo attached" : "Optional · auto-resized to 800px"}</span>
              </div>
            </div>

            <!-- 2. Name, Category, Phone -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <div style="grid-column:span 2;">
                <label for="lt-biz-name" style="font-size:12.5px;font-weight:600;color:#0f172a;">Business / Shop Name *</label>
                <input id="lt-biz-name" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.name : "")}" placeholder="e.g., Gift Store Barasat, Sen Electricals" />
              </div>
              <div>
                <label for="lt-biz-cat" style="font-size:12.5px;font-weight:600;color:#0f172a;">Category</label>
                <select id="lt-biz-cat" class="lt-input" style="margin-bottom:0;">
                  ${catOptions.map((c) => `<option value="${c}" ${c === initCat ? "selected" : ""}>${c}</option>`).join("")}
                </select>
              </div>
              <div>
                <label for="lt-biz-phone" style="font-size:12.5px;font-weight:600;color:#0f172a;">Phone Number</label>
                <input id="lt-biz-phone" type="tel" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.phone || "" : "")}" placeholder="e.g., +91 98300 XXXXX" />
              </div>
              <div style="grid-column:span 2;">
                <label for="lt-biz-desc" style="font-size:12.5px;font-weight:600;color:#0f172a;">Short Description</label>
                <textarea id="lt-biz-desc" class="lt-input" style="margin-bottom:0;" rows="2" maxlength="500" placeholder="Products, services, or local specialty...">${escHtml(isEdit ? business.description || "" : "")}</textarea>
              </div>
            </div>

            <!-- 3. Opening & Closing Timings -->
            <div style="padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:700;color:#0f172a;">Opening &amp; Closing Timings</span>
                <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#0f766e;cursor:pointer;">
                  <input id="lt-biz-24x7" type="checkbox" ${init24x7 ? "checked" : ""} />
                  <span>Open 24/7</span>
                </label>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" data-time-preset="09:00|21:00" class="lt-btn" style="font-size:11.5px;padding:4px 9px;">9 AM – 9 PM</button>
                <button type="button" data-time-preset="10:00|21:00" class="lt-btn" style="font-size:11.5px;padding:4px 9px;">10 AM – 9 PM</button>
                <button type="button" data-time-preset="08:00|22:00" class="lt-btn" style="font-size:11.5px;padding:4px 9px;">8 AM – 10 PM</button>
              </div>
              <div id="lt-biz-time-inputs" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;${init24x7 ? "opacity:0.45;pointer-events:none;" : ""}">
                <div>
                  <label for="lt-biz-open" style="font-size:12px;font-weight:600;color:#475569;">Opening Time</label>
                  <input id="lt-biz-open" type="time" class="lt-input" style="margin-bottom:0;" value="${escHtml(initOpen)}" />
                </div>
                <div>
                  <label for="lt-biz-close" style="font-size:12px;font-weight:600;color:#475569;">Closing Time</label>
                  <input id="lt-biz-close" type="time" class="lt-input" style="margin-bottom:0;" value="${escHtml(initClose)}" />
                </div>
              </div>
              <div id="lt-biz-timing-preview" style="font-size:12px;color:#0f766e;font-weight:600;"></div>
            </div>

            <!-- 4. Working Days & Optional Date -->
            <div style="padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:700;color:#0f172a;">Working Days &amp; Date</span>
                <div style="display:flex;gap:6px;">
                  <button type="button" data-days-preset="monsat" class="lt-btn" style="font-size:11px;padding:3px 8px;">Mon–Sat</button>
                  <button type="button" data-days-preset="all7" class="lt-btn" style="font-size:11px;padding:3px 8px;">All 7 Days</button>
                  <button type="button" data-days-preset="monfri" class="lt-btn" style="font-size:11px;padding:3px 8px;">Mon–Fri</button>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                ${allDays
                  .map(
                    (d) => `
                  <label style="display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;font-size:12px;font-weight:600;cursor:pointer;">
                    <input type="checkbox" name="lt-biz-day" value="${d}" ${initDays.includes(d) ? "checked" : ""} />
                    <span>${d}</span>
                  </label>
                `
                  )
                  .join("")}
              </div>
              <div>
                <label for="lt-biz-special-date" style="font-size:12px;font-weight:600;color:#475569;">Opening / Launch / Offer Date (Optional)</label>
                <input id="lt-biz-special-date" type="date" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.specialDate || "" : "")}" />
              </div>
            </div>

            <!-- 5. Structured Location -->
            <div style="padding:12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <span style="font-size:13px;font-weight:700;color:#0f172a;">Shop Location</span>
                <button type="button" id="lt-biz-use-loc" class="lt-btn" style="font-size:11.5px;padding:4px 10px;display:inline-flex;align-items:center;gap:4px;color:#0f766e;border-color:#0f766e;">
                  <span class="material-symbols-outlined" style="font-size:15px;">my_location</span>
                  <span>Use Current Location</span>
                </button>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div style="grid-column:span 2;">
                  <label for="lt-biz-street" style="font-size:12px;font-weight:600;color:#475569;">Street / Shop Address</label>
                  <input id="lt-biz-street" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.streetAddress || "" : "")}" placeholder="e.g., Shop 4, Jessore Road Market" />
                </div>
                <div>
                  <label for="lt-biz-landmark" style="font-size:12px;font-weight:600;color:#475569;">Landmark</label>
                  <input id="lt-biz-landmark" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.landmark || "" : "")}" placeholder="e.g., Near Champadali More" />
                </div>
                <div>
                  <label for="lt-biz-locality" style="font-size:12px;font-weight:600;color:#475569;">Locality / Area</label>
                  <input id="lt-biz-locality" list="lt-biz-barasat-localities" class="lt-input" style="margin-bottom:0;" value="${escHtml(isEdit ? business.locality || "" : "")}" placeholder="e.g., Champadali, Barasat" />
                  <datalist id="lt-biz-barasat-localities">
                    <option value="Champadali, Barasat"></option>
                    <option value="Kazipara, Barasat"></option>
                    <option value="Colony More, Barasat"></option>
                    <option value="Kalikapur, Barasat"></option>
                    <option value="Nandagarh, Barasat"></option>
                    <option value="Banamalipur, Barasat"></option>
                    <option value="Ramkrishnapur, Barasat"></option>
                    <option value="Barasat"></option>
                  </datalist>
                </div>
                <div>
                  <label for="lt-biz-pin" style="font-size:12px;font-weight:600;color:#475569;">PIN Code</label>
                  <input id="lt-biz-pin" class="lt-input" style="margin-bottom:0;" maxlength="10" value="${escHtml(isEdit ? business.pinCode || "700124" : "700124")}" placeholder="700124" />
                </div>
              </div>
            </div>

            <p id="lt-biz-form-err" style="display:none;color:#ba1a1a;font-size:12.5px;font-weight:600;margin:0;"></p>
          </div>
        `,
        actions: [
          { label: "Cancel" },
          {
            label: isEdit ? "Save Changes" : "Register Business",
            primary: true,
            onClick: (body) => {
              const errEl = body.querySelector("#lt-biz-form-err");
              const nameVal = body.querySelector("#lt-biz-name")?.value.trim() || "";
              if (!nameVal) {
                errEl.textContent = "Business name is required.";
                errEl.style.display = "block";
                body.querySelector("#lt-biz-name")?.focus();
                return false;
              }
              errEl.style.display = "none";

              const is24x7 = Boolean(body.querySelector("#lt-biz-24x7")?.checked);
              const openingTime = body.querySelector("#lt-biz-open")?.value || "10:00";
              const closingTime = body.querySelector("#lt-biz-close")?.value || "21:00";
              const timingsLabel = is24x7 ? "Open 24/7" : `${formatTime12h(openingTime)} – ${formatTime12h(closingTime)}`;
              const checkedDays = Array.from(body.querySelectorAll('input[name="lt-biz-day"]:checked')).map((c) => c.value);
              const workingDays = checkedDays.length ? checkedDays : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              const workingDaysLabel = summarizeBizDays(workingDays);

              const payload = {
                name: nameVal,
                category: body.querySelector("#lt-biz-cat")?.value || "Retail",
                phone: body.querySelector("#lt-biz-phone")?.value.trim() || "",
                description: body.querySelector("#lt-biz-desc")?.value.trim() || "",
                imageUrl: uploadedImageUrl,
                is24x7,
                openingTime,
                closingTime,
                timingsLabel,
                workingDays,
                workingDaysLabel,
                specialDate: body.querySelector("#lt-biz-special-date")?.value || "",
                streetAddress: body.querySelector("#lt-biz-street")?.value.trim() || "",
                landmark: body.querySelector("#lt-biz-landmark")?.value.trim() || "",
                locality: body.querySelector("#lt-biz-locality")?.value.trim() || "Barasat",
                pinCode: body.querySelector("#lt-biz-pin")?.value.trim() || "700124",
              };

              const submitBtn = modalFooter.querySelector(".lt-btn-primary");
              if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = isEdit ? "Saving..." : "Registering...";
              }

              const req = isEdit
                ? api.updateBusiness(business.id, payload)
                : api.createBusiness(payload);

              req
                .then(async (res) => {
                  closeModal();
                  showToast(isEdit ? `Updated ${nameVal}!` : `${nameVal} is now live in Local Directory!`);
                  await hydrateDirectoryFromApi();
                  if (typeof onSaved === "function" && res && res.business) onSaved(res.business);
                })
                .catch((err) => {
                  if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = isEdit ? "Save Changes" : "Register Business";
                  }
                  errEl.textContent = err.message || "Failed to save business.";
                  errEl.style.display = "block";
                });
              return false;
            },
          },
        ],
      });

      const box = modalBackdrop && modalBackdrop.querySelector("#lt-modal-box");
      if (box) box.style.maxWidth = "640px";

      // Wire photo upload + compression + live preview
      const photoInput = modalBody.querySelector("#lt-biz-photo-input");
      const photoBox = modalBody.querySelector("#lt-biz-photo-box");
      const photoBtn = modalBody.querySelector("#lt-biz-photo-btn");
      const photoClear = modalBody.querySelector("#lt-biz-photo-clear");
      const photoStatus = modalBody.querySelector("#lt-biz-photo-status");

      function renderPhotoPreview(url) {
        if (!photoBox) return;
        if (url) {
          photoBox.innerHTML = `<img id="lt-biz-photo-img" src="${url}" alt="Shop preview" style="width:100%;height:100%;object-fit:cover;" />`;
          if (photoClear) photoClear.style.display = "";
        } else {
          photoBox.innerHTML = `<div id="lt-biz-photo-placeholder" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#475569;height:100%;">
            <span class="material-symbols-outlined" style="font-size:32px;color:#0f766e;">add_a_photo</span>
            <span style="font-size:12.5px;font-weight:600;">Upload Storefront / Shop Photo (JPG, PNG, WebP · max 5MB)</span>
          </div>`;
          if (photoClear) photoClear.style.display = "none";
        }
      }

      const openPicker = (e) => {
        e.preventDefault();
        photoInput?.click();
      };
      photoBox?.addEventListener("click", openPicker);
      photoBtn?.addEventListener("click", openPicker);
      photoClear?.addEventListener("click", () => {
        uploadedImageUrl = "";
        renderPhotoPreview("");
        if (photoStatus) photoStatus.textContent = "Photo removed";
      });
      photoInput?.addEventListener("change", async () => {
        const file = photoInput.files && photoInput.files[0];
        if (!file) return;
        if (photoStatus) {
          photoStatus.style.color = "#475569";
          photoStatus.textContent = "Compressing photo...";
        }
        try {
          const dataUrl = await compressShopPhotoFile(file, 800, 600);
          uploadedImageUrl = dataUrl;
          renderPhotoPreview(dataUrl);
          const kb = Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024));
          if (photoStatus) {
            photoStatus.style.color = "#0f766e";
            photoStatus.textContent = `Photo ready (${kb} KB compressed)`;
          }
        } catch (err) {
          if (photoStatus) {
            photoStatus.style.color = "#ba1a1a";
            photoStatus.textContent = err.message;
          }
        }
        photoInput.value = "";
      });

      // Wire timing preview, presets & 24/7 toggle
      const cb24 = modalBody.querySelector("#lt-biz-24x7");
      const openInp = modalBody.querySelector("#lt-biz-open");
      const closeInp = modalBody.querySelector("#lt-biz-close");
      const timeWrap = modalBody.querySelector("#lt-biz-time-inputs");
      const timePreview = modalBody.querySelector("#lt-biz-timing-preview");

      function syncTimingPreview() {
        const is24 = Boolean(cb24 && cb24.checked);
        if (timeWrap) {
          timeWrap.style.opacity = is24 ? "0.45" : "1";
          timeWrap.style.pointerEvents = is24 ? "none" : "auto";
        }
        if (timePreview) {
          timePreview.textContent = is24
            ? "Shown on card: Open 24/7"
            : `Shown on card: ${formatTime12h(openInp?.value || "10:00")} – ${formatTime12h(closeInp?.value || "21:00")}`;
        }
      }
      cb24?.addEventListener("change", syncTimingPreview);
      openInp?.addEventListener("input", syncTimingPreview);
      closeInp?.addEventListener("input", syncTimingPreview);
      modalBody.querySelectorAll("[data-time-preset]").forEach((pBtn) => {
        pBtn.addEventListener("click", () => {
          const [o, c] = pBtn.dataset.timePreset.split("|");
          if (cb24) cb24.checked = false;
          if (openInp) openInp.value = o;
          if (closeInp) closeInp.value = c;
          syncTimingPreview();
        });
      });
      syncTimingPreview();

      // Wire day presets
      modalBody.querySelectorAll("[data-days-preset]").forEach((dBtn) => {
        dBtn.addEventListener("click", () => {
          const p = dBtn.dataset.daysPreset;
          const set =
            p === "all7"
              ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
              : p === "monfri"
                ? ["Mon", "Tue", "Wed", "Thu", "Fri"]
                : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          modalBody.querySelectorAll('input[name="lt-biz-day"]').forEach((c) => {
            c.checked = set.includes(c.value);
          });
        });
      });

      // Wire Use Current Location button
      modalBody.querySelector("#lt-biz-use-loc")?.addEventListener("click", async (e) => {
        const locBtn = e.currentTarget;
        if (!geo) return;
        locBtn.disabled = true;
        const orig = locBtn.innerHTML;
        locBtn.textContent = "Detecting...";
        try {
          const det = await geo.detectCurrentLocation({ timeoutMs: 8000 });
          const locField = modalBody.querySelector("#lt-biz-locality");
          const pinField = modalBody.querySelector("#lt-biz-pin");
          if (locField) locField.value = det.approximateArea.replace(/\s*\(\d{6}\)\s*$/, "").trim();
          const pinMatch = String(det.approximateArea || "").match(/\b(7\d{5})\b/);
          if (pinField && pinMatch) pinField.value = pinMatch[1];
          showToast(`Location detected: ${det.approximateArea}`);
        } catch (err) {
          showToast(err.message || "Could not detect location", "warn");
        } finally {
          locBtn.disabled = false;
          locBtn.innerHTML = orig;
        }
      });
    }

    function createBusinessCardEl(b) {
      const api = getApi();
      const me = api && api.isAuthenticated() ? api.getCurrentUser() : null;
      const myId = me ? String(me.id || me._id || "") : "";
      const isOwner = Boolean(myId && b.ownerId && String(b.ownerId) === myId);

      if (b.id) bizMapById.set(String(b.id), b);

      const card = document.createElement("div");
      card.className = "bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between h-full group";
      card.dataset.ltDynamicBiz = "1";
      card.dataset.businessId = b.id || b._id || "";
      card.dataset.businessName = b.name || "Local Business";
      card.dataset.ownerId = b.ownerId || "";
      card.dataset.ownerName = b.ownerName || "";
      card.dataset.phone = b.phone || "";

      const vis = getCategoryVisual(b.category);
      const timings = b.timingsLabel || (b.is24x7 ? "Open 24/7" : "10:00 AM – 9:00 PM");
      const daysLabel = b.workingDaysLabel || summarizeBizDays(b.workingDays);
      const specialDateTxt = formatSpecialDateLabel(b.specialDate);
      const addr = b.addressSummary || b.address || "Barasat, Kolkata (700124)";

      const bannerMedia = b.imageUrl
        ? `<img src="${b.imageUrl}" alt="${escHtml(b.name)} storefront" class="w-full h-full object-cover" />`
        : `<div class="w-full h-full flex flex-col items-center justify-center gap-1.5" style="background:${vis.bg};color:${vis.color};">
             <span class="material-symbols-outlined" style="font-size:48px;">${vis.icon}</span>
             <span style="font-size:12px;font-weight:700;letter-spacing:0.03em;text-transform:uppercase;">${escHtml(b.category || "Local Business")}</span>
           </div>`;

      card.innerHTML = `
        <div class="relative h-48 w-full bg-surface-container-low overflow-hidden">
          ${bannerMedia}
          <div class="absolute top-3 left-3 bg-surface-container-lowest/90 backdrop-blur-sm px-2.5 py-1 rounded-full font-label-sm text-label-sm font-semibold border border-outline-variant text-[#0f766e] shadow-sm">
            ${escHtml(b.category || "Local Business")}
          </div>
          <div class="absolute top-3 right-3 bg-surface-container-lowest/90 backdrop-blur-sm px-3 py-1 rounded-full font-label-sm text-label-sm font-bold border border-outline-variant flex items-center gap-1 shadow-sm">
            <span class="material-symbols-outlined text-[16px] text-primary">verified</span>
            Verified
          </div>
        </div>
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex justify-between items-start gap-2 mb-1.5">
              <h2 class="font-headline-md text-headline-md text-on-surface group-hover:text-primary transition-colors"></h2>
              ${isOwner ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#d0e4e1] text-[#0f766e] shrink-0">Your Listing</span>` : ""}
            </div>
            ${b.ownerName ? `<p class="text-[12.5px] font-medium text-[#0f766e] mb-2">Owner: ${escHtml(b.ownerName)}</p>` : ""}
            <div class="flex flex-wrap items-center gap-1.5 mb-2.5">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-[#ecfdf5] text-[#0f766e] border border-[#a7f3d0]">
                <span class="material-symbols-outlined text-[14px]">schedule</span>
                ${escHtml(timings)}
              </span>
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium bg-surface-container text-on-surface-variant">
                <span class="material-symbols-outlined text-[14px]">calendar_month</span>
                ${escHtml(daysLabel)}
              </span>
              ${specialDateTxt ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold bg-[#fef3c7] text-[#92400e]"><span class="material-symbols-outlined text-[14px]">event</span>${escHtml(specialDateTxt)}</span>` : ""}
            </div>
            <div class="flex items-start gap-1.5 text-on-surface-variant text-[13.5px] mb-2.5">
              <span class="material-symbols-outlined text-[17px] text-primary shrink-0 mt-0.5">location_on</span>
              <span class="lt-biz-addr"></span>
            </div>
            ${b.description ? `<p class="lt-biz-desc text-[13.5px] text-on-surface-variant line-clamp-2 mb-3"></p>` : ""}
          </div>
          <div class="mt-auto pt-3.5 border-t border-outline-variant">
            ${b.phone ? `<p class="text-[13px] text-on-surface-variant mb-3 font-medium">Phone: ${escHtml(b.phone)}</p>` : ""}
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="flex-1 border border-outline text-on-surface font-label-md text-label-md py-2 px-3 rounded-lg hover:bg-surface-container-low transition-colors h-11 flex items-center justify-center">View Profile</button>
              <button type="button" class="flex-1 bg-[#0f766e] hover:bg-[#115e59] text-white font-label-md text-label-md py-2 px-3 rounded-lg transition-colors shadow-sm h-11 flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">chat</span>
                <span>Message</span>
              </button>
              ${b.phone ? `<button type="button" class="border border-outline text-on-surface font-label-md text-label-md py-2 px-3 rounded-lg hover:bg-surface-container-low transition-colors h-11 flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[18px]">call</span><span>Call</span></button>` : ""}
              ${isOwner ? `<button type="button" data-edit-biz-id="${escHtml(b.id)}" class="border border-[#0f766e] text-[#0f766e] hover:bg-[#0f766e]/10 font-label-md text-label-md py-2 px-3 rounded-lg transition-colors h-11 flex items-center justify-center gap-1"><span class="material-symbols-outlined text-[18px]">edit</span><span>Edit</span></button>` : ""}
            </div>
          </div>
        </div>
      `;
      card.querySelector("h2").textContent = b.name;
      card.querySelector(".lt-biz-addr").textContent = addr;
      const descEl = card.querySelector(".lt-biz-desc");
      if (descEl) descEl.textContent = b.description;
      return card;
    }

    function bindDirectoryCardButtons(rootEl = document) {
      rootEl.querySelectorAll("button").forEach((btn) => {
        if (btn.dataset.ltBound) return;
        const t = getCleanText(btn).toLowerCase();
        if (!["view profile", "call", "directions", "message", "edit"].includes(t)) return;
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const card = btn.closest("div.rounded-xl, div.rounded-lg, article") || btn.parentElement.parentElement;
          const bizId = btn.dataset.editBizId || (card && card.dataset.businessId) || "";
          const bizObj = bizId ? bizMapById.get(String(bizId)) : null;
          const heading = (bizObj && bizObj.name) || (card && card.dataset.businessName) || (card && card.querySelector("h2, h3, h4")?.textContent.trim()) || "Local Business";
          const ownerId = (bizObj && bizObj.ownerId) || (card && card.dataset.ownerId) || "";
          const ownerName = (bizObj && bizObj.ownerName) || (card && card.dataset.ownerName) || "";
          const phone = (bizObj && bizObj.phone) || (card && card.dataset.phone) || "+91 98300 41256";

          if (t === "edit" && bizObj) {
            openBusinessFormModal({ mode: "edit", business: bizObj });
            return;
          }

          if (t === "view profile") {
            const api = getApi();
            const me = api && api.isAuthenticated() ? api.getCurrentUser() : null;
            const isOwner = Boolean(me && bizObj && bizObj.ownerId && String(bizObj.ownerId) === String(me.id || me._id));
            const timings = (bizObj && bizObj.timingsLabel) || "Mon–Sat 8:00 AM – 8:00 PM";
            const daysTxt = (bizObj && bizObj.workingDaysLabel) || "Mon–Sat";
            const specDate = bizObj && bizObj.specialDate ? formatSpecialDateLabel(bizObj.specialDate) : "";
            const fullAddr = (bizObj && bizObj.addressSummary) || "Barasat, Kolkata (700124)";
            const photoBanner =
              bizObj && bizObj.imageUrl
                ? `<div style="width:100%;height:170px;border-radius:10px;overflow:hidden;margin-bottom:12px;border:1px solid #e2e8f0;"><img src="${bizObj.imageUrl}" alt="${escHtml(heading)}" style="width:100%;height:100%;object-fit:cover;"/></div>`
                : "";

            const actions = [
              {
                label: "Message Owner",
                primary: true,
                onClick: () => {
                  closeModal();
                  openMessageBusinessModal({ businessId: bizId, businessName: heading, ownerId, ownerName });
                  return false;
                },
              },
            ];
            if (isOwner) {
              actions.push({
                label: "Edit Listing",
                onClick: () => {
                  closeModal();
                  openBusinessFormModal({ mode: "edit", business: bizObj });
                  return false;
                },
              });
            }
            actions.push({ label: "Close" });

            openModal({
              title: heading,
              html: `
                ${photoBanner}
                <p><strong>Verified LocalTrust Business</strong>${ownerName ? ` · Listed by ${escHtml(ownerName)}` : " · Neighbor Recommended"}</p>
                <div style="margin-top:10px;padding:10px 12px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;flex-direction:column;gap:5px;font-size:13px;">
                  <div><strong>Timings:</strong> ${escHtml(timings)}</div>
                  <div><strong>Working Days:</strong> ${escHtml(daysTxt)}${specDate ? ` · <strong>Date:</strong> ${escHtml(specDate)}` : ""}</div>
                  <div><strong>Location:</strong> ${escHtml(fullAddr)}</div>
                  ${bizObj && bizObj.landmark ? `<div><strong>Landmark:</strong> ${escHtml(bizObj.landmark)}</div>` : ""}
                  ${phone ? `<div><strong>Phone:</strong> ${escHtml(phone)}</div>` : ""}
                </div>
                <p style="margin-top:10px;color:#475569;">${escHtml((bizObj && bizObj.description) || "Trusted by Barasat residents with fast direct messaging and transparent local pricing.")}</p>
              `,
              actions,
            });
          } else if (t === "call") {
            openModal({
              title: `Call ${heading}`,
              html: `<p>Phone number: <strong>${escHtml(phone)}</strong></p><p style="margin-top:6px;font-size:13px;color:#64748b;">Available now · Typical answer time under 2 mins.</p>`,
              actions: [
                {
                  label: "Copy Number",
                  onClick: () => {
                    navigator.clipboard?.writeText(phone).catch(() => {});
                    showToast("Phone number copied to clipboard");
                  },
                },
                { label: "Close", primary: true },
              ],
            });
          } else if (t === "directions") {
            showToast(`Opening map for ${heading}...`);
            setTimeout(() => navigateTo("community_map_view", { focus: heading }), 350);
          } else if (t === "message") {
            openMessageBusinessModal({ businessId: bizId, businessName: heading, ownerId, ownerName });
          }
        });
      });
    }

    function getBusinessCards() {
      if (!cardsGrid) return [];
      return Array.from(cardsGrid.children);
    }

    const dirViewCtrl = createViewState("Local Directory", {
      contentEl: cardsGrid,
      emptyTitle: "No local businesses match your filter",
      emptySubtitle: "Try clearing your search or choosing All categories.",
      emptyActionLabel: "Show All Businesses",
      onEmptyAction: () => {
        activeCat = "all";
        searchTerm = "";
        document.querySelectorAll('input[type="text"], input[type="search"]').forEach((i) => (i.value = ""));
        document.querySelectorAll("button").forEach((b) => {
          const ot = getCleanText(b).toLowerCase();
          if (["all", "home services", "food & drink", "retail", "health"].includes(ot)) setActivePill(b, ot === "all");
        });
        filterBusinesses();
      },
      onRetry: (ctrl) => ctrl.setState({ isLoading: false, errorMessage: "", isEmpty: false }),
    });

    function filterBusinesses() {
      let shown = 0;
      getBusinessCards().forEach((card) => {
        const txt = card.textContent.toLowerCase();
        const catOk =
          activeCat === "all" ||
          txt.includes(activeCat) ||
          (activeCat === "home services" && (txt.includes("plumb") || txt.includes("electric") || txt.includes("home") || txt.includes("repair") || txt.includes("service"))) ||
          (activeCat === "food & drink" && (txt.includes("coffee") || txt.includes("bakery") || txt.includes("cafe") || txt.includes("food") || txt.includes("bistro"))) ||
          (activeCat === "retail" && (txt.includes("shop") || txt.includes("store") || txt.includes("gift") || txt.includes("market") || txt.includes("book") || txt.includes("hardware") || txt.includes("retail"))) ||
          (activeCat === "health" && (txt.includes("health") || txt.includes("dental") || txt.includes("clinic") || txt.includes("vet") || txt.includes("pharmacy") || txt.includes("wellness")));
        const searchOk = !searchTerm || txt.includes(searchTerm);
        const vis = catOk && searchOk;
        card.style.display = vis ? "" : "none";
        if (vis) shown++;
      });
      dirViewCtrl.setEmpty(shown === 0 && getBusinessCards().length > 0);
    }

    function renderLiveBusinesses(liveList) {
      if (!cardsGrid) return;
      liveBusinesses = Array.isArray(liveList) ? liveList : [];
      bizMapById.clear();

      const staticCardsByName = new Map();
      Array.from(cardsGrid.children).forEach((c) => {
        if (c.dataset.ltDynamicBiz === "1") return;
        const nm = (c.dataset.businessName || c.querySelector("h2, h3, h4")?.textContent.trim() || "").toLowerCase();
        if (nm) staticCardsByName.set(nm, c);
      });

      cardsGrid.querySelectorAll('[data-lt-dynamic-biz="1"]').forEach((el) => el.remove());

      // Insert oldest-to-newest via prepend so newest created business appears first at top-left
      const ordered = liveBusinesses.slice().reverse();
      for (const b of ordered) {
        if (b.id) bizMapById.set(String(b.id), b);
        const nm = String(b.name || "").trim().toLowerCase();
        const existingCard = staticCardsByName.get(nm);
        if (existingCard) {
          existingCard.dataset.businessId = b.id;
          existingCard.dataset.businessName = b.name;
          if (b.ownerId) existingCard.dataset.ownerId = b.ownerId;
          if (b.ownerName) existingCard.dataset.ownerName = b.ownerName;
          if (b.phone) existingCard.dataset.phone = b.phone;
        } else {
          const card = createBusinessCardEl(b);
          cardsGrid.prepend(card);
          bindDirectoryCardButtons(card);
        }
      }
      filterBusinesses();
    }

    async function hydrateDirectoryFromApi() {
      const api = getApi();
      if (!api || !cardsGrid) return;
      try {
        const res = await api.getDirectory();
        if (res && Array.isArray(res.businesses)) {
          renderLiveBusinesses(res.businesses);
        }
      } catch {}
    }

    // Bind "+ Register Business" buttons (header + sidebar CTA) to open the full Register Business modal directly
    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      if (t === "+ register business" || t === "register business") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          openBusinessFormModal({ mode: "create" });
        });
      } else if (["all", "home services", "food & drink", "retail", "health"].includes(t)) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          activeCat = t;
          document.querySelectorAll("button").forEach((other) => {
            const ot = getCleanText(other).toLowerCase();
            if (["all", "home services", "food & drink", "retail", "health"].includes(ot)) {
              setActivePill(other, ot === t);
            }
          });
          filterBusinesses();
          showToast(`Showing: ${getCleanText(btn)}`);
        });
      }
    });

    bindDirectoryCardButtons(document);
    hydrateDirectoryFromApi();

    // Re-evaluate owner Edit buttons immediately whenever user signs in/out or switches accounts
    window.addEventListener("localtrust:auth-changed", () => {
      if (liveBusinesses.length) renderLiveBusinesses(liveBusinesses);
    });

    document.querySelectorAll('input[type="text"], input[type="search"]').forEach((inp) => {
      inp.addEventListener("input", () => {
        searchTerm = inp.value.trim().toLowerCase();
        filterBusinesses();
      });
    });
  }

  // 4. BUSINESS REGISTRATION WIZARD (Steps 1, 2, 3)
  function initBusinessReg() {
    bindPersistentInputs("biz_reg_draft");

    // Live Leaflet Barasat map on Business Registration Step 2
    let bizMap = null;
    if (typeof window.L !== "undefined") {
      const bizMapEl = document.getElementById("barasat-biz-map");
      if (bizMapEl) {
        bizMap = window.L.map(bizMapEl, { zoomControl: false }).setView([22.7248, 88.4789], 14);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(bizMap);
      }
      const mobMapEl = document.getElementById("barasat-biz-map-mobile");
      if (mobMapEl && window.getComputedStyle(mobMapEl.parentElement).display !== "none") {
        const mMap = window.L.map(mobMapEl, { zoomControl: false }).setView([22.7248, 88.4789], 14);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
          maxZoom: 19,
        }).addTo(mMap);
      }
    }

    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      const icon = getIconName(btn);

      if (t === "cancel" || icon === "close") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo("commercial_directory_local_businesses");
        });
      } else if (
        t === "continue to location" ||
        (t === "save & continue" && CURRENT_SCREEN === "business_registration_step_1_basics")
      ) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const nameInput = document.querySelector('input[type="text"]');
          const catSelect = document.querySelector("select");
          const descInput = document.querySelector("textarea");
          const name = nameInput ? nameInput.value.trim() : "";
          if (!name) {
            showToast("Please enter your business name to continue", "warn");
            if (nameInput) nameInput.focus();
            return;
          }
          const biz = loadState().bizDraft || {};
          saveState({
            bizDraft: {
              ...biz,
              name,
              category: catSelect ? catSelect.value : "Home Services",
              description: descInput ? descInput.value.trim() : "",
            },
          });
          navigateTo("business_registration_step_2_location");
        });
      } else if (t === "back") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo(
            CURRENT_SCREEN === "business_registration_step_3_verification"
              ? "business_registration_step_2_location"
              : "business_registration_step_1_basics"
          );
        });
      } else if (
        t === "next step" ||
        (t === "save & continue" && CURRENT_SCREEN === "business_registration_step_2_location")
      ) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const addr = document.querySelector('input[type="text"]')?.value.trim() || "Colony More, Barasat, West Bengal 700124";
          const phone = document.querySelector('input[type="tel"]')?.value.trim() || "+91 98311 72840";
          const website = document.querySelector('input[type="url"]')?.value.trim() || "";
          const biz = loadState().bizDraft || {};
          saveState({ bizDraft: { ...biz, address: addr, phone, website } });
          navigateTo("business_registration_step_3_verification");
        });
      } else if (t === "submit for verification") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          const submitBusiness = async () => {
            const state = loadState();
            const draft = state.bizDraft || {};
            const payload = {
              name: draft.name || "Neighborhood Local Business",
              category: draft.category || "Home Services",
              description: draft.description || "Locally owned and operated neighborhood business.",
              addressSummary: draft.address || "Colony More, Barasat, West Bengal 700124",
              phone: draft.phone || "",
            };
            const api = getApi();
            if (api) {
              if (!api.isAuthenticated()) {
                const online = await checkBackendOnline();
                if (online) {
                  openAuthModal({
                    reason: "Sign in to register your business so neighbors can message you directly.",
                    onSuccess: () => submitBusiness(),
                  });
                  return;
                }
              } else {
                btn.disabled = true;
                try {
                  await api.createBusiness(payload);
                  saveState({ bizDraft: {} });
                  showToast("Business registered and live in Barasat Directory!");
                  setTimeout(() => navigateTo("commercial_directory_local_businesses"), 550);
                  return;
                } catch (err) {
                  btn.disabled = false;
                  if (!err.isNetworkError) {
                    showToast(err.message || "Failed to register business", "error");
                    return;
                  }
                }
              }
            }
            const businesses = state.businesses || [];
            businesses.unshift({ ...payload, address: payload.addressSummary });
            saveState({ businesses, bizDraft: {} });
            showToast("Business submitted for verification!");
            setTimeout(() => navigateTo("commercial_directory_local_businesses"), 650);
          };
          submitBusiness();
        });
      } else if (icon === "add" || icon === "remove" || icon === "my_location") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          if (icon === "add") {
            if (bizMap) bizMap.zoomIn();
            showToast("Zoomed in on Barasat map");
          } else if (icon === "remove") {
            if (bizMap) bizMap.zoomOut();
            showToast("Zoomed out on Barasat map");
          } else if (icon === "my_location") {
            if (bizMap) bizMap.flyTo([22.7248, 88.4789], 15);
            const addrInput = document.querySelector('input[type="text"]');
            if (addrInput && !addrInput.value) addrInput.value = "Jessore Road, Colony More, Barasat, Kolkata 700124";
            showToast("Centered on Barasat, Kolkata (700124)");
          }
        });
      }
    });

    // File upload feedback on Step 3
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) {
      fileInput.addEventListener("change", () => {
        if (fileInput.files && fileInput.files[0]) {
          showToast(`Uploaded: ${fileInput.files[0].name}`);
        }
      });
    }
  }

  // 5. COMMUNITY MAP VIEW (Live Leaflet + OpenStreetMap centered on Barasat, Kolkata)
  function initCommunityMap() {
    const BARASAT_CENTER = [22.7248, 88.4789];
    const mapContainer = document.getElementById("barasat-community-map");
    const detailCard = document.getElementById("barasat-pin-card");

    const BARASAT_PINS = [
      {
        id: "pin_colony_more",
        landmark: "Colony More, Barasat",
        coords: [22.7259, 88.4814],
        category: "General",
        badge: "Urgent · General",
        isUrgent: true,
        isService: false,
        icon: "pets",
        color: "#d97706",
        title: "Lost Golden Retriever near Colony More",
        description: "Friendly male Golden Retriever slipped his collar near Colony More / Vidyasagar Stadium in Barasat. Please call if spotted.",
        authorName: "Subhajit Das",
        timeAgo: "15 min ago",
        distance: "0.3 km",
      },
      {
        id: "pin_kazipara",
        landmark: "Kazipara, Barasat",
        coords: [22.7294, 88.4848],
        category: "Services",
        badge: "Services",
        isUrgent: false,
        isService: true,
        icon: "home_repair_service",
        color: "#0f766e",
        title: "Need Plumber ASAP in Kazipara",
        description: "Kitchen sink pipe leaking badly underneath. Looking for a reliable Barasat plumber available this afternoon.",
        authorName: "Sourav Sen",
        timeAgo: "2 hrs ago",
        distance: "0.9 km",
      },
      {
        id: "pin_banamalipur",
        landmark: "Banamalipur, Barasat",
        coords: [22.7204, 88.4829],
        category: "General",
        badge: "Community · Playdate",
        isUrgent: false,
        isService: false,
        icon: "child_care",
        color: "#7c3aed",
        title: "Weekend Kids Playgroup at Nabapally Park",
        description: "Starting a Saturday morning toddler playgroup (2–4 yrs) at Nabapally Park, Banamalipur. Neighbors welcome!",
        authorName: "Moumita Das",
        timeAgo: "5 hrs ago",
        distance: "0.7 km",
      },
      {
        id: "pin_nandagarh",
        landmark: "Nandagarh, Barasat",
        coords: [22.7242, 88.4748],
        category: "Tool Library",
        badge: "Tool Library · Services",
        isUrgent: false,
        isService: true,
        icon: "build",
        color: "#386663",
        title: "Borrowing a 20V Cordless Drill for Saturday",
        description: "Installing wall shelves in our Nandagarh flat this Saturday morning. Need a drill with concrete bits for 3–4 hours.",
        authorName: "Ananya Roy",
        timeAgo: "3 hrs ago",
        distance: "0.4 km",
      },
      {
        id: "pin_champadali",
        landmark: "Champadali More, Barasat",
        coords: [22.7221, 88.4864],
        category: "Medical",
        badge: "Urgent · Medical",
        isUrgent: true,
        isService: false,
        icon: "medical_services",
        color: "#ba1a1a",
        title: "Medicine Pickup from Apollo Pharmacy",
        description: "Down with viral fever and need a prescription picked up from Apollo Pharmacy near Champadali More before 8 PM. Will reimburse via UPI.",
        authorName: "Debashis Roy",
        timeAgo: "40 min ago",
        distance: "0.8 km",
      },
      {
        id: "pin_barasat_station",
        landmark: "Barasat Station",
        coords: [22.7200, 88.4771],
        category: "General",
        badge: "Urgent · Traffic Alert",
        isUrgent: true,
        isService: false,
        icon: "warning",
        color: "#b45309",
        title: "Waterlogging & Slowdown near Barasat Station",
        description: "Heavy monsoon rain caused ankle-deep waterlogging near Barasat Station approach road. Use Krishnanagar Road detour.",
        authorName: "Rituparna Ghosh",
        timeAgo: "25 min ago",
        distance: "0.6 km",
      },
    ];

    let activePin = BARASAT_PINS[0];
    let activeFilter = "all";
    let searchTerm = "";
    let map = null;
    const markerEntries = [];

    function showPinCard(pin) {
      activePin = pin;
      if (!detailCard) return;
      detailCard.style.display = "block";
      const catEl = document.getElementById("pin-card-category");
      const lmEl = document.getElementById("pin-card-landmark");
      const titleEl = document.getElementById("pin-card-title");
      const descEl = document.getElementById("pin-card-desc");
      const authEl = document.getElementById("pin-card-author");
      const distEl = document.getElementById("pin-card-dist");

      if (catEl) {
        catEl.textContent = pin.badge;
        catEl.style.background = pin.isUrgent ? "#ffdad6" : "#d0e4e1";
        catEl.style.color = pin.isUrgent ? "#93000a" : "#0f766e";
      }
      if (lmEl) lmEl.textContent = pin.landmark;
      if (titleEl) titleEl.textContent = pin.title;
      if (descEl) descEl.textContent = pin.description;
      if (authEl) authEl.textContent = `${pin.authorName} • ${pin.timeAgo}`;
      if (distEl) distEl.textContent = pin.distance;
    }

    function applyMapFilters() {
      let firstMatch = null;
      markerEntries.forEach(({ pin, marker }) => {
        const filterOk =
          activeFilter === "all" ||
          (activeFilter === "services" && pin.isService) ||
          (activeFilter === "urgent" && pin.isUrgent);
        const q = searchTerm.trim().toLowerCase();
        const searchOk =
          !q ||
          pin.title.toLowerCase().includes(q) ||
          pin.landmark.toLowerCase().includes(q) ||
          pin.description.toLowerCase().includes(q) ||
          pin.category.toLowerCase().includes(q);
        const visible = filterOk && searchOk;
        if (map) {
          if (visible && !map.hasLayer(marker)) marker.addTo(map);
          if (!visible && map.hasLayer(marker)) map.removeLayer(marker);
        }
        if (visible && !firstMatch) firstMatch = pin;
      });
      if (searchTerm && firstMatch && map) {
        map.panTo(firstMatch.coords, { animate: true });
        showPinCard(firstMatch);
      }
    }

    if (mapContainer && typeof window.L !== "undefined") {
      map = window.L.map(mapContainer, { zoomControl: false }).setView(BARASAT_CENTER, 14);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      // Approximate neighborhood geo-fence radar ring (never exact user GPS)
      window.L.circle(BARASAT_CENTER, {
        radius: 1600,
        color: "#0f766e",
        fillColor: "#0f766e",
        fillOpacity: 0.06,
        weight: 1.5,
        dashArray: "6 6",
      }).addTo(map);

      // Center approximate indicator
      const centerIcon = window.L.divIcon({
        className: "",
        html: `<div class="lt-user-pulse" title="Approximate Barasat Center (700124)"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      window.L.marker(BARASAT_CENTER, { icon: centerIcon, interactive: false }).addTo(map);

      function addPinToMap(pin) {
        if (!map || markerEntries.some((e) => e.pin.id === pin.id)) return;
        const icon = window.L.divIcon({
          className: "",
          html: `
            <div class="lt-map-pin" title="${pin.landmark}">
              <div class="lt-map-pin-dot" style="background:${pin.color};">
                <span class="material-symbols-outlined" style="font-size:20px;">${pin.icon}</span>
              </div>
              <div class="lt-map-pin-tail" style="background:${pin.color};"></div>
            </div>
          `,
          iconSize: [38, 44],
          iconAnchor: [19, 42],
        });
        const marker = window.L.marker(pin.coords, { icon }).addTo(map);
        marker.on("click", () => {
          showPinCard(pin);
          map.panTo(pin.coords, { animate: true });
        });
        markerEntries.push({ pin, marker });
      }

      // Add Barasat landmark pins
      BARASAT_PINS.forEach(addPinToMap);

      // Merge any newly posted local or live API queries as interactive pins
      function postToPin(post) {
        const geo = getGeo();
        const coordsObj =
          (post.approxCoords && Number.isFinite(post.approxCoords.lat) && post.approxCoords) ||
          (geo ? geo.getCoordsForLocality(post.approximateArea || post.neighborhoodArea) : { lat: 22.7248, lng: 88.4789 });
        const cat = post.category || "General";
        const iconMap = { Services: "home_repair_service", Medical: "medical_services", "Tool Library": "build", General: "forum" };
        const colorMap = { Services: "#0f766e", Medical: "#ba1a1a", "Tool Library": "#386663", General: "#d97706" };
        return {
          id: post.id,
          landmark: post.approximateArea || post.neighborhoodArea || "Barasat, Kolkata",
          coords: [coordsObj.lat, coordsObj.lng],
          category: cat,
          badge: post.isUrgent ? `Urgent · ${cat}` : cat,
          isUrgent: Boolean(post.isUrgent),
          isService: cat === "Services" || cat === "Tool Library",
          icon: post.isUrgent ? "priority_high" : (iconMap[cat] || "forum"),
          color: post.isUrgent ? "#ba1a1a" : (colorMap[cat] || "#0f766e"),
          title: post.title,
          description: post.description,
          authorName: post.authorName || "Verified Neighbor",
          timeAgo: formatPostTime(post.createdAt),
          distance: post.distanceKm != null ? `${post.distanceKm} km` : `Within ${post.radiusKm || 5} km`,
        };
      }

      (loadState().posts || []).map(normalizePost).forEach((p) => addPinToMap(postToPin(p)));

      const api = getApi();
      const geo = getGeo();
      const det = geo ? geo.getSavedDetectedLocation() : null;
      if (api) {
        const qParams = det ? { lat: det.lat, lng: det.lng } : {};
        api
          .getQueries(qParams)
          .then((res) => {
            if (Array.isArray(res.queries) && res.queries.length) {
              res.queries.forEach((q) => addPinToMap(postToPin(normalizePost(q))));
              applyMapFilters();
            }
          })
          .catch(() => {});
      }

      setTimeout(() => map.invalidateSize(), 150);
    }

    showPinCard(BARASAT_PINS[0]);

    // Filter pills (All, Services, Urgent)
    const filterBtns = Array.from(document.querySelectorAll("[data-map-filter]"));
    filterBtns.forEach((btn) => {
      btn.dataset.ltBound = "1";
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.mapFilter;
        filterBtns.forEach((b) => {
          const on = b === btn;
          b.classList.remove("bg-[#0f766e]", "text-white", "bg-primary-container", "text-on-primary");
          b.classList.toggle("lt-active-pill", on);
          b.classList.toggle("bg-surface", !on);
          b.classList.toggle("text-on-surface", !on);
        });
        applyMapFilters();
        showToast(`Map filter: ${getCleanText(btn)}`);
      });
    });

    // Zoom & Recenter controls
    const zoomInBtn = document.getElementById("map-zoom-in");
    const zoomOutBtn = document.getElementById("map-zoom-out");
    const recenterBtn = document.getElementById("map-recenter");
    const closeCardBtn = document.getElementById("pin-card-close");
    const detailsBtn = document.getElementById("pin-card-details");

    if (zoomInBtn) {
      zoomInBtn.dataset.ltBound = "1";
      zoomInBtn.addEventListener("click", () => {
        if (map) map.zoomIn();
      });
    }
    if (zoomOutBtn) {
      zoomOutBtn.dataset.ltBound = "1";
      zoomOutBtn.addEventListener("click", () => {
        if (map) map.zoomOut();
      });
    }
    if (recenterBtn) {
      recenterBtn.dataset.ltBound = "1";
      recenterBtn.addEventListener("click", () => {
        if (map) map.flyTo(BARASAT_CENTER, 14);
        showToast("Centered on Barasat, Kolkata (700124)");
      });
    }
    if (closeCardBtn && detailCard) {
      closeCardBtn.dataset.ltBound = "1";
      closeCardBtn.addEventListener("click", () => {
        detailCard.style.display = "none";
      });
    }
    if (detailsBtn) {
      detailsBtn.dataset.ltBound = "1";
      detailsBtn.addEventListener("click", () => {
        if (activePin) {
          try {
            sessionStorage.setItem(
              "localtrust_selected_post",
              JSON.stringify(
                normalizePost({
                  id: activePin.id,
                  category: activePin.category,
                  title: activePin.title,
                  description: activePin.description,
                  isUrgent: activePin.isUrgent,
                  neighborhoodArea: activePin.landmark,
                  authorName: activePin.authorName,
                  radiusKm: 5,
                })
              )
            );
          } catch {}
        }
        navigateTo("query_thread_detailed_responses");
      });
    }

    // Live search bar on Community Map
    const searchInput = document.querySelector('input[type="text"], input[type="search"]');
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value;
        applyMapFilters();
      });
    }

    if (URL_PARAMS.get("focus")) {
      showToast(`Located ${URL_PARAMS.get("focus")} on Barasat map`);
    }
  }

  function getSelectedQueryPost() {
    const urlId = URL_PARAMS.get("id");
    try {
      const raw = sessionStorage.getItem("localtrust_selected_post");
      if (raw) {
        const parsed = normalizePost(JSON.parse(raw));
        if (!urlId || parsed.id === urlId) return parsed;
      }
    } catch {}
    if (urlId) {
      const stored = (loadState().posts || []).map(normalizePost).find((p) => p.id === urlId);
      if (stored) return stored;
      return { id: urlId };
    }
    return null;
  }

  function updateStoredPostStatus(postId, nextStatus) {
    if (!postId) return;
    const state = loadState();
    const posts = (state.posts || []).map(normalizePost);
    let updated = false;
    for (const p of posts) {
      if (p.id === postId) {
        p.status = nextStatus;
        updated = true;
      }
    }
    if (updated) saveState({ posts });
    const sel = getSelectedQueryPost();
    if (sel && sel.id === postId) {
      sel.status = nextStatus;
      try {
        sessionStorage.setItem("localtrust_selected_post", JSON.stringify(sel));
      } catch {}
    }
  }

  let currentThreadPost = null;
  let currentThreadResponses = [];

  function isCurrentUserPostOwner(post) {
    if (!post) return false;
    const api = getApi();
    if (!api || !api.isAuthenticated()) return false;
    const curUser = api.getCurrentUser();
    const myId = curUser ? String(curUser.id || curUser._id || "") : "";
    const authorId = String(
      post.authorId || (post.author && (post.author.id || post.author._id)) || (typeof post.author === "string" ? post.author : "") || ""
    );
    return Boolean(myId && authorId && myId === authorId);
  }

  function removePostFromLocalState(postId) {
    if (!postId) return;
    const state = loadState();
    const posts = (state.posts || []).filter((p) => String(p.id || p._id) !== String(postId));
    saveState({ posts });
    try {
      const rawSel = sessionStorage.getItem("localtrust_selected_post");
      if (rawSel) {
        const parsed = JSON.parse(rawSel);
        if (parsed && String(parsed.id || parsed._id) === String(postId)) {
          sessionStorage.removeItem("localtrust_selected_post");
        }
      }
    } catch {}
  }

  function syncThreadOwnerControls(post = currentThreadPost) {
    const delBtn = document.getElementById("thread-delete-btn");
    if (!delBtn) return;
    const owned = isCurrentUserPostOwner(post);
    delBtn.classList.toggle("hidden", !owned);
    delBtn.classList.toggle("inline-flex", owned);
  }

  function openDeleteQueryConfirmModal(post, { onDeleted = null, resolvedContext = false } = {}) {
    if (!post || !post.id) return;
    if (!isCurrentUserPostOwner(post)) {
      showToast("Only the post creator can delete this query.", "warn");
      return;
    }

    openModal({
      title: resolvedContext ? "Query Resolved — Delete Post?" : "Delete Your Post?",
      html: `
        <p style="color:#0f172a;font-weight:600;margin-bottom:6px;">${escHtml(post.title || "This neighborhood query")}</p>
        <p style="font-size:13.5px;color:#475569;">
          ${
            resolvedContext
              ? "Your query has been marked as Resolved! Would you like to remove it permanently from the Barasat neighborhood feed, or keep it visible to help other neighbors?"
              : "Are you sure you want to permanently delete this post and all of its replies from the neighborhood feed? This action cannot be undone."
          }
        </p>
        <p id="lt-del-q-err" style="display:none;color:#ba1a1a;font-size:12.5px;font-weight:600;margin-top:8px;"></p>
      `,
      actions: [
        { label: resolvedContext ? "Keep on Feed" : "Cancel" },
        {
          label: "Delete Post",
          danger: true,
          onClick: (body) => {
            const errEl = body.querySelector("#lt-del-q-err");
            const delBtn = modalFooter.querySelector(".lt-btn-danger");
            const api = getApi();
            if (delBtn) {
              delBtn.disabled = true;
              delBtn.textContent = "Deleting...";
            }
            if (errEl) errEl.style.display = "none";

            const finalize = () => {
              removePostFromLocalState(post.id);
              closeModal();
              showToast("Post deleted from neighborhood feed.");
              if (typeof onDeleted === "function") onDeleted();
            };

            if (api && isMongoId(post.id)) {
              api
                .deleteQuery(post.id)
                .then(finalize)
                .catch((err) => {
                  if (delBtn) {
                    delBtn.disabled = false;
                    delBtn.textContent = "Delete Post";
                  }
                  if (err.isNetworkError) {
                    finalize();
                    return;
                  }
                  if (errEl) {
                    errEl.textContent = err.message || "Failed to delete post.";
                    errEl.style.display = "block";
                  }
                });
              return false;
            }

            finalize();
            return false;
          },
        },
      ],
    });
  }

  function updateThreadReplyCounters(count) {
    const safeCount = Math.max(0, Number(count) || 0);
    const btnTxt = document.getElementById("thread-reply-count-text");
    if (btnTxt) btnTxt.textContent = `${safeCount} ${safeCount === 1 ? "Reply" : "Replies"}`;
    const heading = document.getElementById("thread-responses-heading");
    if (heading) {
      heading.innerHTML = `Neighbor Responses <span class="text-on-surface-variant font-normal">(${safeCount})</span>`;
    }
  }

  function hydrateThreadArticle(post) {
    if (!post) return;
    currentThreadPost = post;
    const article = document.querySelector("article");
    if (!article) return;

    const titleEl = document.getElementById("thread-title") || article.querySelector("h1, h2");
    const descEl = document.getElementById("thread-description") || article.querySelector("p.leading-relaxed, p.text-body-lg, p");
    const authorNameEl = document.getElementById("thread-author-name");
    const authorKarmaEl = document.getElementById("thread-author-karma");
    const authorAvatarEl = document.getElementById("thread-author-avatar");
    const timeEl = document.getElementById("thread-time");
    const locEl = document.getElementById("thread-location");
    const catTextEl = document.getElementById("thread-category-text");
    const crumbCatEl = document.getElementById("thread-breadcrumb-cat");
    const urgentBadge = document.getElementById("thread-urgent-badge");
    const metaChipsEl = document.getElementById("thread-meta-chips");

    if (titleEl && post.title) titleEl.textContent = post.title;
    if (descEl && post.description) descEl.textContent = post.description;
    if (authorNameEl) authorNameEl.textContent = post.authorName || "Verified Neighbor";
    if (authorKarmaEl) {
      const k = Number(post.authorKarma) || 0;
      authorKarmaEl.innerHTML = `<span class="material-symbols-outlined text-[12px]">verified</span> Karma: ${k.toLocaleString()} · Verified Neighbor`;
    }
    if (authorAvatarEl) {
      authorAvatarEl.src = post.authorAvatar || buildInitialsAvatarSvg(post.authorName || "VN");
      authorAvatarEl.alt = `${post.authorName || "Neighbor"} avatar`;
    }
    if (timeEl && post.createdAt) timeEl.textContent = formatPostTime(post.createdAt);
    if (locEl) {
      const area = post.neighborhoodArea || post.approximateArea || "Barasat, Kolkata";
      const rad = post.radiusKm ? ` · ${post.radiusKm} km radar` : "";
      locEl.textContent = `${area}${rad}`;
    }
    if (catTextEl && post.category) catTextEl.textContent = post.category;
    if (crumbCatEl && post.category) crumbCatEl.textContent = post.category;
    if (urgentBadge) {
      urgentBadge.classList.toggle("hidden", !post.isUrgent);
      urgentBadge.classList.toggle("inline-flex", Boolean(post.isUrgent));
    }
    if (metaChipsEl) {
      const metaText = formatPostMeta(post);
      if (metaText) {
        metaChipsEl.innerHTML = metaText
          .split("·")
          .map((s) => s.trim())
          .filter(Boolean)
          .map((chip) => `<span class="px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-surface-container text-on-surface-variant border border-outline-variant/60">${escHtml(chip)}</span>`)
          .join("");
        metaChipsEl.classList.remove("hidden");
        metaChipsEl.classList.add("flex");
      } else {
        metaChipsEl.classList.add("hidden");
      }
    }

    if (typeof post.replies === "number") {
      updateThreadReplyCounters(post.replies);
    }
    syncThreadOwnerControls(post);
  }

  function renderThreadResponses(responses, post = currentThreadPost) {
    currentThreadResponses = Array.isArray(responses) ? responses.slice() : [];
    updateThreadReplyCounters(currentThreadResponses.length);

    const listEl = document.getElementById("thread-responses-list");
    if (!listEl) return;

    if (!currentThreadResponses.length) {
      listEl.innerHTML = `
        <div class="bg-surface-container-lowest border border-dashed border-outline-variant rounded-xl p-8 text-center">
          <span class="material-symbols-outlined text-primary text-[32px]">forum</span>
          <p class="font-label-md text-label-md text-on-surface mt-2">No replies yet</p>
          <p class="text-label-sm text-on-surface-variant mt-1">Be the first verified Barasat neighbor to share advice or help out.</p>
        </div>
      `;
      return;
    }

    const postAuthorId = post && post.authorId ? String(post.authorId) : "";
    listEl.innerHTML = "";

    for (const r of currentThreadResponses) {
      const rAuthor = (r && r.author) || {};
      const rName = rAuthor.name || "Verified Neighbor";
      const rKarma = Number(rAuthor.karmaPoints) || 0;
      const rAvatar = rAuthor.avatarUrl || buildInitialsAvatarSvg(rName);
      const rArea = rAuthor.approximateArea || "";
      const isAuthorReply = Boolean(postAuthorId && rAuthor.id && String(rAuthor.id) === postAuthorId);

      const card = document.createElement("div");
      card.className = r.isAcceptedSolution
        ? "bg-primary-container/10 border border-primary-container rounded-xl p-5 shadow-sm relative"
        : "bg-surface-container-lowest border border-outline-variant rounded-xl p-5 shadow-sm";
      card.innerHTML = `
        ${r.isAcceptedSolution ? `<div class="inline-flex items-center gap-1 bg-primary text-on-primary px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-3"><span class="material-symbols-outlined text-[14px]">verified</span> Accepted Solution</div>` : ""}
        <div class="flex items-start gap-3.5">
          <img alt="${escHtml(rName)} avatar" class="w-10 h-10 rounded-full object-cover border border-outline-variant shrink-0 bg-surface-container-high" src="${rAvatar}"/>
          <div class="flex-1 min-w-0 flex flex-col gap-1.5">
            <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span class="font-label-md text-label-md text-on-surface font-semibold">${escHtml(rName)}</span>
              ${isAuthorReply ? `<span class="bg-secondary-container text-on-secondary-container px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">Author</span>` : ""}
              <span class="text-label-sm font-label-sm text-primary font-medium">Karma: ${rKarma.toLocaleString()}</span>
              ${rArea ? `<span class="text-label-sm text-on-surface-variant">· ${escHtml(rArea)}</span>` : ""}
              <span class="text-label-sm text-on-surface-variant">· ${escHtml(formatPostTime(r.createdAt))}</span>
            </div>
            <p class="text-body-md font-body-md text-on-surface leading-relaxed whitespace-pre-wrap"></p>
          </div>
        </div>
      `;
      card.querySelector("p").textContent = r.message || "";
      listEl.appendChild(card);
    }
  }

  // 6. QUERY THREAD DETAILED RESPONSES
  function initThreadResponses() {
    const selectedPost = getSelectedQueryPost();
    if (selectedPost && selectedPost.title) {
      hydrateThreadArticle(selectedPost);
    }
    // Always start with clean 0-reply empty state until real MongoDB responses arrive
    renderThreadResponses([], selectedPost);

    const delThreadBtn = document.getElementById("thread-delete-btn");
    if (delThreadBtn && !delThreadBtn.dataset.ltBound) {
      delThreadBtn.dataset.ltBound = "1";
      delThreadBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const activePost = currentThreadPost || selectedPost;
        openDeleteQueryConfirmModal(activePost, {
          onDeleted: () => navigateTo("local_feed_geo_fenced_radar"),
        });
      });
    }
    syncThreadOwnerControls(selectedPost);
    window.addEventListener("localtrust:auth-changed", () => syncThreadOwnerControls(currentThreadPost));

    const replyBox = document.getElementById("thread-reply-input") || document.querySelector("textarea");
    let sortMode = "Most Helpful";

    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      const icon = getIconName(btn);

      if (/^\d+$/.test(t) || t.startsWith("helpful")) {
        bindCounterToggle(btn, "Helpful vote");
      } else if (t.includes("replies") || t.includes("reply")) {
        if (t === "send reply" || t === "post reply") {
          // handled below
        } else {
          btn.dataset.ltBound = "1";
          btn.addEventListener("click", () => {
            if (replyBox) {
              replyBox.scrollIntoView({ behavior: "smooth", block: "center" });
              replyBox.focus();
            }
          });
        }
      } else if (t === "share") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          navigator.clipboard?.writeText(window.location.href).catch(() => {});
          showToast("Thread link copied to clipboard");
        });
      } else if (icon === "more_horiz") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Thread Actions",
            html: `<p>Choose an action for this community query thread:</p>`,
            actions: [
              { label: "View Resolution Page", onClick: () => navigateTo("query_thread_resolution", currentThreadPost ? { id: currentThreadPost.id } : {}) },
              { label: "Report Post", danger: true, onClick: () => showToast("Reported to neighborhood moderators", "warn") },
              { label: "Close", primary: true },
            ],
          });
        });
      } else if (t.startsWith("sort by")) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          sortMode = sortMode === "Most Helpful" ? "Newest First" : "Most Helpful";
          btn.innerHTML = `<span class="material-symbols-outlined text-sm">sort</span> Sort by: ${sortMode}`;
          const sorted = currentThreadResponses.slice().sort((a, b) =>
            sortMode === "Newest First"
              ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              : Number(Boolean(b.isAcceptedSolution)) - Number(Boolean(a.isAcceptedSolution)) || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
          renderThreadResponses(sorted, currentThreadPost);
          showToast(`Sorted responses by ${sortMode}`);
        });
      } else if (icon === "format_bold" && replyBox) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          replyBox.value += "**bold text**";
          replyBox.focus();
        });
      } else if (icon === "image" && replyBox) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          replyBox.value += " [Photo attached] ";
          showToast("Sample photo tag added to reply");
          replyBox.focus();
        });
      } else if (icon === "location_on" && replyBox) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          const area = getActiveProfile().approximateArea || "Barasat, Kolkata (700124)";
          replyBox.value += ` 📍 ${area} `;
          showToast("Location pin inserted");
          replyBox.focus();
        });
      } else if (t === "mark as resolved") {
        btn.dataset.ltBound = "1";
        if (selectedPost && selectedPost.status === "Resolved") {
          btn.classList.add("lt-active-pill");
          btn.innerHTML = `<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Resolved ✓</span>`;
        }
        btn.addEventListener("click", async () => {
          const activePost = currentThreadPost || selectedPost;
          const api = getApi();
          if (api && activePost && isMongoId(activePost.id)) {
            if (!api.isAuthenticated()) {
              openAuthModal({ reason: "Sign in to mark this query resolved and award helper Karma." });
              return;
            }
            try {
              const res = await api.resolveQuery(activePost.id);
              btn.classList.add("lt-active-pill");
              btn.innerHTML = `<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Resolved ✓</span>`;
              activePost.status = "Resolved";
              updateStoredPostStatus(activePost.id, "Resolved");
              api.getMe().then(syncAuthUI).catch(() => {});
              showToast(`Query resolved! +${res.karmaAwarded || 25} Karma awarded.`);
              if (isCurrentUserPostOwner(activePost)) {
                openDeleteQueryConfirmModal(activePost, {
                  resolvedContext: true,
                  onDeleted: () => navigateTo("local_feed_geo_fenced_radar"),
                });
              }
              return;
            } catch (err) {
              if (!err.isNetworkError) {
                showToast(err.message, "error");
                return;
              }
            }
          }
          const isRes = btn.classList.toggle("lt-active-pill");
          btn.innerHTML = isRes
            ? `<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Resolved ✓</span>`
            : `<span class="material-symbols-outlined text-[18px]">check_circle</span><span>Mark as Resolved</span>`;
          if (activePost) updateStoredPostStatus(activePost.id, isRes ? "Resolved" : "Open");
          showToast(isRes ? "Query marked as Resolved! (+25 Karma)" : "Query reopened");
        });
      }

      if (t === "post reply" || t === "send reply") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          const text = replyBox ? replyBox.value.trim() : "";
          if (!text) {
            showToast("Write a reply before posting", "warn");
            if (replyBox) replyBox.focus();
            return;
          }

          const activePost = currentThreadPost || selectedPost;
          const api = getApi();
          if (api && activePost && isMongoId(activePost.id)) {
            if (!api.isAuthenticated()) {
              openAuthModal({ reason: "Sign in to post a reply to this neighborhood thread." });
              return;
            }
            btn.disabled = true;
            try {
              const res = await api.addResponse(activePost.id, text);
              if (res && res.response) {
                currentThreadResponses.push(res.response);
                renderThreadResponses(currentThreadResponses, activePost);
              }
              replyBox.value = "";
              showToast("Reply posted to thread!");
            } catch (err) {
              if (!err.isNetworkError) {
                showToast(err.message || "Failed to post reply", "error");
              }
            } finally {
              btn.disabled = false;
            }
            return;
          }

          const prof = getActiveProfile();
          currentThreadResponses.push({
            id: `local_${Date.now()}`,
            message: text,
            createdAt: new Date().toISOString(),
            isAcceptedSolution: false,
            author: {
              id: prof.id || "",
              name: prof.name || "Verified Neighbor",
              approximateArea: prof.approximateArea || "",
              karmaPoints: prof.karmaPoints || 0,
              avatarUrl: prof.avatarUrl || "",
            },
          });
          renderThreadResponses(currentThreadResponses, activePost);
          replyBox.value = "";
          showToast("Reply posted to thread!");
        });
      }
    });
  }

  // 7. QUERY THREAD RESOLUTION
  function initThreadResolution() {
    const selectedPost = getSelectedQueryPost();
    hydrateThreadArticle(selectedPost);
    const replyBox = document.getElementById("resolution-reply-input") || document.querySelector("textarea");
    let resolved = Boolean(selectedPost && selectedPost.status === "Resolved");

    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      if (t === "mark as resolved") {
        btn.dataset.ltBound = "1";
        if (resolved) {
          btn.classList.add("lt-active-pill");
          btn.textContent = "Resolved ✓";
        }
        btn.addEventListener("click", async () => {
          const api = getApi();
          if (api && selectedPost && isMongoId(selectedPost.id)) {
            if (!api.isAuthenticated()) {
              openAuthModal({ reason: "Sign in to mark this query resolved and award helper Karma." });
              return;
            }
            try {
              const res = await api.resolveQuery(selectedPost.id);
              resolved = true;
              btn.classList.add("lt-active-pill");
              btn.textContent = "Resolved ✓";
              updateStoredPostStatus(selectedPost.id, "Resolved");
              api.getMe().then(syncAuthUI).catch(() => {});
              showToast(`Query resolved! +${res.karmaAwarded || 25} Karma awarded.`);
              return;
            } catch (err) {
              if (!err.isNetworkError) {
                showToast(err.message, "error");
                return;
              }
            }
          }
          resolved = !resolved;
          btn.classList.toggle("lt-active-pill", resolved);
          btn.textContent = resolved ? "Resolved ✓" : "Mark as Resolved";
          if (selectedPost) updateStoredPostStatus(selectedPost.id, resolved ? "Resolved" : "Open");
          showToast(resolved ? "Query marked as Resolved! Thanks for closing the loop." : "Query reopened");
        });
      } else if (t === "send reply" || t === "post reply") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", async (e) => {
          e.preventDefault();
          const text = replyBox ? replyBox.value.trim() : "";
          if (!text) {
            showToast("Write a reply before posting", "warn");
            if (replyBox) replyBox.focus();
            return;
          }
          const prof = getActiveProfile();
          let authorLabel = `${prof.name} · Verified Neighbor`;
          const api = getApi();
          if (api && selectedPost && isMongoId(selectedPost.id)) {
            if (!api.isAuthenticated()) {
              openAuthModal({ reason: "Sign in to post a reply to this neighborhood thread." });
              return;
            }
            try {
              const res = await api.addResponse(selectedPost.id, text);
              if (res.response && res.response.author) {
                authorLabel = `${res.response.author.name} · Verified Neighbor`;
              }
            } catch (err) {
              if (!err.isNetworkError) {
                showToast(err.message, "error");
                return;
              }
            }
          }
          const newReply = document.createElement("div");
          newReply.className = "bg-surface-container-lowest border border-outline-variant rounded-xl p-4 soft-shadow";
          newReply.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:14px;color:#0f766e;"></strong>
              <span style="font-size:12px;color:#64748b;">Just now</span>
            </div>
            <p style="font-size:14px;color:#1e293b;"></p>
          `;
          newReply.querySelector("strong").textContent = authorLabel;
          newReply.querySelector("p").textContent = text;
          const composerBox = replyBox.closest("div.rounded-xl, div.border") || replyBox.parentElement;
          composerBox.parentElement.insertBefore(newReply, composerBox);
          replyBox.value = "";
          showToast("Reply posted to thread!");
        });
      } else if (t.includes("helpful")) {
        bindCounterToggle(btn, "Helpful");
      }
    });
  }

  // 8. SAFETY ALERTS
  function initSafetyAlerts() {
    let loadedMore = false;
    const safetyMapEl = document.getElementById("barasat-safety-map");
    if (safetyMapEl && typeof window.L !== "undefined") {
      const sMap = window.L.map(safetyMapEl, { zoomControl: false, attributionControl: false }).setView([22.7248, 88.4789], 13);
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18 }).addTo(sMap);
      window.L.circle([22.7259, 88.4814], { radius: 420, color: "#ba1a1a", fillColor: "#ba1a1a", fillOpacity: 0.25, weight: 2 })
        .bindTooltip("Colony More: Monsoon Waterlogging")
        .addTo(sMap);
      window.L.circle([22.7294, 88.4848], { radius: 320, color: "#d97706", fillColor: "#d97706", fillOpacity: 0.2, weight: 1.5 })
        .bindTooltip("Kazipara: WBSEDCL Feeder Maintenance")
        .addTo(sMap);
      window.L.circle([22.7221, 88.4864], { radius: 280, color: "#0f766e", fillColor: "#0f766e", fillOpacity: 0.2, weight: 1.5 })
        .bindTooltip("Champadali More: Drainage Diversion")
        .addTo(sMap);
    }
    const filterChips = Array.from(document.querySelectorAll("[data-alert-filter]"));
    const alertsCol = document.querySelector("main .md\\:col-span-8");
    const alertsViewCtrl = createViewState("Safety Alerts", {
      contentEl: alertsCol,
      emptyTitle: "No safety alerts match this filter",
      emptySubtitle: "All clear in this category. Switch back to All to see active neighborhood alerts.",
      emptyActionLabel: "Show All Alerts",
      onEmptyAction: () => {
        const allChip = filterChips.find((c) => c.dataset.alertFilter === "all");
        if (allChip) allChip.click();
      },
      onRetry: (ctrl) => ctrl.setState({ isLoading: false, errorMessage: "", isEmpty: false }),
    });

    filterChips.forEach((chip) => {
      chip.dataset.ltBound = "1";
      chip.addEventListener("click", () => {
        const mode = chip.dataset.alertFilter;
        filterChips.forEach((c) => setActivePill(c, c === chip));
        let visible = 0;
        document.querySelectorAll("main .md\\:col-span-8 > *").forEach((block) => {
          const txt = block.textContent.toLowerCase();
          let show = true;
          if (mode === "urgent") {
            show = txt.includes("warning") || txt.includes("urgent") || txt.includes("suspicious");
          } else if (mode === "weather") {
            show = txt.includes("weather") || txt.includes("thunderstorm") || txt.includes("rain");
          } else if (mode === "traffic") {
            show = txt.includes("traffic") || txt.includes("road") || txt.includes("van") || txt.includes("updates");
          }
          block.style.display = show ? "" : "none";
          if (show) visible++;
        });
        alertsViewCtrl.setEmpty(visible === 0);
        showToast(`Safety alerts filter: ${getCleanText(chip)}`);
      });
    });

    document.querySelectorAll("button, a").forEach((el) => {
      const t = getCleanText(el).toLowerCase();
      if (t === "acknowledge") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          const ack = el.classList.toggle("lt-toggled");
          el.textContent = ack ? "Acknowledged ✓" : "Acknowledge";
          showToast(ack ? "Alert acknowledged" : "Acknowledgement removed");
        });
      } else if (t.startsWith("verify")) {
        bindCounterToggle(el, "Alert verification");
      } else if (t.startsWith("comment")) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          openModal({
            title: "Add Safety Update Comment",
            html: `
              <p style="font-size:13px;color:#64748b;margin-bottom:8px;">Share a live on-the-ground update for neighbors nearby.</p>
              <textarea id="lt-alert-comment" class="lt-input" rows="3" placeholder="e.g. WBSEDCL crew is on site near Colony More, power restored..."></textarea>
            `,
            actions: [
              { label: "Cancel" },
              {
                label: "Post Update",
                primary: true,
                onClick: (body) => {
                  const val = body.querySelector("#lt-alert-comment").value.trim();
                  if (!val) {
                    showToast("Please enter an update first", "warn");
                    return false;
                  }
                  const m = el.textContent.match(/(\d+)/);
                  if (m) el.textContent = el.textContent.replace(/\d+/, String(parseInt(m[1], 10) + 1));
                  showToast("Safety comment posted");
                },
              },
            ],
          });
        });
      } else if (t === "more info") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          openModal({
            title: "Safety Alert Details",
            html: `
              <p><strong>Status:</strong> Active · Community Verified</p>
              <p style="margin-top:6px;"><strong>Affected Area:</strong> Jessore Road & Colony More, Barasat (1 km radius)</p>
              <p style="margin-top:6px;"><strong>Recommended Action:</strong> Use Krishnanagar Road detour until Barasat Municipality crews clear waterlogging. Emergency services have been notified.</p>
            `,
            actions: [
              { label: "View on Map", onClick: () => navigateTo("community_map_view") },
              { label: "Close", primary: true },
            ],
          });
        });
      } else if (t === "filter") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          openModal({
            title: "Filter Safety Alerts",
            html: `
              <label style="display:flex;gap:8px;align-items:center;margin-bottom:8px;"><input type="checkbox" checked /> Weather & Infrastructure</label>
              <label style="display:flex;gap:8px;align-items:center;margin-bottom:8px;"><input type="checkbox" checked /> Traffic & Road Closures</label>
              <label style="display:flex;gap:8px;align-items:center;"><input type="checkbox" checked /> Neighborhood Watch</label>
            `,
            actions: [
              { label: "Apply", primary: true, onClick: () => showToast("Safety alert filters updated") },
            ],
          });
        });
      } else if (t === "load more updates") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          if (loadedMore) {
            showToast("No older safety alerts in the past 7 days");
            return;
          }
          loadedMore = true;
          const card = document.createElement("div");
          card.className = "bg-white border border-slate-200 rounded-xl p-4 my-3 shadow-sm";
          card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="color:#0f172a;">WBSEDCL Scheduled Feeder Check — Kazipara & Banamalipur</strong>
              <span style="font-size:12px;color:#64748b;">Yesterday · Resolved</span>
            </div>
            <p style="font-size:13px;color:#475569;margin-top:6px;">Power supply has been restored across Kazipara and Banamalipur blocks (700124).</p>
          `;
          el.parentElement.insertBefore(card, el);
          el.textContent = "All recent alerts loaded";
          showToast("Loaded older safety updates");
        });
      } else if (t.includes("digital safety handbook") || t.includes("evacuation routes")) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          openModal({
            title: getCleanText(el),
            html: `<p>Quick offline-ready emergency protocols and neighborhood shelter points for Nandagarh, Barasat (700124).</p>
                   <ul style="margin-top:8px;padding-left:18px;font-size:13px;">
                     <li>Primary Shelter: Barasat Vidyasagar Krirangan Relief Shelter (0.8 km)</li>
                     <li>Emergency: 112 · Police: 100 · Ambulance: 108 · Fire: 101</li>
                     <li>Barasat Municipality Helpline: 033-2552-3211 · WBSEDCL: 19121</li>
                   </ul>`,
            actions: [
              { label: "Open Resources Hub", onClick: () => navigateTo("community_resources_hub") },
              { label: "Close", primary: true },
            ],
          });
        });
      }
    });
  }

  // 9. KARMA LEADERBOARD
  function initLeaderboard() {
    let loadedMore = false;
    const mainContent = document.querySelector("main > div") || document.querySelector("main");
    createViewState("Karma Leaderboard", {
      contentEl: mainContent,
      emptyTitle: "No leaderboard entries yet",
      emptySubtitle: "Start helping neighbors to earn Karma points and appear on the Barasat leaderboard.",
      onRetry: (ctrl) => ctrl.setState({ isLoading: false, errorMessage: "", isEmpty: false }),
    });
    const multipliers = { "this week": 1, "this month": 3.4, "all-time": 12 };

    document.querySelectorAll("button, a").forEach((el) => {
      const t = getCleanText(el).toLowerCase();
      const icon = getIconName(el);
      if (["this week", "this month", "all-time", "all time"].includes(t)) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          document.querySelectorAll("button").forEach((b) => {
            const bt = getCleanText(b).toLowerCase();
            if (["this week", "this month", "all-time", "all time"].includes(bt)) b.classList.toggle("lt-active-pill", bt === t);
          });
          showToast(`Leaderboard timeframe: ${getCleanText(el)}`);
        });
      } else if (["neighborhood", "city-wide"].includes(t)) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          document.querySelectorAll("button").forEach((b) => {
            const bt = getCleanText(b).toLowerCase();
            if (["neighborhood", "city-wide"].includes(bt)) b.classList.toggle("lt-active-pill", bt === t);
          });
          showToast(`Scope switched to ${getCleanText(el)}`);
        });
      } else if (t === "load more") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => {
          if (loadedMore) {
            showToast("End of neighborhood leaderboard");
            return;
          }
          loadedMore = true;
          const row = document.createElement("div");
          row.className = "flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl my-2";
          row.innerHTML = `
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-weight:700;color:#64748b;">#11</span>
              <div>
                <div style="font-weight:600;color:#0f172a;">Debashis Roy</div>
                <div style="font-size:12px;color:#64748b;">18 Helpful Replies · Colony More, Barasat</div>
              </div>
            </div>
            <span style="font-weight:700;color:#386663;">640 pts</span>
          `;
          el.parentElement.insertBefore(row, el);
          el.textContent = "Showing all neighbors";
          showToast("Loaded more community champions");
        });
      } else if (t.includes("learn more about karma")) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          openModal({
            title: "How LocalTrust Karma Works",
            html: `
              <ul style="padding-left:18px;display:flex;flex-direction:column;gap:6px;">
                <li><strong>+5 pts</strong> for posting a helpful neighborhood reply</li>
                <li><strong>+15 pts</strong> when neighbors mark your reply Helpful</li>
                <li><strong>+25 pts</strong> when your answer resolves a query</li>
                <li><strong>+10 pts</strong> for verifying a local safety alert</li>
              </ul>
            `,
            actions: [{ label: "Got it", primary: true }],
          });
        });
      } else if (icon === "arrow_forward") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", () => navigateTo("account_profile_settings"));
      }
    });
  }

  // 10. COMMUNITY RESOURCES HUB
  function initResourcesHub() {
    const searchInput = document.querySelector('input[type="text"], input[type="search"]');
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase();
        document.querySelectorAll("a, section > div > div").forEach((card) => {
          if (card.closest("nav, header")) return;
          if (card.tagName === "A") {
            card.style.display = !q || card.textContent.toLowerCase().includes(q) ? "" : "none";
          }
        });
      });
    }

    document.querySelectorAll("button, a").forEach((el) => {
      const t = getCleanText(el).toLowerCase();
      const icon = getIconName(el);
      if (icon === "call") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          const card = el.closest("div.rounded-xl, div.rounded-lg, div.flex");
          const label = card ? card.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : "Emergency Contact";
          openModal({
            title: "Quick Dial Contact",
            html: `<p>Ready to dial: <strong>${label}</strong></p>`,
            actions: [
              { label: "Copy Info", onClick: () => showToast("Contact info copied") },
              { label: "Close", primary: true },
            ],
          });
        });
      } else if (t === "+ add a tool" || t === "add a tool" || icon === "add") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo("tool_library", { add: "1" });
        });
      } else if (t.includes("view all tools")) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          navigateTo("tool_library");
        });
      } else if (t === "submit tip") {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          openModal({
            title: "Submit a Neighborhood Tip",
            html: `
              <label style="font-size:13px;font-weight:600;">Tip Title</label>
              <input id="lt-tip-title" class="lt-input" placeholder="e.g. Free mulch pickup at Nabapally Park, Barasat" />
              <label style="font-size:13px;font-weight:600;">Details</label>
              <textarea id="lt-tip-body" class="lt-input" rows="3" placeholder="Share helpful info for neighbors..."></textarea>
            `,
            actions: [
              { label: "Cancel" },
              {
                label: "Submit Tip",
                primary: true,
                onClick: (body) => {
                  const title = body.querySelector("#lt-tip-title").value.trim();
                  if (!title) {
                    showToast("Enter a tip title first", "warn");
                    return false;
                  }
                  showToast("Community tip submitted! (+10 Karma)");
                },
              },
            ],
          });
        });
      } else if (
        t.includes("waste schedule") ||
        t.includes("waste collection") ||
        t.includes("barasat municipality") ||
        t.includes("kmc notices") ||
        t.includes("disaster management") ||
        t.includes("safety handbook") ||
        t.includes("block party")
      ) {
        el.dataset.ltBound = "1";
        el.addEventListener("click", (e) => {
          e.preventDefault();
          openModal({
            title: getCleanText(el),
            html: `<p>Official municipal resource guide cached for Nandagarh, Barasat (700124) residents.</p>
                   <p style="margin-top:8px;font-size:13px;color:#475569;">Last updated: This week · Verified by Community Moderators.</p>`,
            actions: [
              { label: "Download PDF", onClick: () => showToast("Started downloading guide...") },
              { label: "Close", primary: true },
            ],
          });
        });
      }
    });
  }

  // 11. SETTINGS & PROFILE SCREENS
  function compressAvatarFile(file, maxDim = 256) {
    return new Promise((resolve, reject) => {
      const allowed = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
      if (!file || (file.type && !allowed.includes(file.type.toLowerCase()))) {
        reject(new Error("Please select a JPG, PNG, GIF, or WebP image."));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        reject(new Error("Image exceeds the 5MB limit. Please choose a smaller picture."));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid or corrupted image file."));
        img.onload = () => {
          const srcW = img.naturalWidth || img.width || maxDim;
          const srcH = img.naturalHeight || img.height || maxDim;
          // Center-crop square avatar and scale down to max 256x256
          const side = Math.min(srcW, srcH);
          const sx = Math.floor((srcW - side) / 2);
          const sy = Math.floor((srcH - side) / 2);
          const outSize = Math.min(maxDim, side);

          const canvas = document.createElement("canvas");
          canvas.width = outSize;
          canvas.height = outSize;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(String(reader.result || ""));
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, outSize, outSize);
          ctx.drawImage(img, sx, sy, side, side, 0, 0, outSize, outSize);

          let dataUrl = canvas.toDataURL("image/webp", 0.82);
          if (!dataUrl || !dataUrl.startsWith("data:image/webp")) {
            dataUrl = canvas.toDataURL("image/jpeg", 0.82);
          }
          resolve(dataUrl);
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function initSettingsAndProfile() {
    bindPersistentInputs(`settings_${CURRENT_SCREEN}`);

    // Hydrate unified editable profile fields & privacy toggles from logged-in MongoDB record
    const profileFields = Array.from(document.querySelectorAll("[data-profile-field]"));
    const profileToggles = Array.from(document.querySelectorAll("[data-profile-toggle]"));
    let isFormDirty = false;
    let pendingAvatarUrl = null;

    function syncLivePreview() {
      const fMap = {};
      profileFields.forEach((el) => {
        fMap[el.dataset.profileField] = el.value;
      });
      const fullName =
        fMap.name !== undefined
          ? fMap.name.trim()
          : [fMap.firstName || "", fMap.lastName || ""].join(" ").trim();
      const prevName = document.getElementById("preview-name");
      const prevArea = document.getElementById("preview-area");
      const prevBio = document.getElementById("preview-bio");
      const bioCounter = document.getElementById("acc-bio-counter");
      if (prevName) prevName.textContent = fullName || "Neighbor";
      if (prevArea) prevArea.textContent = (fMap.approximateArea || "").trim() || "Set your locality";
      if (prevBio && fMap.bio !== undefined) prevBio.textContent = fMap.bio.trim() ? `"${fMap.bio.trim()}"` : "";
      if (bioCounter && fMap.bio !== undefined) bioCounter.textContent = `${fMap.bio.length}/250`;
    }

    function hydrateProfileForm(force = false) {
      if (isFormDirty && !force) return;
      const prof = getActiveProfile();
      const nameParts = String(prof.name || "").trim().split(/\s+/).filter(Boolean);
      const firstPart = nameParts[0] || "";
      const lastPart = nameParts.slice(1).join(" ") || "";

      profileFields.forEach((el) => {
        const k = el.dataset.profileField;
        if (k === "firstName") el.value = firstPart;
        else if (k === "lastName") el.value = lastPart;
        else if (k in prof && prof[k] !== undefined && prof[k] !== null) el.value = String(prof[k]);
        else el.value = "";
      });

      profileToggles.forEach((cb) => {
        const k = cb.dataset.profileToggle;
        if (k === "showExactLocation") cb.checked = Boolean(prof.showExactLocation);
        else if (k === "allowDirectMessages") cb.checked = prof.allowDirectMessages !== false;
      });

      applyGlobalAvatars(prof.avatarUrl, prof.name);
      syncAuthUI();
      if (profileFields.length) syncLivePreview();
    }

    profileFields.forEach((el) => {
      el.addEventListener("input", () => {
        isFormDirty = true;
        syncLivePreview();
      });
      el.addEventListener("change", () => {
        isFormDirty = true;
        syncLivePreview();
      });
    });

    profileToggles.forEach((cb) => {
      cb.addEventListener("change", () => {
        isFormDirty = true;
      });
    });

    hydrateProfileForm(true);
    window.addEventListener("localtrust:profile-hydrated", () => hydrateProfileForm(false));

    // Profile Picture (DP) upload + client-side canvas resize/compression + MongoDB save
    async function processAvatarSelection(file) {
      if (!file) return;
      const statusEl = document.getElementById("acc-avatar-status");
      if (statusEl) {
        statusEl.style.color = "#475569";
        statusEl.textContent = "Compressing and uploading photo...";
      }
      try {
        const compressedUrl = await compressAvatarFile(file, 256);
        pendingAvatarUrl = compressedUrl;
        applyGlobalAvatars(compressedUrl, getActiveProfile().name);
        const res = await saveActiveProfile({ avatarUrl: compressedUrl });
        if (statusEl) {
          statusEl.style.color = "#0f766e";
          statusEl.textContent = res.syncedToApi
            ? "Profile picture updated and saved to your account."
            : "Profile picture updated locally (sign in to sync to cloud).";
        }
        showToast(res.syncedToApi ? "Profile picture saved!" : "Profile picture updated!");
      } catch (err) {
        if (statusEl) {
          statusEl.style.color = "#ba1a1a";
          statusEl.textContent = err.message || "Failed to upload picture.";
        }
        showToast(err.message || "Failed to upload picture", "error");
      }
    }

    const avatarInput = document.getElementById("acc-avatar-input");
    const uploadAvatarBtn = document.getElementById("acc-upload-avatar-btn");
    const avatarDropzone = document.getElementById("acc-avatar-dropzone");

    if (avatarInput) {
      avatarInput.addEventListener("change", () => {
        const file = avatarInput.files && avatarInput.files[0];
        if (file) processAvatarSelection(file);
        avatarInput.value = "";
      });
    }
    if (uploadAvatarBtn && avatarInput) {
      uploadAvatarBtn.dataset.ltBound = "1";
      uploadAvatarBtn.addEventListener("click", (e) => {
        e.preventDefault();
        avatarInput.click();
      });
    }
    if (avatarDropzone && avatarInput) {
      avatarDropzone.addEventListener("click", (e) => {
        e.preventDefault();
        avatarInput.click();
      });
    }

    let detectedProfileCoords = null;

    async function handleProfileSave(e) {
      if (e) e.preventDefault();
      if (!profileFields.length && !profileToggles.length) {
        showToast("Changes saved successfully!");
        return;
      }
      const patch = {};
      let firstVal = "";
      let lastVal = "";
      let hasSplitName = false;
      profileFields.forEach((el) => {
        const k = el.dataset.profileField;
        if (k === "firstName") { firstVal = el.value.trim(); hasSplitName = true; }
        else if (k === "lastName") { lastVal = el.value.trim(); hasSplitName = true; }
        else if (k === "defaultRadiusKm") patch[k] = Number(el.value) || 5;
        else patch[k] = el.value.trim();
      });
      if (hasSplitName) patch.name = [firstVal, lastVal].filter(Boolean).join(" ").trim();
      if (patch.name !== undefined && !patch.name) {
        showToast("Full name cannot be empty", "warn");
        return;
      }
      profileToggles.forEach((cb) => {
        const k = cb.dataset.profileToggle;
        if (k) patch[k] = Boolean(cb.checked);
      });
      if (pendingAvatarUrl) patch.avatarUrl = pendingAvatarUrl;
      if (detectedProfileCoords) patch.exactLocation = detectedProfileCoords;

      try {
        const res = await saveActiveProfile(patch);
        isFormDirty = false;
        syncLivePreview();
        showToast(res.syncedToApi ? "Profile saved to your LocalTrust account!" : "Profile changes saved!");
      } catch (err) {
        showToast(err.message || "Failed to save profile", "error");
      }
    }

    // Bind profile forms & detect location buttons
    document.querySelectorAll("#lt-profile-form, #lt-account-form, #lt-settings-profile-form").forEach((f) => {
      f.addEventListener("submit", handleProfileSave);
    });

    document.querySelectorAll("[data-detect-profile-loc]").forEach((btn) => {
      btn.dataset.ltBound = "1";
      btn.addEventListener("click", async (e) => {
        e.preventDefault();
        const geo = getGeo();
        if (!geo) return;
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.textContent = "Detecting...";
        try {
          const det = await geo.detectCurrentLocation({ timeoutMs: 8000 });
          detectedProfileCoords = { lat: det.lat, lng: det.lng };
          const areaEl = document.querySelector('[data-profile-field="approximateArea"]');
          if (areaEl) {
            areaEl.value = det.approximateArea;
            syncLivePreview();
          }
          showToast(`Detected locality: ${det.approximateArea}`);
        } catch (err) {
          showToast(err.message, "warn");
        } finally {
          btn.disabled = false;
          btn.innerHTML = orig;
        }
      });
    });

    document.querySelectorAll("[data-save-profile-btn]").forEach((btn) => {
      btn.dataset.ltBound = "1";
      btn.addEventListener("click", handleProfileSave);
    });

    // Live range slider value display on Community Preferences
    const rangeInput = document.querySelector('input[type="range"]');
    if (rangeInput) {
      const valueBadge = Array.from(rangeInput.parentElement.parentElement.querySelectorAll("span, div")).find((el) =>
        /\d+(\.\d+)?\s*(mi|km|miles)/i.test(el.textContent)
      );
      rangeInput.addEventListener("input", () => {
        if (valueBadge) valueBadge.textContent = `${rangeInput.value} km`;
      });
    }

    // Toast feedback on any toggle switch change
    document.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener("change", () => {
        showToast(cb.checked ? "Setting enabled" : "Setting disabled");
      });
    });

    document.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.ltBound) return;
      const t = getCleanText(btn).toLowerCase();
      if (t === "edit") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => navigateTo("account_settings"));
      } else if (t === "view all") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => navigateTo("karma_leaderboard_community_champions"));
      } else if (t === "save changes" || t === "save personal info" || t === "save profile" || t === "save preferences") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", handleProfileSave);
      } else if (t === "cancel" && CURRENT_SCREEN === "community_preferences") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => navigateTo("account_settings"));
      } else if (t === "upload new picture") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const picker = document.createElement("input");
          picker.type = "file";
          picker.accept = "image/jpeg,image/png,image/gif,image/webp";
          picker.onchange = () => {
            const file = picker.files && picker.files[0];
            if (file) processAvatarSelection(file);
          };
          picker.click();
        });
      } else if (t === "notifications" && CURRENT_SCREEN === "platform_settings_preferences") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => showToast("Showing Notification Settings"));
      } else if (t === "manage") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Active Sessions & Connected Devices",
            html: `
              <div style="display:flex;flex-direction:column;gap:8px;">
                <div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;">
                  <strong>Windows · Chrome</strong> <span style="color:#16a34a;font-size:12px;">(This device)</span>
                  <div style="font-size:12px;color:#64748b;">Active now · Nandagarh, Barasat (700124)</div>
                </div>
                <div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;">
                  <strong>iPhone 15 · LocalTrust Mobile</strong>
                  <div style="font-size:12px;color:#64748b;">Last active 2 hours ago</div>
                </div>
              </div>
            `,
            actions: [{ label: "Done", primary: true }],
          });
        });
      } else if (t === "sign out") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Sign Out Other Devices?",
            html: `<p>This will sign out all other sessions except your current browser.</p>`,
            actions: [
              { label: "Cancel" },
              { label: "Sign Out All", danger: true, onClick: () => showToast("Signed out of all other devices") },
            ],
          });
        });
      } else if (t === "change password") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Change Password",
            html: `
              <label style="font-size:13px;font-weight:600;">Current Password</label>
              <input type="password" class="lt-input" id="lt-pw-cur" placeholder="••••••••" />
              <label style="font-size:13px;font-weight:600;">New Password</label>
              <input type="password" class="lt-input" id="lt-pw-new" placeholder="At least 8 characters" />
            `,
            actions: [
              { label: "Cancel" },
              {
                label: "Update Password",
                primary: true,
                onClick: (body) => {
                  const nw = body.querySelector("#lt-pw-new").value;
                  if (nw.length < 6) {
                    showToast("New password must be at least 6 characters", "warn");
                    return false;
                  }
                  showToast("Password updated successfully!");
                },
              },
            ],
          });
        });
      } else if (t === "download") {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data: loadState() }, null, 2)], {
            type: "application/json",
          });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "localtrust-data-export.json";
          a.click();
          showToast("Downloaded your LocalTrust data archive");
        });
      } else if (t.startsWith("deactivate account")) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", () => {
          openModal({
            title: "Deactivate LocalTrust Account?",
            html: `<p>You can temporarily hide your profile or permanently delete your neighborhood data. You can reactivate within 30 days.</p>`,
            actions: [
              { label: "Keep Account" },
              { label: "Temporarily Deactivate", danger: true, onClick: () => showToast("Account scheduled for temporary pause", "warn") },
            ],
          });
        });
      }
    });
  }

  // 12. UNIFIED TOOL LIBRARY
  function initToolLibrary() {
    const grid = document.getElementById("tool-grid");
    const searchInput = document.getElementById("tool-search");
    const countLabel = document.getElementById("tool-count-label");
    let activeCat = "all";
    let searchTerm = "";

    function updateToolCount() {
      if (!grid || !countLabel) return;
      const visible = Array.from(grid.querySelectorAll("article")).filter((c) => c.style.display !== "none").length;
      countLabel.textContent = `${visible} Tool${visible === 1 ? "" : "s"} Shown`;
    }

    const toolViewCtrl = createViewState("Tool Library", {
      contentEl: grid,
      emptyTitle: "No tools match your search",
      emptySubtitle: "Try another category or add a tool to share with your Barasat neighbors.",
      emptyActionLabel: "Show All Tools",
      onEmptyAction: () => {
        activeCat = "all";
        searchTerm = "";
        if (searchInput) searchInput.value = "";
        document.querySelectorAll("[data-tool-cat]").forEach((b) => setActivePill(b, b.dataset.toolCat === "all"));
        filterTools();
      },
      onRetry: (ctrl) => ctrl.setState({ isLoading: false, errorMessage: "", isEmpty: false }),
    });

    function filterTools() {
      if (!grid) return;
      let shown = 0;
      grid.querySelectorAll("article").forEach((card) => {
        const cat = (card.dataset.category || "").toLowerCase();
        const txt = card.textContent.toLowerCase();
        const catOk = activeCat === "all" || cat === activeCat;
        const searchOk = !searchTerm || txt.includes(searchTerm);
        const vis = catOk && searchOk;
        card.style.display = vis ? "" : "none";
        if (vis) shown++;
      });
      updateToolCount();
      toolViewCtrl.setEmpty(shown === 0 && grid.querySelectorAll("article").length > 0);
    }

    function bindBorrowButton(btn, card) {
      if (btn.dataset.ltBound) return;
      btn.dataset.ltBound = "1";
      const title = card.querySelector("h3")?.textContent.trim() || "Tool";
      const statusBadge = card.querySelector(".tool-status");
      const borrowed = loadState().borrowedTools || {};

      function markRequested() {
        if (statusBadge) {
          statusBadge.textContent = "Requested";
          statusBadge.style.background = "#d0e4e1";
          statusBadge.style.color = "#1e4e4c";
        }
        const inner = btn.querySelector("span") || btn;
        inner.textContent = "Request Sent ✓";
        inner.className = "block w-full py-2 px-3 rounded-lg bg-secondary-container text-on-secondary-container text-label-md text-center";
      }

      if (borrowed[title]) markRequested();

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal({
          title: `Request to Borrow: ${title}`,
          html: `
            <p style="margin-bottom:10px;">Send a quick borrow request to your neighbor. Standard neighborhood loans are free for up to 3 days.</p>
            <label style="font-size:13px;font-weight:600;">Preferred Pickup Day</label>
            <input id="lt-borrow-day" class="lt-input" value="Tomorrow afternoon" />
            <label style="font-size:13px;font-weight:600;">Note to Neighbor</label>
            <textarea id="lt-borrow-note" class="lt-input" rows="3" placeholder="Hi! I'd love to borrow this for a quick weekend project and will return it clean."></textarea>
          `,
          actions: [
            { label: "Cancel" },
            {
              label: "Send Borrow Request",
              primary: true,
              onClick: () => {
                const cur = loadState().borrowedTools || {};
                cur[title] = true;
                saveState({ borrowedTools: cur });
                markRequested();
                showToast(`Borrow request sent for ${title}!`);
              },
            },
          ],
        });
      });
    }

    function createToolCard(tool) {
      const card = document.createElement("article");
      card.dataset.category = (tool.category || "hand tools").toLowerCase();
      card.className = "bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col";
      card.innerHTML = `
        <div class="aspect-[4/3] bg-secondary-container/45 relative flex items-center justify-center">
          <span class="material-symbols-outlined text-primary" style="font-size: 56px;">build</span>
          <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-container-lowest/90 text-on-surface border border-outline-variant/60"></span>
        </div>
        <div class="p-4 flex-1 flex flex-col">
          <div class="flex items-start justify-between gap-2">
            <h3 class="text-label-md text-[16px] text-on-surface"></h3>
            <span class="tool-status inline-flex items-center gap-1 text-[12px] font-semibold text-primary bg-secondary-container px-2 py-0.5 rounded-full shrink-0">Available</span>
          </div>
          <p class="text-label-sm text-on-surface-variant mt-1.5 flex items-center gap-1">
            <span class="material-symbols-outlined text-[15px] text-outline">location_on</span>
            0.2 km · Nandagarh, Barasat · Shared by You
          </p>
          <p class="text-[13px] text-on-surface-variant mt-2 line-clamp-2"></p>
          <button class="mt-auto pt-3 w-full">
            <span class="block w-full py-2 px-3 rounded-lg bg-primary text-on-primary text-label-md hover:bg-surface-tint transition-colors text-center">Request to Borrow</span>
          </button>
        </div>
      `;
      card.querySelector(".absolute").textContent = tool.category || "Hand Tools";
      card.querySelector("h3").textContent = tool.name;
      card.querySelectorAll("p")[1].textContent = tool.notes || "Shared with verified Barasat neighbors.";
      bindBorrowButton(card.querySelector("button"), card);
      return card;
    }

    function openAddToolModal() {
      openModal({
        title: "Add a Tool to Neighborhood Library",
        html: `
          <label style="font-size:13px;font-weight:600;">Tool Name</label>
          <input id="lt-new-tool-name" class="lt-input" placeholder="e.g. Electric Leaf Blower" />
          <label style="font-size:13px;font-weight:600;">Category</label>
          <select id="lt-new-tool-cat" class="lt-input">
            <option>Lawn & Garden</option>
            <option>Ladders & Reach</option>
            <option>Power & Cleaning</option>
            <option>Hand Tools</option>
          </select>
          <label style="font-size:13px;font-weight:600;">Details &amp; Pickup Notes</label>
          <textarea id="lt-new-tool-notes" class="lt-input" rows="3" placeholder="e.g. Includes battery & charger. Free pickup on porch after 5 PM."></textarea>
        `,
        actions: [
          { label: "Cancel" },
          {
            label: "+ Add Tool",
            primary: true,
            onClick: (body) => {
              const name = body.querySelector("#lt-new-tool-name").value.trim();
              const category = body.querySelector("#lt-new-tool-cat").value;
              const notes = body.querySelector("#lt-new-tool-notes").value.trim();
              if (!name) {
                showToast("Please enter a tool name", "warn");
                return false;
              }
              const tools = loadState().tools || [];
              const item = { id: Date.now(), name, category, notes };
              tools.unshift(item);
              saveState({ tools });
              if (grid) grid.prepend(createToolCard(item));
              filterTools();
              showToast(`Added "${name}" to the Tool Library! (+15 Karma)`);
            },
          },
        ],
      });
    }

    // Load saved user-added tools
    const savedTools = loadState().tools || [];
    if (grid && savedTools.length) {
      for (const tool of savedTools) {
        grid.prepend(createToolCard(tool));
      }
    }

    // Bind borrow buttons on existing cards
    if (grid) {
      grid.querySelectorAll("article").forEach((card) => {
        const btn = card.querySelector("button");
        if (btn) bindBorrowButton(btn, card);
      });
    }

    // Bind category pills
    const catBtns = Array.from(document.querySelectorAll("[data-tool-cat]"));
    catBtns.forEach((btn) => {
      btn.dataset.ltBound = "1";
      btn.addEventListener("click", () => {
        activeCat = btn.dataset.toolCat;
        catBtns.forEach((b) => setActivePill(b, b === btn));
        filterTools();
        showToast(`Tool category: ${getCleanText(btn)}`);
      });
    });

    // Bind "+ Add a Tool" buttons
    document.querySelectorAll("button").forEach((btn) => {
      const t = getCleanText(btn).toLowerCase();
      if (t.includes("add a tool")) {
        btn.dataset.ltBound = "1";
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          openAddToolModal();
        });
      }
    });

    // Bind live search
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchTerm = searchInput.value.trim().toLowerCase();
        filterTools();
      });
    }

    updateToolCount();
    if (URL_PARAMS.get("add") === "1") {
      setTimeout(openAddToolModal, 200);
    }
  }

  // ---------- Live Backend Hydration (Graceful Offline Fallback) ----------
  async function hydrateLiveViewData() {
    const api = getApi();
    if (!api) return;

    try {
      // 1. Neighborhood Feed -> GET /api/queries
      if (CURRENT_SCREEN === "local_feed_geo_fenced_radar") {
        const res = await api.getQueries({});
        const livePosts = (res.queries || []).map(normalizePost);
        const grid = document.querySelector("main .grid");
        if (grid && livePosts.length) {
          const catIcons = {
            Services: "home_repair_service",
            Medical: "medical_services",
            "Tool Library": "build",
            General: "forum",
          };
          grid.innerHTML = "";
          for (const post of livePosts) {
            const card = document.createElement("article");
            card.dataset.postId = post.id;
            const isUrgent = Boolean(post.isUrgent);
            const isResolved = post.status === "Resolved";
            card.className = isUrgent
              ? "bg-surface-container-lowest border border-[#f59e0b] rounded-xl p-4 flex flex-col justify-between h-full gap-3 relative shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow lt-clickable-card"
              : "bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col justify-between h-full gap-3 relative shadow-[0_4px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-shadow lt-clickable-card";
            const iconName = isUrgent ? "priority_high" : (catIcons[post.category] || "forum");
            const iconBg = isUrgent ? "#fef3c7" : "rgba(15, 118, 110, 0.12)";
            const iconColor = isUrgent ? "#d97706" : "#0f766e";
            const metaText = formatPostMeta(post);

            card.innerHTML = `
              ${isUrgent ? '<div class="absolute top-0 left-0 w-full h-1 bg-[#f59e0b] rounded-t-xl"></div>' : ""}
              <div>
                <div class="flex justify-between items-start gap-2 mb-2">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" style="background:${iconBg};color:${iconColor};">
                      <span class="material-symbols-outlined">${iconName}</span>
                    </div>
                    <div class="min-w-0">
                      <h3 class="text-headline-md font-headline-md text-on-surface leading-snug"></h3>
                      <div class="flex items-center flex-wrap gap-1.5 mt-0.5">
                        <span class="lt-cat-badge inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold" style="background:rgba(15,118,110,0.12);color:#0f766e;"></span>
                        ${isUrgent ? '<span class="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-semibold" style="background:#fef3c7;color:#b45309;"><span class="material-symbols-outlined text-[13px]">error</span>Urgent</span>' : ""}
                        ${isResolved ? '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-secondary-container text-[#0f766e]">Resolved</span>' : ""}
                        ${metaText ? '<span class="lt-quick-meta inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-surface-container text-on-surface-variant"></span>' : ""}
                      </div>
                    </div>
                  </div>
                  <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant shrink-0">+${post.karmaReward} Karma</span>
                </div>
                <p class="lt-post-body text-body-md font-body-md text-on-surface-variant line-clamp-2 mt-2"></p>
              </div>
              <div class="flex justify-between items-center mt-auto pt-3 border-t border-outline-variant gap-2">
                <div class="flex flex-wrap gap-x-3 gap-y-1 text-label-sm font-label-sm text-outline">
                  <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">location_on</span><span class="lt-post-loc"></span></span>
                  <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">schedule</span>${formatPostTime(post.createdAt)}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  ${isCurrentUserPostOwner(post) ? `<button type="button" data-delete-post-id="${escHtml(post.id)}" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-semibold border border-[#ba1a1a]/35 text-[#ba1a1a] hover:bg-[#ffdad6]/60 transition-colors" title="Delete your post"><span class="material-symbols-outlined text-[15px]">delete</span><span>Delete Post</span></button>` : ""}
                  <div class="flex items-center gap-1 text-label-md font-label-md text-primary shrink-0">
                    <span class="material-symbols-outlined text-[18px]">chat_bubble</span> ${post.replies || 0}
                  </div>
                </div>
              </div>
            `;
            card.querySelector("h3").textContent = post.title;
            card.querySelector(".lt-cat-badge").textContent = post.category;
            if (metaText) card.querySelector(".lt-quick-meta").textContent = metaText;
            card.querySelector(".lt-post-body").textContent = post.description;
            card.querySelector(".lt-post-loc").textContent = `${post.authorName} · ${post.neighborhoodArea} · ${post.radiusKm} km`;
            const feedDelBtn = card.querySelector("[data-delete-post-id]");
            if (feedDelBtn) {
              feedDelBtn.dataset.ltBound = "1";
              feedDelBtn.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                openDeleteQueryConfirmModal(post, {
                  onDeleted: () => {
                    card.remove();
                    applyFeedFilter();
                  },
                });
              });
            }
            card.addEventListener("click", (e) => {
              if (e.target.closest("button, a")) return;
              try {
                sessionStorage.setItem("localtrust_selected_post", JSON.stringify(post));
              } catch {}
              navigateTo(
                post.status === "Resolved" ? "query_thread_resolution" : "query_thread_detailed_responses",
                { id: post.id }
              );
            });
            grid.appendChild(card);
          }
          applyFeedFilter();
        }
        return;
      }

      // 2. Query Thread -> GET /api/queries/:id (with fallback to latest live query if opened directly without ?id)
      if (CURRENT_SCREEN === "query_thread_detailed_responses" || CURRENT_SCREEN === "query_thread_resolution") {
        let selected = getSelectedQueryPost();
        if (!selected || !isMongoId(selected.id)) {
          const listRes = await api.getQueries({});
          if (listRes && Array.isArray(listRes.queries) && listRes.queries.length) {
            selected = normalizePost(listRes.queries[0]);
          }
        }
        if (selected && isMongoId(selected.id)) {
          const data = await api.getQueryById(selected.id);
          if (data && data.query) {
            const norm = normalizePost(data.query);
            try {
              sessionStorage.setItem("localtrust_selected_post", JSON.stringify(norm));
            } catch {}
            hydrateThreadArticle(norm);
            renderThreadResponses(Array.isArray(data.responses) ? data.responses : [], norm);
          }
        } else if (selected) {
          hydrateThreadArticle(selected);
          renderThreadResponses([], selected);
        }
        return;
      }

      // 3. Tool Library -> GET /api/tools + live PATCH /api/tools/:id/borrow
      if (CURRENT_SCREEN === "tool_library") {
        const res = await api.getTools({});
        const grid = document.getElementById("tool-grid");
        if (grid && Array.isArray(res.tools) && res.tools.length) {
          grid.innerHTML = "";
          for (const tool of res.tools) {
            const card = document.createElement("article");
            card.dataset.category = (tool.category || "hand tools").toLowerCase();
            card.dataset.toolId = tool.id;
            card.className = "bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-full";
            card.innerHTML = `
              <div class="aspect-[4/3] bg-secondary-container/45 relative flex items-center justify-center">
                <span class="material-symbols-outlined text-primary" style="font-size: 56px;">build</span>
                <span class="lt-t-cat absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-surface-container-lowest/90 text-on-surface border border-outline-variant/60"></span>
              </div>
              <div class="p-4 flex-1 flex flex-col">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-label-md text-[16px] text-on-surface"></h3>
                  <span class="tool-status inline-flex items-center gap-1 text-[12px] font-semibold px-2 py-0.5 rounded-full shrink-0"></span>
                </div>
                <p class="lt-t-meta text-label-sm text-on-surface-variant mt-1.5 flex items-center gap-1"></p>
                <p class="text-[13px] text-on-surface-variant mt-2">Up to ${tool.borrowDurationDays || 2}-day free neighbor loan.</p>
                <button type="button" class="mt-auto pt-3 w-full">
                  <span class="lt-borrow-span block w-full py-2 px-3 rounded-lg text-label-md transition-colors text-center"></span>
                </button>
              </div>
            `;
            card.querySelector(".lt-t-cat").textContent = tool.category || "Hand Tools";
            card.querySelector("h3").textContent = tool.name;
            card.querySelector(".lt-t-meta").textContent = `${tool.approximateArea} · Shared by ${tool.ownerName}`;

            const statusEl = card.querySelector(".tool-status");
            const btn = card.querySelector("button");
            const span = card.querySelector(".lt-borrow-span");

            function paintTool(isAvail) {
              statusEl.textContent = isAvail ? "Available" : "Borrowed";
              statusEl.style.background = isAvail ? "#d0e4e1" : "#ffdbcf";
              statusEl.style.color = isAvail ? "#0f766e" : "#764939";
              span.textContent = isAvail ? "Request to Borrow" : "Return Tool";
              span.style.background = isAvail ? "#0f766e" : "#f3f4f3";
              span.style.color = isAvail ? "#ffffff" : "#191c1c";
            }

            paintTool(tool.available);
            btn.dataset.ltBound = "1";
            btn.addEventListener("click", async () => {
              if (!api.isAuthenticated()) {
                openAuthModal({ reason: "Sign in to borrow or return tools from the Barasat Tool Library." });
                return;
              }
              try {
                const updated = await api.toggleBorrowTool(tool.id);
                paintTool(updated.tool.available);
                showToast(updated.tool.available ? `Returned "${tool.name}"` : `Borrowed "${tool.name}"!`);
              } catch (err) {
                showToast(err.message, "error");
              }
            });
            grid.appendChild(card);
          }
          const countLabel = document.getElementById("tool-count-label");
          if (countLabel) countLabel.textContent = `${res.tools.length} Tools Live`;
        }
        return;
      }

      // 4. Local Directory -> GET /api/directory
      if (CURRENT_SCREEN === "commercial_directory_local_businesses") {
        const res = await api.getDirectory({});
        if (Array.isArray(res.businesses) && res.businesses.length) {
          showToast(`Loaded ${res.businesses.length} verified businesses from LocalTrust API`);
        }
        return;
      }

      // 5. Safety Alerts -> GET /api/alerts
      if (CURRENT_SCREEN === "safety_alerts_community_security") {
        const res = await api.getAlerts({});
        if (Array.isArray(res.alerts) && res.alerts.length) {
          showToast(`Synced ${res.alerts.length} live neighborhood safety alerts`);
        }
        return;
      }

      // 6. Karma Leaderboard -> GET /api/leaderboard
      if (CURRENT_SCREEN === "karma_leaderboard_community_champions") {
        const res = await api.getLeaderboard({});
        if (Array.isArray(res.leaderboard) && res.leaderboard.length) {
          showToast(`Synced live leaderboard (${res.leaderboard.length} neighbors)`);
        }
      }
    } catch (err) {
      // Backend not started yet during local UI testing -> stay smoothly on static/local mock state
      if (!err || !err.isNetworkError) {
        const ctrl = window.LocalTrustViewControllers && Object.values(window.LocalTrustViewControllers)[0];
        if (ctrl && err && err.message) {
          ctrl.setError(err.message);
        }
      }
    }
  }

  // ---------- Boot ----------
  function init() {
    switch (CURRENT_SCREEN) {
      case "local_feed_geo_fenced_radar":
        initLocalFeed();
        break;
      case "post_creation_modal":
        initPostCreation();
        break;
      case "commercial_directory_local_businesses":
        initDirectory();
        break;
      case "business_registration_step_1_basics":
      case "business_registration_step_2_location":
      case "business_registration_step_3_verification":
        initBusinessReg();
        break;
      case "community_map_view":
        initCommunityMap();
        break;
      case "query_thread_detailed_responses":
        initThreadResponses();
        break;
      case "query_thread_resolution":
        initThreadResolution();
        break;
      case "safety_alerts_community_security":
        initSafetyAlerts();
        break;
      case "karma_leaderboard_community_champions":
        initLeaderboard();
        break;
      case "community_resources_hub":
        initResourcesHub();
        // Also connect clickable Tool Library preview cards in Resources Hub directly to Tool Library
        document.querySelectorAll("section .cursor-pointer").forEach((card) => {
          if (card.textContent.includes("Lawnmower") || card.textContent.includes("Ladder") || card.textContent.includes("Pressure Washer") || card.textContent.includes("View All Tools")) {
            card.addEventListener("click", () => navigateTo("tool_library"));
          }
        });
        break;
      case "tool_library":
        initToolLibrary();
        break;
      case "account_profile_settings":
      case "account_settings":
      case "community_preferences":
      case "platform_settings_preferences":
      case "privacy_security_settings":
        initSettingsAndProfile();
        break;
    }

    // Bind universal navigation & utility icons for all remaining buttons/links
    bindGlobalNavigation();

    // Hydrate live MongoDB API data when backend server is running (graceful fallback if offline)
    hydrateLiveViewData();

    // Prevent any lingering href="#" from jumping to top without feedback
    document.querySelectorAll('a[href="#"]').forEach((a) => {
      if (!a.dataset.ltBound) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          const label = getCleanText(a);
          if (label) showToast(`${label}`);
        });
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
