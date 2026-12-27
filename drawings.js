const dialog = document.getElementById("sheet-dialog");
const image = document.getElementById("enlarged-sheet");
const viewport = document.getElementById("sheet-viewport");
const title = document.getElementById("sheet-title");
const source = document.getElementById("sheet-source");
const status = document.getElementById("sheet-status");
const zoomOut = document.getElementById("sheet-zoom-out");
const zoomIn = document.getElementById("sheet-zoom-in");
const fit = document.getElementById("sheet-fit");
const zoomLevels = [1, 1.5, 2, 3, 4, 6];
let zoomIndex = 0;

function sizeDrawing() {
  const ready = !image.hidden && image.naturalWidth > 0;
  fit.disabled = !ready || zoomIndex === 0;
  zoomOut.disabled = fit.disabled;
  zoomIn.disabled = !ready || zoomIndex === zoomLevels.length - 1;
  if (!ready) return;

  const { width, height } = viewport.getBoundingClientRect();
  const availableWidth = width - 32;
  const availableHeight = height - 32;
  const fittedWidth = Math.min(availableWidth, availableHeight * image.naturalWidth / image.naturalHeight);
  image.style.width = `${Math.max(1, Math.floor(fittedWidth * zoomLevels[zoomIndex]))}px`;
}

function changeZoom(level) {
  const centerX = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
  const centerY = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
  zoomIndex = level;
  sizeDrawing();
  viewport.scrollTo(
    viewport.scrollWidth * centerX - viewport.clientWidth / 2,
    viewport.scrollHeight * centerY - viewport.clientHeight / 2
  );
}

for (const link of document.querySelectorAll("[data-sheet]")) {
  link.addEventListener("click", event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    const caption = link.nextElementSibling;
    title.textContent = caption.querySelector("h3, h4").textContent;
    source.textContent = caption.querySelector(".sheet-meta").textContent;
    status.textContent = "Loading drawing…";
    status.hidden = false;
    image.hidden = true;
    image.alt = link.querySelector("img").alt;
    zoomIndex = 0;
    dialog.showModal();
    image.src = link.href;
    viewport.scrollTo(0, 0);
    sizeDrawing();
  });
}

image.addEventListener("load", () => {
  status.hidden = true;
  image.hidden = false;
  sizeDrawing();
});
image.addEventListener("error", () => {
  status.textContent = "The drawing could not load. Close the viewer to try the download link.";
  sizeDrawing();
});
zoomOut.addEventListener("click", () => changeZoom(zoomIndex - 1));
zoomIn.addEventListener("click", () => changeZoom(zoomIndex + 1));
fit.addEventListener("click", () => changeZoom(0));
window.addEventListener("resize", () => { if (dialog.open) sizeDrawing(); });

document.getElementById("close-sheet").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => { if (!dialog.open) image.removeAttribute("src"); });
