if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
const CHECK_API = "https://security96-check.sultanramzanrana.workers.dev/";

async function readJson(res) {
  try { return await res.json(); } catch { return {}; }
}

const makeCodeBtn = document.getElementById("make-code");
if (makeCodeBtn) {
  makeCodeBtn.addEventListener("click", async () => {
    const out = document.getElementById("code-out");
    const urlInput = document.querySelector('[name="url"]');
    const codeInput = document.querySelector('[name="ownership_code"]');
    if (!out || !urlInput) return;
    const url = urlInput.value.trim();
    if (!url) { out.textContent = "Enter your website address first, then make your code."; return; }
    out.textContent = "Making your code...";
    makeCodeBtn.disabled = true;
    try {
      const res = await fetch(CHECK_API + "ownership-code", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }) });
      const data = await readJson(res);
      if (!res.ok || !data.ownership_code) {
        out.textContent = data.error || "Your code could not be made. Try again.";
        return;
      }
      const code = String(data.ownership_code);
      if (codeInput) codeInput.value = code;
      const blob = new Blob([code + "\n"], { type: "text/plain" });
      const a = document.createElement("a");
      const objectUrl = URL.createObjectURL(blob);
      a.href = objectUrl;
      a.download = "security96-verify.txt";
      a.textContent = "Download security96-verify.txt";
      a.addEventListener("click", () => {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      });
      const codeEl = document.createElement("b");
      codeEl.textContent = code;
      out.replaceChildren(
        "Your code works once and expires in 30 minutes: ",
        codeEl, document.createElement("br"), a);
    } catch {
      out.textContent = "Your code could not be made. Check your connection and try again.";
    } finally {
      makeCodeBtn.disabled = false;
    }
  });
}

const checkForm = document.getElementById("check-form");
if (checkForm) {
  checkForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = document.getElementById("check-result");
    if (!out) return;
    const submitBtn = checkForm.querySelector('[type="submit"]');
    const f = new FormData(e.target);
    out.textContent = "Checking your website...";
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await fetch(CHECK_API, { method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: f.get("url"), email: f.get("email"),
          ownership_code: f.get("ownership_code"),
          permission: f.get("permission") === "on" }) });
      const data = await readJson(res);
      if (!res.ok) { out.textContent = data.error || "Check could not run."; return; }
      try {
        const key = "security96-reports";
        const old = JSON.parse(localStorage.getItem(key) || "[]");
        const list = Array.isArray(old) ? old : [];
        list.unshift({ target: data.target || String(f.get("url") || ""),
          report_id: data.report_id || "", checked_at: data.checked_at || "",
          counts: data.counts || {}, findings: Array.isArray(data.findings) ? data.findings : [] });
        localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
      } catch {}
      const counts = data.counts || {};
      const findings = Array.isArray(data.findings) ? data.findings : [];
      out.replaceChildren();
      const head = document.createElement("p");
      head.textContent = "Report " + (data.report_id || "") + " · " +
        (data.checked_at || "") +
        " · High " + (counts.high ?? 0) + " · Medium " + (counts.medium ?? 0) +
        " · Low " + (counts.low ?? 0);
      out.appendChild(head);
      for (const x of findings) {
        const row = document.createElement("p");
        row.textContent = x.title || "";
        const fix = document.createElement("small");
        fix.textContent = x.fix || "";
        row.append(document.createElement("br"), fix);
        out.appendChild(row);
      }
      const saved = document.createElement("p");
      const link = document.createElement("a");
      link.href = "dashboard.html"; link.textContent = "Saved in My dashboard";
      saved.appendChild(link); out.appendChild(saved);
    } catch {
      out.textContent = "Checking service is not live yet. Please request a check by email.";
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
