/* =============================================================================
   STEP 2: ARRANGE & EDIT
   Add this code to studio.js before init()
   ========================================================================== */

/* ----- Step Navigation ----------------------------------------------------- */
function goToStep(stepNum) {
  state.step = stepNum;

  if (stepNum === 1) {
    $("#journal-form").classList.remove("is-hidden");
    $("#arrange-view").classList.add("is-hidden");
  } else if (stepNum === 2) {
    $("#journal-form").classList.add("is-hidden");
    $("#arrange-view").classList.remove("is-hidden");

    // Convert blocks to rows on first entry
    if (state.journal.rows.length === 0) {
      convertBlocksToRows();
    }

    renderArrangeView();
  }
}

/* ----- Data Conversion ----------------------------------------------------- */
async function convertBlocksToRows() {
  const rows = [];

  for (const block of state.journal.blocks) {
    if (block.kind === "images" && block.files.length) {
      // Convert each image file to data URL
      const images = await Promise.all(block.files.map(async (file) => ({
        id: uid(),
        file,
        src: await fileToDataURL(file),
        ratio: "4:3", // default
        crop: { zoom: 1, offsetX: 0, offsetY: 0 }
      })));

      rows.push({ type: "image", images });
    } else if (block.kind === "note") {
      rows.push({ type: "text", text: block.text || "Type your note here..." });
    }
  }

  state.journal.rows = rows;
  state.journal.library = []; // All images start in rows
}

function fileToDataURL(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.readAsDataURL(file);
  });
}

/* ----- Render Arrange View ------------------------------------------------- */
let draggedImage = null;
let dragSource = null;
let isDragging = false;

function renderArrangeView() {
  const title = $("#j-title").value || "Untitled";
  $("#arrange-title").textContent = `Arranging: ${title}`;

  renderLibrary();
  renderPreview();
}

function renderLibrary() {
  const container = $("#arrange-library-content");
  container.innerHTML = "";

  if (state.journal.library.length === 0) {
    container.innerHTML = '<p style="padding:1rem;text-align:center;color:var(--ink-faint);font-size:0.85rem">All images in preview</p>';
    return;
  }

  state.journal.library.forEach((img) => {
    const div = document.createElement("div");
    div.className = "library-item";
    div.draggable = true;
    div.innerHTML = `<img src="${img.src}">`;

    div.ondragstart = (e) => {
      draggedImage = img;
      dragSource = "library";
      isDragging = true;
      div.classList.add("dragging");
      document.querySelectorAll(".image-row").forEach(r => r.classList.add("dragging-over"));
    };

    div.ondragend = () => {
      div.classList.remove("dragging");
      isDragging = false;
      document.querySelectorAll(".image-row").forEach(r => r.classList.remove("dragging-over"));
    };

    container.appendChild(div);
  });
}

function renderPreview() {
  const container = $("#arrange-preview-blocks");
  container.innerHTML = "";

  state.journal.rows.forEach((row, rowIdx) => {
    container.appendChild(createDropZone(rowIdx));

    const addTextBtn = document.createElement("button");
    addTextBtn.className = "add-text-btn";
    addTextBtn.textContent = "+ Add Text";
    addTextBtn.onclick = () => {
      state.journal.rows.splice(rowIdx, 0, { type: "text", text: "Type your note here..." });
      renderArrangeView();
    };
    container.appendChild(addTextBtn);

    if (row.type === "text") {
      container.appendChild(createTextBlock(row, rowIdx));
    } else {
      container.appendChild(createImageRow(row, rowIdx));
    }
  });

  container.appendChild(createDropZone(state.journal.rows.length));

  const finalAddBtn = document.createElement("button");
  finalAddBtn.className = "add-text-btn";
  finalAddBtn.textContent = "+ Add Text";
  finalAddBtn.onclick = () => {
    state.journal.rows.push({ type: "text", text: "Type your note here..." });
    renderArrangeView();
  };
  container.appendChild(finalAddBtn);
}

function createTextBlock(row, rowIdx) {
  const textBlock = document.createElement("div");
  textBlock.className = "text-block";

  const textDiv = document.createElement("div");
  textDiv.className = "editable-text";
  textDiv.contentEditable = true;
  textDiv.textContent = row.text;
  textDiv.onblur = () => state.journal.rows[rowIdx].text = textDiv.textContent;

  const delBtn = document.createElement("div");
  delBtn.className = "text-delete-btn";
  delBtn.textContent = "×";
  delBtn.onclick = () => {
    state.journal.rows.splice(rowIdx, 1);
    renderArrangeView();
  };

  textBlock.appendChild(textDiv);
  textBlock.appendChild(delBtn);
  return textBlock;
}

function createImageRow(row, rowIdx) {
  const rowDiv = document.createElement("div");
  rowDiv.className = "image-row";

  // Drop zone before first image
  rowDiv.appendChild(createRowDropZone(rowIdx, 0, row.images.length));

  row.images.forEach((img, imgIdx) => {
    rowDiv.appendChild(createImageCell(img, rowIdx, imgIdx));
    rowDiv.appendChild(createRowDropZone(rowIdx, imgIdx + 1, row.images.length));
  });

  return rowDiv;
}

function createImageCell(img, rowIdx, imgIdx) {
  const cell = document.createElement("div");
  cell.className = "img-cell";
  cell.dataset.ratio = img.ratio;
  cell.draggable = true;

  const imgEl = document.createElement("img");
  imgEl.src = img.src;
  imgEl.draggable = false;
  updateImageTransform(imgEl, img.crop);
  cell.appendChild(imgEl);

  // Controls
  const controls = document.createElement("div");
  controls.className = "img-controls";
  controls.innerHTML = `
    <div class="aspect-group">
      <div class="aspect-btn ${img.ratio === "1:1" ? "active" : ""}" data-ratio="1:1">□</div>
      <div class="aspect-btn ${img.ratio === "4:3" ? "active" : ""}" data-ratio="4:3">▭</div>
      <div class="aspect-btn ${img.ratio === "3:4" ? "active" : ""}" data-ratio="3:4">▯</div>
    </div>
    <div style="display:flex;gap:0.35rem">
      <div class="crop-btn">✂️</div>
      <div class="img-delete-btn">×</div>
    </div>
  `;

  controls.querySelectorAll(".aspect-btn").forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      state.journal.rows[rowIdx].images[imgIdx].ratio = btn.dataset.ratio;
      renderArrangeView();
    };
  });

  controls.querySelector(".crop-btn").onclick = (e) => {
    e.stopPropagation();
    cell.classList.add("cropping");
    cell.draggable = false;
  };

  controls.querySelector(".img-delete-btn").onclick = (e) => {
    e.stopPropagation();
    const removed = state.journal.rows[rowIdx].images.splice(imgIdx, 1)[0];
    state.journal.library.push(removed);
    if (state.journal.rows[rowIdx].images.length === 0) {
      state.journal.rows.splice(rowIdx, 1);
    }
    renderArrangeView();
  };

  cell.appendChild(controls);

  // Crop controls
  const cropControls = document.createElement("div");
  cropControls.className = "crop-controls";
  cropControls.innerHTML = `
    <label>Zoom</label>
    <input type="range" min="100" max="200" value="${img.crop.zoom * 100}">
    <button class="done-crop-btn">Done</button>
  `;

  cropControls.querySelector("input").oninput = (e) => {
    state.journal.rows[rowIdx].images[imgIdx].crop.zoom = e.target.value / 100;
    updateImageTransform(imgEl, state.journal.rows[rowIdx].images[imgIdx].crop);
  };

  cropControls.querySelector(".done-crop-btn").onclick = () => {
    cell.classList.remove("cropping");
    cell.draggable = true;
  };

  cell.appendChild(cropControls);

  // Pan functionality
  let panning = false, startX, startY;

  imgEl.onmousedown = (e) => {
    if (!cell.classList.contains("cropping")) return;
    e.preventDefault();
    panning = true;
    startX = e.clientX - img.crop.offsetX;
    startY = e.clientY - img.crop.offsetY;
  };

  document.addEventListener("mousemove", (e) => {
    if (!panning) return;
    state.journal.rows[rowIdx].images[imgIdx].crop.offsetX = e.clientX - startX;
    state.journal.rows[rowIdx].images[imgIdx].crop.offsetY = e.clientY - startY;
    updateImageTransform(imgEl, state.journal.rows[rowIdx].images[imgIdx].crop);
  });

  document.addEventListener("mouseup", () => panning = false);

  // Drag
  cell.ondragstart = (e) => {
    if (cell.classList.contains("cropping")) {
      e.preventDefault();
      return;
    }
    draggedImage = img;
    dragSource = { rowIdx, imgIdx };
    isDragging = true;
    cell.classList.add("dragging");
    document.querySelectorAll(".image-row").forEach(r => r.classList.add("dragging-over"));
  };

  cell.ondragend = () => {
    cell.classList.remove("dragging");
    isDragging = false;
    document.querySelectorAll(".image-row").forEach(r => r.classList.remove("dragging-over"));
  };

  return cell;
}

function updateImageTransform(imgEl, crop) {
  imgEl.style.transform = `scale(${crop.zoom}) translate(${crop.offsetX}px, ${crop.offsetY}px)`;
}

function createRowDropZone(rowIdx, position, currentCount) {
  const zone = document.createElement("div");
  zone.className = "row-drop";
  zone.textContent = "+";

  zone.ondragover = (e) => {
    e.preventDefault();

    const isFromLibrary = dragSource === "library";
    const isReorder = dragSource && dragSource !== "library";
    const rowNotFull = currentCount < 3;

    if ((isFromLibrary && rowNotFull) || isReorder) {
      zone.classList.add("active");
    }
  };

  zone.ondragleave = () => zone.classList.remove("active");

  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("active");

    const isFromLibrary = dragSource === "library";
    const isReorder = dragSource && dragSource !== "library";
    const rowNotFull = currentCount < 3;

    if (!(isFromLibrary && rowNotFull) && !isReorder) return;

    if (dragSource === "library") {
      state.journal.library.splice(state.journal.library.indexOf(draggedImage), 1);
      state.journal.rows[rowIdx].images.splice(position, 0, draggedImage);
    } else if (dragSource) {
      const { rowIdx: srcRow, imgIdx: srcImg } = dragSource;
      const img = state.journal.rows[srcRow].images.splice(srcImg, 1)[0];

      if (state.journal.rows[srcRow].images.length === 0) {
        state.journal.rows.splice(srcRow, 1);
        if (rowIdx > srcRow) rowIdx--;
      }

      let insertPos = position;
      if (srcRow === rowIdx && srcImg < position) {
        insertPos--;
      }

      state.journal.rows[rowIdx].images.splice(insertPos, 0, img);
    }

    renderArrangeView();
  };

  return zone;
}

function createDropZone(rowIdx) {
  const zone = document.createElement("div");
  zone.className = "drop-zone";

  zone.ondragover = (e) => {
    e.preventDefault();
    zone.classList.add("active");
    zone.textContent = "Drop here";
  };

  zone.ondragleave = () => {
    zone.classList.remove("active");
    zone.textContent = "";
  };

  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("active");
    zone.textContent = "";

    if (dragSource === "library") {
      state.journal.library.splice(state.journal.library.indexOf(draggedImage), 1);
      state.journal.rows.splice(rowIdx, 0, { type: "image", images: [draggedImage] });
    } else if (dragSource) {
      const { rowIdx: srcRow, imgIdx: srcImg } = dragSource;
      const img = state.journal.rows[srcRow].images.splice(srcImg, 1)[0];
      if (state.journal.rows[srcRow].images.length === 0) {
        state.journal.rows.splice(srcRow, 1);
        if (rowIdx > srcRow) rowIdx--;
      }
      state.journal.rows.splice(rowIdx, 0, { type: "image", images: [img] });
    }

    renderArrangeView();
  };

  return zone;
}

/* ----- Wire Step Navigation Buttons ---------------------------------------- */
// Add to init() function:
$("#continue-to-arrange").onclick = () => goToStep(2);
$("#back-to-upload").onclick = () => goToStep(1);
$("#publish-from-arrange").onclick = publish; // Use existing publish function

// Enable continue button when there are images
function refreshContinueButton() {
  const hasImages = state.journal.blocks.some(b => b.kind === "images" && b.files.length);
  $("#continue-to-arrange").disabled = !hasImages;
}

// Call refreshContinueButton() in renderCanvas() after refreshPublishEnabled()
