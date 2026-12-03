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
  if (!form) return;

  const status = form.querySelector("[data-note-status]");
  const preview = form.querySelector("[data-note-preview]");
  const resetFeedback = () => {
    status.textContent = "Nothing is sent or stored by this page.";
    status.dataset.state = "idle";
    preview.hidden = true;
    preview.value = "";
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

    const wantsFile = event.submitter?.dataset.noteAction === "download";
    try {
      if (wantsFile) {
        downloadNote(note);
        status.textContent = "Text file ready. Check your browser’s downloads.";
        status.dataset.state = "success";
        return;
      }
      await copyNote(note);
      status.textContent =
        "Copied. Paste this note wherever you want to keep or send it.";
      status.dataset.state = "success";
    } catch {
      status.textContent =
        "Automatic copy or download was blocked. Copy the note from the preview.";
      status.dataset.state = "error";
      preview.value = note;
      preview.hidden = false;
      preview.focus();
      preview.select();
    }
  });

  form.addEventListener("reset", resetFeedback);
  form.addEventListener("input", (event) => {
    if (event.target !== preview && status.dataset.state !== "idle")
      resetFeedback();
  });

  form.querySelector("[data-note-fields]").disabled = false;
}
