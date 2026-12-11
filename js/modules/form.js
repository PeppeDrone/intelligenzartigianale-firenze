/** Contact form → WhatsApp / SMS prefilled message. */

export function initForm() {
  const form = document.getElementById("day-form");
  if (!form) return;

  const year = document.getElementById("y");
  if (year) year.textContent = String(new Date().getFullYear());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const channel = e.submitter?.dataset?.channel || "wa";
    const name = form.name.value.trim();
    const sector = form.sector.value.trim();
    const problem = form.problem.value.trim();
    const desc = form.desc.value.trim();

    if (!name || !sector || !problem) {
      form.reportValidity();
      return;
    }

    const lines = [
      "Salve, vi contatto dal sito Intelligenza Artigianale.",
      `Nome/Azienda: ${name}`,
      `Settore: ${sector}`,
      `Problema: ${problem}`,
    ];
    if (desc) lines.push(`Giornata: ${desc}`);
    const text = lines.join("\n");

    if (channel === "sms") {
      window.location.href = `sms:+393382274066?body=${encodeURIComponent(text)}`;
    } else {
      window.open(
        `https://wa.me/393382274066?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  });
}
