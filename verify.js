"use strict";

(async function verifySignupEmail() {
  const message = document.getElementById("verify-message");
  const params = new URLSearchParams(window.location.search);
  const tokenHash = params.get("token_hash");
  const type = params.get("type");

  window.history.replaceState({}, document.title, window.location.pathname);

  function show(state, text) {
    message.dataset.state = state;
    message.textContent = text;
  }

  if (!tokenHash || type !== "email") {
    show(
      "error",
      "This verification link is incomplete. Request a new email from Photomate Pro."
    );
    return;
  }

  const config = window.SHEZART_AUTH_CONFIG || {};
  const projectUrl =
    typeof config.projectUrl === "string" ? config.projectUrl.trim().replace(/\/+$/, "") : "";
  const anonKey = typeof config.anonKey === "string" ? config.anonKey.trim() : "";
  if (
    !projectUrl.startsWith("https://") ||
    !anonKey ||
    anonKey.includes("YOUR_PUBLIC_")
  ) {
    show("error", "This verification page is not configured yet. Please try again later.");
    return;
  }

  let response;
  try {
    response = await fetch(`${projectUrl}/auth/v1/verify`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        token_hash: tokenHash,
        type: "email"
      })
    });
  } catch {
    show("error", "Could not connect to verify your email. Check your connection and try again.");
    return;
  }

  if (!response.ok) {
    show(
      "error",
      "This verification link is invalid, expired, or already used. Request a new email from Photomate Pro."
    );
    return;
  }

  let result;
  try {
    result = await response.json();
  } catch {
    show("error", "The verification service returned an unexpected response. Please try again.");
    return;
  }

  if (!result.user || !result.user.email) {
    show("error", "Your email could not be verified. Request a new email from Photomate Pro.");
    return;
  }

  show(
    "success",
    "Your email is verified. You can close this page and return to Photomate Pro to sign in."
  );
})();
