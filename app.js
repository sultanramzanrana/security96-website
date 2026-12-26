if ("serviceWorker" in navigator) { navigator.serviceWorker.register("sw.js"); }
document.getElementById("make-code").addEventListener("click", async () => {
  const out = document.getElementById("code-out");
  const url = document.querySelector('[name="url"]').value.trim();
  if (!url) { out.textContent = "Enter your website address first, then make your code."; return; }
  out.textContent = "Making your code...";
  try {
    const res = await fetch("https://security96-check.sultanramzanrana.workers.dev/ownership-code", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }) });
    const data = await res.json();
    if (!res.ok || !data.ownership_code) { out.textContent = data.error || "Your code could not be made. Try again."; return; }
    const code = data.ownership_code;
    document.querySelector('[name="ownership_code"]').value = code;
    const blob = new Blob([code + "\n"], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "security96-verify.txt";
    a.textContent = "Download security96-verify.txt";
    const codeEl = document.createElement("b");
    codeEl.textContent = code;
    out.replaceChildren(
      "Your code works once and expires in 30 minutes: ",
      codeEl, document.createElement("br"), a);
  } catch { out.textContent = "Your code could not be made. Check your connection and try again."; }
});
const CHECK_API = "https://security96-check.sultanramzanrana.workers.dev/";
document.getElementById("check-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const out = document.getElementById("check-result");
  const f = new FormData(e.target);
  out.textContent = "Checking your website...";
  try {
    const res = await fetch(CHECK_API, { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url: f.get("url"), email: f.get("email"),
        ownership_code: f.get("ownership_code"),
        permission: f.get("permission") === "on" }) });
    const data = await res.json();
    if (!res.ok) { out.textContent = data.error || "Check could not run."; return; }
    out.replaceChildren();
    const head = document.createElement("p");
    head.textContent = "Report " + data.report_id + " · " + data.checked_at +
      " · High " + data.counts.high + " · Medium " + data.counts.medium +
      " · Low " + data.counts.low;
    out.appendChild(head);
    for (const x of data.findings) {
      const row = document.createElement("p");
      row.textContent = x.title;
      const fix = document.createElement("small");
      fix.textContent = x.fix;
      row.append(document.createElement("br"), fix);
      out.appendChild(row);
    }
  } catch {
    out.textContent = "Checking service is not live yet. Please request a check by email.";
  }
});
