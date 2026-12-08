(() => {
  const heading = document.getElementById("other-publications");
  const other = document.querySelector("#other-publications + ol");
  const selected = document.querySelector("#selected-publications + ol");

  if (!heading || !other || heading.querySelector(".publication-years")) return;

  if (selected) {
    other.start = selected.start + selected.children.length;
  }

  function publicationYear(item) {
    const badge = item.querySelector("code");
    const match = badge && badge.textContent.match(/(?:['’](\d{2})|\b((?:19|20)\d{2}))\s*$/);
    if (match) return match[2] || "20" + match[1];

    // The venue/date line also supports entries without a conference badge.
    const dates = item.textContent.match(/\b(?:19|20)\d{2}\b/g);
    return dates ? dates[dates.length - 1] : null;
  }

  const entries = Array.from(other.children).map((item, index) => {
    // Keep each paper's overall number when preceding years are hidden.
    item.value = other.start + index;
    return { item, year: publicationYear(item) };
  });

  // Leave the complete list readable if an entry has no recognizable year.
  if (!entries.length || entries.some(entry => !entry.year)) return;

  const years = Array.from(new Set(entries.map(entry => entry.year)))
    .sort((a, b) => Number(b) - Number(a));

  other.id = "other-publications-list";
  const controls = document.createElement("span");
  controls.className = "publication-years";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", "Filter other publications by year");
  const buttons = [];

  function separator(text) {
    const span = document.createElement("span");
    span.textContent = text;
    span.setAttribute("aria-hidden", "true");
    controls.appendChild(span);
  }

  function selectYear(year) {
    other.hidden = year === null;
    entries.forEach(entry => {
      entry.item.hidden = year !== "all" && entry.year !== year;
    });
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.year === year));
    });
  }

  separator("(");
  years.concat("all").forEach((year, index) => {
    if (index) separator("/");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "publication-years__button";
    button.dataset.year = year;
    button.textContent = year === "all" ? "all" : year.slice(-2);
    button.setAttribute("aria-label", year === "all"
      ? "Show all other publications"
      : "Show other publications from " + year);
    button.setAttribute("aria-controls", other.id);
    button.addEventListener("click", () => selectYear(year));
    buttons.push(button);
    controls.appendChild(button);
  });
  separator(")");

  heading.appendChild(controls);
  selectYear(null);
})();
