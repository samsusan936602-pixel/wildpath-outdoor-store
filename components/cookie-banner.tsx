"use client";

import { useSyncExternalStore } from "react";

const storageEvent = "wildpath-storage-notice-change";
const storageKey = "wildpath-storage-notice";

function subscribe(callback: () => void) {
  window.addEventListener(storageEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(storageEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return localStorage.getItem(storageKey) ?? "show";
}

export function CookieBanner() {
  const choice = useSyncExternalStore(subscribe, getSnapshot, () => "hidden");

  if (choice === "hidden") return null;

  return (
    <section
      className="storage-notice"
      aria-label="Local storage notice"
    >
      <p>Your kit is saved in this browser. You can clear it at any time from your browser settings.</p>
      <div>
        <button
          className="button button-primary"
          type="button"
          onClick={() => {
            localStorage.setItem(storageKey, "hidden");
            window.dispatchEvent(new Event(storageEvent));
          }}
        >
          Dismiss
        </button>
        {/* Static export requires a document navigation on generic file hosts. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="button button-ghost" href="/policies/privacy/">
          Storage details
        </a>
      </div>
    </section>
  );
}
