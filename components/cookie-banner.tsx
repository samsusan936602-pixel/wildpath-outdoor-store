"use client";

import { useSyncExternalStore } from "react";

const cookieEvent = "wildpath-cookie-choice-change";

function subscribe(callback: () => void) {
  window.addEventListener(cookieEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(cookieEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem("wildpath-cookie-choice") ?? "prompt";
}

export function CookieBanner() {
  const choice = useSyncExternalStore(subscribe, getSnapshot, () => "accepted");

  if (choice === "accepted") return null;

  return (
    <section
      aria-label="Cookie notice"
      style={{
        position: "fixed",
        zIndex: 100,
        left: 18,
        right: 18,
        bottom: 18,
        maxWidth: 760,
        padding: 18,
        borderRadius: 6,
        background: "rgba(13, 36, 27, 0.96)",
        color: "white",
        boxShadow: "0 18px 55px rgba(0,0,0,.24)"
      }}
    >
      <p style={{ margin: "0 0 12px", lineHeight: 1.45 }}>
        WILDPATH uses essential cookies for cart and site preferences. With
        consent, analytics cookies can help us improve gear guides and shopping
        journeys.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            localStorage.setItem("wildpath-cookie-choice", "accepted");
            window.dispatchEvent(new Event(cookieEvent));
          }}
        >
          Accept
        </button>
        <a className="button button-ghost" href="/policies/#cookie-policy">
          Manage preferences
        </a>
      </div>
    </section>
  );
}
