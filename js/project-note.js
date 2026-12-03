function fieldValue(form, name) {
  return String(new FormData(form).get(name) || "").trim();
}

function buildNote(form) {
  const category = fieldValue(form, "category");
  const details = fieldValue(form, "details");
  if (!category || !details) return null;

  const lines = [
    "WOODLAND GRAIN WORKS — PROJECT NOTE",
    "",
    `Name: ${fieldValue(form, "name") || "Not added"}`,
    `Reply to: ${fieldValue(form, "email") || "Not added"}`,
    `Project direction: ${category}`,
    "",
    "What I want to make or solve:",
    details,
    "",
    `Size / quantity: ${fieldValue(form, "scale") || "Not sure yet"}`,
    `Material thoughts: ${fieldValue(form, "material") || "Open to suggestions"}`,
    `Timing: ${fieldValue(form, "timing") || "Flexible / not added"}`,
    `Budget notes: ${fieldValue(form, "budget") || "Not added"}`,
  ];

  return lines.join("\n");
}

async function copyNote(note) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(note);
    return;
  }
  const text = document.createElement("textarea");
  text.value = note;
  text.setAttribute("readonly", "");
  text.style.position = "fixed";
  text.style.opacity = "0";
  document.body.append(text);
  text.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Copy unavailable");
  } finally {
    text.remove();
  }
}

function downloadNote(note) {
  const url = URL.createObjectURL(
    new Blob([note], { type: "text/plain;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "woodland-grain-project-note.txt";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function initProjectNote() {
  const form = document.querySelector("[data-project-note]");
  const email = document.querySelector("[data-inquiry-email]");
  if (!form || !email) return;

  const status = form.querySelector("[data-note-status]");
  const preview = form.querySelector("[data-note-preview]");
  const resetFeedback = () => {
    status.textContent = "Nothing is sent or stored by this page.";
    status.dataset.state = "idle";
    preview.hidden = true;
    preview.value = "";
  };

  const showPreview = (note, message) => {
    status.textContent = message;
    status.dataset.state = "error";
    preview.value = note;
    preview.hidden = false;
    preview.focus();
    preview.select();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    resetFeedback();
    const note = buildNote(form);

    if (!note) {
      status.textContent =
        "Add a project direction and a short description first.";
      status.dataset.state = "error";
      form
        .querySelector("[name='category']:invalid, [name='details']:invalid")
        ?.focus();
      return;
    }

    const action = event.submitter?.dataset.noteAction;
    try {
      if (action === "download") {
        downloadNote(note);
        status.textContent = "Text file ready. Check your browser’s downloads.";
        status.dataset.state = "success";
        return;
      }
      if (action === "copy") {
        await copyNote(note);
        status.textContent =
          "Copied. Paste this note wherever you want to keep or send it.";
        status.dataset.state = "success";
        return;
      }

      const subject = encodeURIComponent(
        "Woodland Grain Works project inquiry",
      );
      const body = encodeURIComponent(note.replace(/\r?\n/g, "\r\n"));
      const draft = `${email.href}?subject=${subject}&body=${body}`;
      // Long mailto links can be truncated by browsers or mail apps.
      if (draft.length > 2000) {
        showPreview(
          note,
          "This note is too long to prefill reliably. Copy it and email it using the address on this page.",
        );
        return;
      }

      status.textContent =
        "Send the draft from your email app. If it doesn’t open, copy the note and email it yourself.";
      status.dataset.state = "draft";
      window.location.href = draft;
    } catch {
      showPreview(
        note,
        "That action was blocked. Copy the note from the preview and email it yourself.",
      );
    }
  });

  form.addEventListener("reset", resetFeedback);
  form.addEventListener("input", (event) => {
    if (event.target !== preview && status.dataset.state !== "idle")
      resetFeedback();
  });

  form.querySelector("[data-note-fields]").disabled = false;
}
