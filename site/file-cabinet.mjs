// Static adaptation of the unused FileCabinet component in home/web.
const escape = (value = "") => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export function fileCabinet(items) {
  const files = items.map((item, i) => {
    const radio = item.slug === "giant-radio-galaxies";
    const compiler = item.slug === "plancompiler";
    return {
      item, id: `R.${String(i + 1).padStart(2, "0")}`,
      label: radio ? "radio galaxies" : compiler ? "PlanCompiler" : "reinstatement",
      title: radio ? "giant radio" : compiler ? "PlanCompiler" : "routines and",
      subtitle: radio ? "galaxies" : compiler ? "LLM workflows" : "reinstatement",
      status: radio ? "writeup soon" : compiler ? "paper & code" : "synthesis",
      badge: radio ? '<img src="/assets/research/galaxy-n02-field.jpg" alt="">' : `<div class="fc-stamp"><b>${compiler ? "DAG" : "PPR"}</b><small>${compiler ? "compiler" : "memory"}</small></div>`,
      figure: radio ? '<img src="/assets/research/galaxy-n12-field.jpg" alt="">' : '<div class="fc-steps fc-figbox" style="border:0;width:100%;height:100%"><b style="--i:0;--n:3">01</b><i></i><b style="--i:1;--n:3">02</b><i></i><b style="--i:2;--n:3">03</b></div>',
      notes: radio ? "LoTSS · 144 MHz" : compiler ? "validate · compile" : "routines · memory"
    };
  });
  if (!files.length) return '<p class="writing-empty">research notes coming soon.</p>';
  return `<div class="research-cabinet" data-file-cabinet>
    <div class="fc-cabinet">
      <div class="fc-box" aria-hidden="true"></div>
      ${[["radio astronomy", "AI systems"], ["neuroscience"]].map((labels, i) => `<div class="fc-folder" style="--y:${4 + i * 4}" aria-hidden="true">${labels.map((label, j) => `<span class="fc-folderTab" style="--x:${8 + ((j * 52 + i * 26) % 70)}%">${label}</span>`).join("")}</div>`).join("")}
      ${files.map((file, i) => `<div class="fc-file${i === 0 ? " fc-isActive" : ""}" data-file="${i}" style="--tab:${8 + ((i * 22) % 72)}%" aria-hidden="true">
        <span class="fc-fileTab">${file.id}</span>
        <div class="fc-doc">
          <div class="fc-head"><div class="fc-titles"><b class="fc-bar fc-solid">${escape(file.title)}</b><b class="fc-bar fc-outline">${escape(file.subtitle)}</b></div><div class="fc-badge">${file.badge}</div></div>
          <div class="fc-body"><div><small>figure</small><div class="fc-figbox">${file.figure}</div></div><div><small>status</small><div class="fc-status">${file.status}</div><small>notes</small><div class="fc-status">${escape(file.notes)}</div></div></div>
        </div>
      </div>`).join("")}
      ${files.map((file, i) => `<div class="fc-folder fc-front" style="--y:${60 + i * (files.length > 1 ? Math.min(4, 12 / (files.length - 1)) : 0)};--x:${[56, 20, 58, 24][i % 4]}%">
        <button type="button" class="fc-folderTab${i === 0 ? " fc-isActive" : ""}" data-file-select="${i}" aria-pressed="${i === 0}" aria-controls="research-file-${i}">${escape(file.label)}</button>
      </div>`).join("")}
      <div class="fc-lip" aria-hidden="true"></div><div class="fc-drawer" aria-hidden="true"><div class="fc-handle"><i></i><i></i><i></i></div><span class="fc-caption">research · <b data-file-number>01</b> / ${String(files.length).padStart(2, "0")}</span></div>
    </div>
    <div class="research-panel"><div class="research-dossiers" aria-live="polite">
      ${files.map((file, i) => `<article class="research-dossier" id="research-file-${i}" data-file-panel="${i}"${i === 0 ? "" : " hidden"}>
        <p class="research-file-code">${file.id} · ${escape(file.status)}</p><h3>${escape(file.item.data.title)}</h3><p>${escape(file.item.data.summary)}</p>
        <a href="${escape(file.item.data.external_url || file.item.url)}"${file.item.data.external_url ? ' target="_blank" rel="noopener noreferrer"' : ""}>${file.status === "writeup soon" ? "view note" : "read the writeup"} <span aria-hidden="true">↗</span></a>
      </article>`).join("")}
    </div>
    <div class="research-file-index" role="group" aria-label="choose a research paper">
      ${files.map((file, i) => `<button type="button" data-file-select="${i}" aria-pressed="${i === 0}" aria-controls="research-file-${i}"><span>${file.id}</span><b>${escape(file.item.data.index_title || file.item.data.title)}</b><i aria-hidden="true">${i === 0 ? "—" : "+"}</i></button>`).join("")}
    </div></div>
  </div>`;
}
