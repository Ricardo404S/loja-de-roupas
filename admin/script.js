/* =============================================
   LANCE STORE — ADMIN PANEL JS
   ============================================= */

// ===== STORAGE KEY =====
const ADMIN_KEY = 'lance_admin_products';

// ===== LOAD PRODUCTS =====
// Merge hardcoded PRODUCTS with any admin-saved ones
function getAdminProducts() {
  const saved = localStorage.getItem(ADMIN_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  // First time: seed from global PRODUCTS + add stock field
  const seeded = PRODUCTS.map(p => ({ ...p, stock: p.stock !== undefined ? p.stock : 10 }));
  localStorage.setItem(ADMIN_KEY, JSON.stringify(seeded));
  return seeded;
}

function saveAdminProducts(list) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(list));
  updateStats(list);
}

// ===== STATS =====
function updateStats(list) {
  document.getElementById('statTotal').textContent = list.length;
  document.getElementById('statOut').textContent = list.filter(p => p.stock === 0).length;
  document.getElementById('statNew').textContent = list.filter(p => p.isNew).length;
}

// ===== NAVIGATION =====
document.querySelectorAll('.admin-menu__item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-menu__item').forEach(b => b.classList.remove('is-active'));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('is-active'));
    btn.classList.add('is-active');
    const id = 'section' + btn.dataset.section.charAt(0).toUpperCase() + btn.dataset.section.slice(1);
    document.getElementById(id)?.classList.add('is-active');

    if (btn.dataset.section === 'products') renderTable();
    if (btn.dataset.section === 'stock') renderStockTable('low');
    if (btn.dataset.section === 'add') {
      resetForm();
      document.getElementById('formTitle').textContent = 'Adicionar novo produto';
    }
    if (btn.dataset.section === 'categories') renderCatGrid();
    if (btn.dataset.section === 'events') renderEventsGrid();
  });
});

// ===== RENDER PRODUCTS TABLE =====
function renderTable(filter = '') {
  let list = getAdminProducts();
  const search = document.getElementById('prodSearch')?.value.toLowerCase() || '';
  const cat = document.getElementById('prodFilter')?.value || '';

  if (search) list = list.filter(p => p.name.toLowerCase().includes(search) || p.brand.toLowerCase().includes(search));
  if (cat) list = list.filter(p => p.cat === cat || p.subcat === cat);

  const tbody = document.getElementById('prodTableBody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--ink-soft)">Nenhum produto encontrado.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(p => {
    const stockBadge = p.stock === 0
      ? '<span class="badge-status badge-status--out">Sem estoque</span>'
      : p.stock <= 5
        ? `<span class="badge-status badge-status--low">Baixo (${p.stock})</span>`
        : `<span class="badge-status badge-status--active">Em estoque</span>`;
    const newBadge = p.isNew ? ' <span class="badge-status badge-status--new">Novo</span>' : '';

    return `
      <tr>
        <td>
          <div class="prod-name-cell">
            <span class="prod-thumb" style="background:${p.color || '#f0f0f0'}">${p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : ''}</span>
            <div>
              <div class="name">${p.name}</div>
              <div class="sub">${p.subcat || p.cat}</div>
            </div>
          </div>
        </td>
        <td>${p.brand}</td>
        <td style="text-transform:capitalize">${p.cat}</td>
        <td>R$ ${Number(p.price).toFixed(2).replace('.', ',')}</td>
        <td>
          <input type="number" class="stock-input" value="${p.stock}" min="0"
            onchange="updateStock(${p.id}, this.value)">
        </td>
        <td>${stockBadge}${newBadge}</td>
        <td>
          <div class="table-actions">
            <button class="tbl-btn tbl-btn--edit" onclick="editProduct(${p.id})">Editar</button>
            <button class="tbl-btn tbl-btn--del" onclick="confirmDelete(${p.id}, '${p.name.replace(/'/g, "\\'")}')">Excluir</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// ===== UPDATE STOCK INLINE =====
function updateStock(id, value) {
  const list = getAdminProducts();
  const prod = list.find(p => p.id === id);
  if (!prod) return;
  prod.stock = Math.max(0, parseInt(value) || 0);
  saveAdminProducts(list);
  showToast(`✅ Estoque de "${prod.name.slice(0, 25)}..." atualizado para ${prod.stock}`, 'success');
  renderTable();
}

// ===== SEARCH & FILTER =====
document.getElementById('prodSearch')?.addEventListener('input', () => renderTable());
document.getElementById('prodFilter')?.addEventListener('change', () => renderTable());

// ===== ADD / EDIT PRODUCT =====
document.getElementById('productForm')?.addEventListener('submit', function (e) {
  e.preventDefault();
  const list = getAdminProducts();
  const editId = document.getElementById('editId').value;
  const isEdit = !!editId;

  const name = document.getElementById('fName').value.trim();
  const brand = document.getElementById('fBrand').value.trim();
  const cat = document.getElementById('fCat').value;
  const subcat = document.getElementById('fSubcat').value.trim();
  const stock = parseInt(document.getElementById('fStock').value) || 0;
  const price = parseFloat(document.getElementById('fPrice').value) || 0;
  const oldPriceVal = parseFloat(document.getElementById('fOldPrice').value) || null;
  const discount = parseInt(document.getElementById('fDiscount').value) || 0;
  const sizes = document.getElementById('fSizes').value.split(',').map(s => s.trim()).filter(Boolean);
  const rating = parseFloat(document.getElementById('fRating').value) || 4.5;
  const img = document.getElementById('fImg').value.trim() || null;
  const color = document.getElementById('fColor').value.trim() || 'linear-gradient(140deg,#E991AC,#F6BFD0)';
  const isNew = document.getElementById('fIsNew').checked;

  if (!name || !brand || !cat || !sizes.length || !price) {
    showToast('Preencha todos os campos obrigatórios.', 'error');
    return;
  }

  if (isEdit) {
    const idx = list.findIndex(p => p.id === parseInt(editId));
    if (idx !== -1) {
      list[idx] = { ...list[idx], name, brand, cat, subcat, stock, price, oldPrice: oldPriceVal, discount, sizes, rating, img, color, isNew };
      saveAdminProducts(list);
      showToast(`✅ Produto "${name}" atualizado!`, 'success');
    }
  } else {
    const newId = Math.max(...list.map(p => p.id), 0) + 1;
    const newProduct = {
      id: newId, name, brand, cat, subcat, stock, price,
      oldPrice: oldPriceVal, discount, sizes, rating,
      reviews: 0, img, color, isNew
    };
    list.push(newProduct);
    saveAdminProducts(list);
    showToast(`✅ Produto "${name}" cadastrado com sucesso!`, 'success');
  }

  resetForm();
  // Navigate to products list
  document.querySelector('[data-section="products"]').click();
});

// ===== EDIT =====
function editProduct(id) {
  const list = getAdminProducts();
  const p = list.find(prod => prod.id === id);
  if (!p) return;

  // Switch to add section
  document.querySelector('[data-section="add"]').click();
  document.getElementById('formTitle').textContent = 'Editar produto';
  document.getElementById('cancelEdit').style.display = 'inline-flex';
  document.getElementById('submitBtn').textContent = 'Salvar alterações';

  document.getElementById('editId').value = p.id;
  document.getElementById('fName').value = p.name;
  document.getElementById('fBrand').value = p.brand;
  document.getElementById('fCat').value = p.cat;
  document.getElementById('fSubcat').value = p.subcat || '';
  document.getElementById('fStock').value = p.stock ?? 10;
  document.getElementById('fPrice').value = p.price;
  document.getElementById('fOldPrice').value = p.oldPrice || '';
  document.getElementById('fDiscount').value = p.discount || 0;
  document.getElementById('fSizes').value = (p.sizes || []).join(',');
  document.getElementById('fRating').value = p.rating || 4.5;
  // restore image preview if exists
  if (p.img) {
    setImagePreview(p.img);
  } else {
    removeImage({ stopPropagation: () => {} });
  }
  document.getElementById('fImg').value = p.img || '';
  document.getElementById('fColor').value = p.color || '';
  document.getElementById('fIsNew').checked = !!p.isNew;
  updateColorPreview(p.color || '');
}

function cancelEdit() {
  resetForm();
  document.getElementById('formTitle').textContent = 'Adicionar novo produto';
}

function resetForm() {
  document.getElementById('productForm').reset();
  document.getElementById('editId').value = '';
  document.getElementById('cancelEdit').style.display = 'none';
  document.getElementById('submitBtn').textContent = 'Cadastrar produto';
  document.getElementById('colorPreview').style.background = '';
  // reset image picker
  const preview = document.getElementById('imgPreview');
  const placeholder = document.getElementById('imgPlaceholder');
  const removeBtn = document.getElementById('imgRemoveBtn');
  const picker = document.getElementById('imgPicker');
  if (preview) { preview.src = ''; preview.style.display = 'none'; }
  if (placeholder) placeholder.style.display = 'flex';
  if (removeBtn) removeBtn.style.display = 'none';
  if (picker) picker.classList.remove('has-image');
  document.getElementById('fImg').value = '';
  document.getElementById('fImgFile').value = '';
}

// ===== IMAGE PICKER & EDITOR =====
let imgEditorState = { src: null, x: 0, y: 0, scale: 1, dragging: false, startX: 0, startY: 0 };

document.getElementById('fImgFile')?.addEventListener('change', function () {
  const file = this.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Imagem muito grande. Máximo 5MB.', 'error');
    return;
  }
  const reader = new FileReader();
  reader.onload = function (e) {
    openImgEditor(e.target.result);
  };
  reader.readAsDataURL(file);
});

function openImgEditor(src) {
  imgEditorState = { src, x: 0, y: 0, scale: 1, dragging: false, startX: 0, startY: 0 };
  document.getElementById('editorImg').src = src;
  document.getElementById('editorScale').value = 100;
  document.getElementById('editorScaleVal').textContent = '100%';
  document.getElementById('imgEditorModal').style.display = 'flex';
  setTimeout(() => applyEditorTransform(), 50);
}

function closeImgEditor() {
  document.getElementById('imgEditorModal').style.display = 'none';
}

function applyEditorTransform() {
  const img = document.getElementById('editorImg');
  if (!img) return;
  // Base: centered (-50%,-50%) + user drag offset + scale
  img.style.transform = `translate(calc(-50% + ${imgEditorState.x}px), calc(-50% + ${imgEditorState.y}px)) scale(${imgEditorState.scale})`;
}

function confirmImgEditor() {
  // Render the cropped result onto a canvas matching the card ratio (3:4 = 200x267px)
  const src = imgEditorState.src;
  const CARD_W = 400, CARD_H = 534; // 3:4
  const canvas = document.createElement('canvas');
  canvas.width = CARD_W; canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  const img = new Image();
  img.onload = function () {
    // Viewport size in pixels (matches CSS)
    const VW = 220, VH = 293;
    // Scale factor from viewport px to canvas px
    const scaleX = CARD_W / VW, scaleY = CARD_H / VH;
    // Base scale so image covers viewport (same as CSS min-width/min-height:100%)
    const baseScale = Math.max(VW / img.naturalWidth, VH / img.naturalHeight);
    const totalScale = baseScale * imgEditorState.scale;
    ctx.save();
    ctx.translate(
      CARD_W / 2 + imgEditorState.x * scaleX,
      CARD_H / 2 + imgEditorState.y * scaleY
    );
    ctx.scale(totalScale, totalScale);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    document.getElementById('fImg').value = dataUrl;
    document.getElementById('fImgPosition').value = 'center center';
    setImagePreview(dataUrl);
    closeImgEditor();
  };
  img.src = src;
}

// Editor drag — attach to viewport so whole area is draggable
document.addEventListener('DOMContentLoaded', () => {
  const viewport = document.getElementById('editorViewport');
  if (!viewport) return;

  viewport.addEventListener('mousedown', e => {
    e.preventDefault();
    imgEditorState.dragging = true;
    imgEditorState.startX = e.clientX - imgEditorState.x;
    imgEditorState.startY = e.clientY - imgEditorState.y;
  });
  document.addEventListener('mousemove', e => {
    if (!imgEditorState.dragging) return;
    imgEditorState.x = e.clientX - imgEditorState.startX;
    imgEditorState.y = e.clientY - imgEditorState.startY;
    applyEditorTransform();
  });
  document.addEventListener('mouseup', () => { imgEditorState.dragging = false; });

  // Touch
  viewport.addEventListener('touchstart', e => {
    const t = e.touches[0];
    imgEditorState.dragging = true;
    imgEditorState.startX = t.clientX - imgEditorState.x;
    imgEditorState.startY = t.clientY - imgEditorState.y;
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!imgEditorState.dragging) return;
    const t = e.touches[0];
    imgEditorState.x = t.clientX - imgEditorState.startX;
    imgEditorState.y = t.clientY - imgEditorState.startY;
    applyEditorTransform();
  }, { passive: true });
  document.addEventListener('touchend', () => { imgEditorState.dragging = false; });

  const scaleSlider = document.getElementById('editorScale');
  if (scaleSlider) {
    scaleSlider.addEventListener('input', function () {
      imgEditorState.scale = this.value / 100;
      document.getElementById('editorScaleVal').textContent = this.value + '%';
      applyEditorTransform();
    });
  }

  const resetBtn = document.getElementById('editorReset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      imgEditorState.x = 0; imgEditorState.y = 0; imgEditorState.scale = 1;
      document.getElementById('editorScale').value = 100;
      document.getElementById('editorScaleVal').textContent = '100%';
      applyEditorTransform();
    });
  }
});

// editorScale and reset are wired in the DOMContentLoaded block below

function removeImage(event) {
  if (event) event.stopPropagation();
  document.getElementById('fImg').value = '';
  document.getElementById('fImgFile').value = '';
  const preview = document.getElementById('imgPreview');
  const placeholder = document.getElementById('imgPlaceholder');
  const removeBtn = document.getElementById('imgRemoveBtn');
  const picker = document.getElementById('imgPicker');
  if (preview) { preview.style.display = 'none'; preview.src = ''; }
  if (placeholder) placeholder.style.display = 'flex';
  if (removeBtn) removeBtn.style.display = 'none';
  if (picker) picker.classList.remove('has-image');
}

function setImagePreview(src) {
  if (!src) return;
  const preview = document.getElementById('imgPreview');
  const placeholder = document.getElementById('imgPlaceholder');
  const removeBtn = document.getElementById('imgRemoveBtn');
  const picker = document.getElementById('imgPicker');
  if (preview) {
    preview.src = src;
    preview.style.display = 'block';
  }
  if (placeholder) placeholder.style.display = 'none';
  if (removeBtn) removeBtn.style.display = 'flex';
  if (picker) picker.classList.add('has-image');
}

// ===== COLOR PREVIEW =====
document.getElementById('fColor')?.addEventListener('input', e => updateColorPreview(e.target.value));

function updateColorPreview(val) {
  const el = document.getElementById('colorPreview');
  if (el) el.style.background = val;
}

document.querySelectorAll('.swatch').forEach(s => {
  s.addEventListener('click', () => {
    const col = s.dataset.color;
    document.getElementById('fColor').value = col;
    updateColorPreview(col);
  });
});

// ===== DELETE =====
let pendingDeleteId = null;

function confirmDelete(id, name) {
  pendingDeleteId = id;
  document.getElementById('modalTitle').textContent = 'Excluir produto';
  document.getElementById('modalMsg').textContent = `Tem certeza que deseja excluir "${name}"? Esta ação não pode ser desfeita.`;
  document.getElementById('modalConfirm').onclick = doDelete;
  document.getElementById('modalOverlay').style.display = 'flex';
}

function doDelete() {
  if (!pendingDeleteId) return;
  let list = getAdminProducts();
  const prod = list.find(p => p.id === pendingDeleteId);
  list = list.filter(p => p.id !== pendingDeleteId);
  saveAdminProducts(list);
  closeModal();
  renderTable();
  showToast(`🗑️ "${prod?.name}" excluído.`);
  pendingDeleteId = null;
}

function closeModal() {
  document.getElementById('modalOverlay').style.display = 'none';
}

// ===== STOCK TABLE =====
let currentStockFilter = 'low';

document.querySelectorAll('.stock-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.stock-tab').forEach(t => t.classList.remove('is-active'));
    tab.classList.add('is-active');
    currentStockFilter = tab.dataset.stock;
    renderStockTable(currentStockFilter);
  });
});

function renderStockTable(filter) {
  let list = getAdminProducts();

  if (filter === 'out') list = list.filter(p => p.stock === 0);
  else if (filter === 'low') list = list.filter(p => p.stock > 0 && p.stock <= 5);
  else list = list.filter(p => p.stock > 5);

  const tbody = document.getElementById('stockTableBody');
  const empty = document.getElementById('stockEmpty');

  if (!list.length) {
    tbody.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  tbody.innerHTML = list.map(p => `
    <tr>
      <td>
        <div class="prod-name-cell">
          <span class="prod-thumb" style="background:${p.color || '#f0f0f0'}">${p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : ''}</span>
          <div>
            <div class="name">${p.name}</div>
            <div class="sub">${p.cat}</div>
          </div>
        </div>
      </td>
      <td>${p.brand}</td>
      <td>R$ ${Number(p.price).toFixed(2).replace('.', ',')}</td>
      <td>
        <input type="number" class="stock-input" value="${p.stock}" min="0"
          onchange="updateStockAndRefresh(${p.id}, this.value)">
      </td>
      <td>
        <div class="table-actions">
          ${p.stock === 0
      ? `<button class="tbl-btn tbl-btn--restock" onclick="replenishStock(${p.id})">Repor estoque (+10)</button>`
      : ''}
          <button class="tbl-btn tbl-btn--del" onclick="confirmDelete(${p.id}, '${p.name.replace(/'/g, "\\'")}')">Excluir</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateStockAndRefresh(id, value) {
  updateStock(id, value);
  renderStockTable(currentStockFilter);
}

function replenishStock(id) {
  const list = getAdminProducts();
  const prod = list.find(p => p.id === id);
  if (!prod) return;
  prod.stock = 10;
  saveAdminProducts(list);
  showToast(`✅ Estoque de "${prod.name.slice(0, 25)}..." reposto para 10 unidades!`, 'success');
  renderStockTable(currentStockFilter);
}

// ===== TOAST (local override for admin) =====
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `toast ${type ? 'toast--' + type : ''} show`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  const list = getAdminProducts();
  updateStats(list);
  renderTable();
  initYear();
});
/* =============================================
   CATEGORIAS — ADMIN
   ============================================= */
const CAT_KEY = 'lance_admin_categories';

const DEFAULT_CATS = [
  { id: 1, name: 'Feminino',  slug: 'feminino',  desc: 'Moda feminina completa',    color: 'linear-gradient(140deg,#E991AC,#F6BFD0)', img: null },
  { id: 2, name: 'Masculino', slug: 'masculino', desc: 'Moda masculina e streetwear', color: 'linear-gradient(140deg,#2B2630,#574d5c)', img: null },
  { id: 3, name: 'Kids',      slug: 'kids',      desc: 'Moda infantil',              color: 'linear-gradient(140deg,#FCE4EA,#F6BFD0)', img: null },
  { id: 4, name: 'Calçados',  slug: 'calçados',  desc: 'Tênis, sandálias e mais',    color: 'linear-gradient(140deg,#C7A06B,#E9D2A8)', img: null },
  { id: 5, name: 'Esportes',  slug: 'esportes',  desc: 'Roupas e acessórios fitness', color: 'linear-gradient(140deg,#1a2a4a,#2d3f6b)', img: null },
  { id: 6, name: 'Beleza',    slug: 'beleza',    desc: 'Cosméticos e cuidados',      color: 'linear-gradient(140deg,#E9D2A8,#C7A06B)', img: null },
  { id: 7, name: 'Outlet',    slug: 'sale',      desc: 'Promoções e liquidações',    color: 'linear-gradient(140deg,#e53e3e,#feb2b2)', img: null },
];

function getCategories() {
  const saved = localStorage.getItem(CAT_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(CAT_KEY, JSON.stringify(DEFAULT_CATS));
  return DEFAULT_CATS;
}
function saveCategories(list) { localStorage.setItem(CAT_KEY, JSON.stringify(list)); }

function renderCatGrid() {
  const list = getCategories();
  const grid = document.getElementById('catGrid');
  if (!list.length) {
    grid.innerHTML = `<div class="admin-empty"><svg viewBox="0 0 24 24" style="width:48px;height:48px"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg><h3>Nenhuma categoria</h3><p>Clique em "+ Nova categoria" para começar.</p></div>`;
    return;
  }
  grid.innerHTML = list.map(c => `
    <div class="cat-card">
      <div class="cat-card__cover" style="background:${c.color || '#f0f0f0'}">
        ${c.img ? `<img src="${c.img}" alt="${c.name}">` : '<div class="cat-card__cover-placeholder">📁</div>'}
      </div>
      <div class="cat-card__body">
        <div class="cat-card__name">${c.name}</div>
        <div class="cat-card__desc">${c.desc || ''}</div>
        <span class="cat-card__slug">/${c.slug}</span>
        <div class="cat-card__actions">
          <button class="tbl-btn tbl-btn--edit" onclick="editCat(${c.id})">Editar</button>
          <button class="tbl-btn tbl-btn--del" onclick="confirmDeleteCat(${c.id}, '${c.name.replace(/'/g,"\\'")}')">Excluir</button>
        </div>
      </div>
    </div>
  `).join('');
}

function openCatModal(id) {
  document.getElementById('catForm').reset();
  document.getElementById('catEditId').value = '';
  document.getElementById('catImg').value = '';
  document.getElementById('catImgPreview').style.display = 'none';
  document.getElementById('catImgPlaceholder').style.display = 'flex';
  document.getElementById('catImgRemove').style.display = 'none';
  document.getElementById('catColorPreview').style.background = '';
  document.getElementById('catModalTitle').textContent = 'Nova categoria';
  document.getElementById('catModalOverlay').style.display = 'flex';
}

function editCat(id) {
  const list = getCategories();
  const c = list.find(x => x.id === id);
  if (!c) return;
  document.getElementById('catModalTitle').textContent = 'Editar categoria';
  document.getElementById('catEditId').value = c.id;
  document.getElementById('catName').value = c.name;
  document.getElementById('catSlug').value = c.slug;
  document.getElementById('catDesc').value = c.desc || '';
  document.getElementById('catColor').value = c.color || '';
  document.getElementById('catColorPreview').style.background = c.color || '';
  document.getElementById('catImg').value = c.img || '';
  if (c.img) {
    document.getElementById('catImgPreview').src = c.img;
    document.getElementById('catImgPreview').style.display = 'block';
    document.getElementById('catImgPlaceholder').style.display = 'none';
    document.getElementById('catImgRemove').style.display = 'flex';
  } else {
    document.getElementById('catImgPreview').style.display = 'none';
    document.getElementById('catImgPlaceholder').style.display = 'flex';
    document.getElementById('catImgRemove').style.display = 'none';
  }
  document.getElementById('catModalOverlay').style.display = 'flex';
}

function closeCatModal() { document.getElementById('catModalOverlay').style.display = 'none'; }

document.getElementById('catForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const list = getCategories();
  const editId = parseInt(document.getElementById('catEditId').value);
  const data = {
    id: editId || Math.max(...list.map(c => c.id), 0) + 1,
    name: document.getElementById('catName').value.trim(),
    slug: document.getElementById('catSlug').value.trim().toLowerCase(),
    desc: document.getElementById('catDesc').value.trim(),
    color: document.getElementById('catColor').value.trim(),
    img: document.getElementById('catImg').value || null,
  };
  if (editId) {
    const idx = list.findIndex(c => c.id === editId);
    if (idx !== -1) list[idx] = data;
  } else {
    list.push(data);
  }
  saveCategories(list);
  closeCatModal();
  renderCatGrid();
  showToast(`✅ Categoria "${data.name}" salva!`, 'success');
});

// Category image picker
document.getElementById('catImgFile')?.addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const src = e.target.result;
    document.getElementById('catImg').value = src;
    document.getElementById('catImgPreview').src = src;
    document.getElementById('catImgPreview').style.display = 'block';
    document.getElementById('catImgPlaceholder').style.display = 'none';
    document.getElementById('catImgRemove').style.display = 'flex';
  };
  reader.readAsDataURL(file);
});

function removeCatImg(event) {
  event.stopPropagation();
  document.getElementById('catImg').value = '';
  document.getElementById('catImgPreview').style.display = 'none';
  document.getElementById('catImgPlaceholder').style.display = 'flex';
  document.getElementById('catImgRemove').style.display = 'none';
  document.getElementById('catImgFile').value = '';
}

// Category color preview
document.getElementById('catColor')?.addEventListener('input', e => {
  document.getElementById('catColorPreview').style.background = e.target.value;
});

function confirmDeleteCat(id, name) {
  pendingDeleteId = id;
  document.getElementById('modalTitle').textContent = 'Excluir categoria';
  document.getElementById('modalMsg').textContent = `Tem certeza que deseja excluir "${name}"?`;
  document.getElementById('modalConfirm').onclick = () => {
    let list = getCategories().filter(c => c.id !== id);
    saveCategories(list);
    closeModal();
    renderCatGrid();
    showToast(`🗑️ Categoria excluída.`);
  };
  document.getElementById('modalOverlay').style.display = 'flex';
}

/* =============================================
   EVENTOS — ADMIN
   ============================================= */
const EVENT_KEY = 'lance_admin_events';

const DEFAULT_EVENTS = [
  {
    id: 1,
    title: 'Verão 2025 chegou!',
    subtitle: 'Peças exclusivas com até 50% off. Estilo que combina com você.',
    start: '2025-01-01', end: '2099-12-31',
    link: 'verao', btn: 'Comprar agora',
    color: 'linear-gradient(120deg,#C7385B 0%,#E991AC 60%,#e8a0b8 100%)',
    img: null, active: true
  },
  {
    id: 2,
    title: 'Até 70% off em moda masculina',
    subtitle: 'Marcas top com preços incríveis. Só por tempo limitado.',
    start: '2025-01-01', end: '2099-12-31',
    link: 'sale', btn: 'Ver ofertas',
    color: 'linear-gradient(120deg,#2B2630 0%,#4a3f52 60%,#C7385B 100%)',
    img: null, active: true
  },
  {
    id: 3,
    title: 'Compre mais, pague menos',
    subtitle: 'Frete grátis em pedidos acima de R$299. Parcele em até 10x sem juros.',
    start: '2025-01-01', end: '2099-12-31',
    link: 'todos', btn: 'Explorar',
    color: 'linear-gradient(120deg,#C7A06B 0%,#D9A65B 50%,#F6BFD0 100%)',
    img: null, active: true
  },
];

function getEvents() {
  const saved = localStorage.getItem(EVENT_KEY);
  if (saved) return JSON.parse(saved);
  localStorage.setItem(EVENT_KEY, JSON.stringify(DEFAULT_EVENTS));
  return DEFAULT_EVENTS;
}
function saveEvents(list) { localStorage.setItem(EVENT_KEY, JSON.stringify(list)); }

function renderEventsGrid() {
  const list = getEvents();
  const grid = document.getElementById('eventsGrid');
  const today = new Date().toISOString().slice(0, 10);
  if (!list.length) {
    grid.innerHTML = `<div class="admin-empty"><svg viewBox="0 0 24 24" style="width:48px;height:48px"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg><h3>Nenhum evento</h3><p>Clique em "+ Novo evento" para criar um banner ou promoção.</p></div>`;
    return;
  }
  grid.innerHTML = list.map(ev => {
    const isUpcoming = ev.start > today;
    const isExpired = ev.end < today;
    const statusBadge = !ev.active
      ? '<span class="event-badge event-badge--inactive">Inativo</span>'
      : isUpcoming
        ? '<span class="event-badge event-badge--upcoming">Agendado</span>'
        : isExpired
          ? '<span class="event-badge event-badge--inactive">Encerrado</span>'
          : '<span class="event-badge event-badge--active">Ativo agora</span>';
    return `
      <div class="event-card">
        <div class="event-card__banner" style="background:${ev.color || '#2B2630'}">
          ${ev.img ? `<img src="${ev.img}" alt="${ev.title}">` : `<div class="event-card__banner-placeholder">${ev.title}</div>`}
        </div>
        <div class="event-card__body">
          <div>
            <div class="event-card__title">${ev.title}</div>
            <div class="event-card__sub">${ev.subtitle || ''}</div>
            <div class="event-card__meta">
              <span>📅 ${ev.start} → ${ev.end}</span>
              ${ev.btn ? `<span>🔗 "${ev.btn}"</span>` : ''}
              ${statusBadge}
            </div>
          </div>
          <div class="event-card__actions">
            <button class="tbl-btn tbl-btn--edit" onclick="editEvent(${ev.id})">Editar</button>
            <button class="tbl-btn tbl-btn--${ev.active ? 'del' : 'restock'}" onclick="toggleEvent(${ev.id})">${ev.active ? 'Desativar' : 'Ativar'}</button>
            <button class="tbl-btn tbl-btn--del" onclick="confirmDeleteEvent(${ev.id}, '${ev.title.replace(/'/g,"\\'")}')">Excluir</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function openEventModal() {
  document.getElementById('eventForm').reset();
  document.getElementById('eventEditId').value = '';
  document.getElementById('eventImg').value = '';
  document.getElementById('eventImgPreview').style.display = 'none';
  document.getElementById('eventImgPlaceholder').style.display = 'flex';
  document.getElementById('eventImgRemove').style.display = 'none';
  document.getElementById('eventColorPreview').style.background = '';
  document.getElementById('eventActive').checked = true;
  document.getElementById('eventModalTitle').textContent = 'Novo evento';
  document.getElementById('eventModalOverlay').style.display = 'flex';
}

function editEvent(id) {
  const list = getEvents();
  const ev = list.find(x => x.id === id);
  if (!ev) return;
  document.getElementById('eventModalTitle').textContent = 'Editar evento';
  document.getElementById('eventEditId').value = ev.id;
  document.getElementById('eventTitle').value = ev.title;
  document.getElementById('eventSubtitle').value = ev.subtitle || '';
  document.getElementById('eventStart').value = ev.start;
  document.getElementById('eventEnd').value = ev.end;
  document.getElementById('eventLink').value = ev.link || '';
  document.getElementById('eventBtn').value = ev.btn || '';
  document.getElementById('eventColor').value = ev.color || '';
  document.getElementById('eventColorPreview').style.background = ev.color || '';
  document.getElementById('eventActive').checked = !!ev.active;
  document.getElementById('eventImg').value = ev.img || '';
  if (ev.img) {
    document.getElementById('eventImgPreview').src = ev.img;
    document.getElementById('eventImgPreview').style.display = 'block';
    document.getElementById('eventImgPlaceholder').style.display = 'none';
    document.getElementById('eventImgRemove').style.display = 'flex';
  } else {
    document.getElementById('eventImgPreview').style.display = 'none';
    document.getElementById('eventImgPlaceholder').style.display = 'flex';
    document.getElementById('eventImgRemove').style.display = 'none';
  }
  document.getElementById('eventModalOverlay').style.display = 'flex';
}

function closeEventModal() { document.getElementById('eventModalOverlay').style.display = 'none'; }

document.getElementById('eventForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const list = getEvents();
  const editId = parseInt(document.getElementById('eventEditId').value);
  const data = {
    id: editId || Math.max(...list.map(ev => ev.id), 0) + 1,
    title: document.getElementById('eventTitle').value.trim(),
    subtitle: document.getElementById('eventSubtitle').value.trim(),
    start: document.getElementById('eventStart').value,
    end: document.getElementById('eventEnd').value,
    link: document.getElementById('eventLink').value.trim(),
    btn: document.getElementById('eventBtn').value.trim(),
    color: document.getElementById('eventColor').value.trim(),
    img: document.getElementById('eventImg').value || null,
    active: document.getElementById('eventActive').checked,
  };
  if (editId) {
    const idx = list.findIndex(ev => ev.id === editId);
    if (idx !== -1) list[idx] = data;
  } else {
    list.push(data);
  }
  saveEvents(list);
  closeEventModal();
  renderEventsGrid();
  showToast(`✅ Evento "${data.title}" salvo!`, 'success');
});

// Event image picker
document.getElementById('eventImgFile')?.addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    const src = e.target.result;
    document.getElementById('eventImg').value = src;
    document.getElementById('eventImgPreview').src = src;
    document.getElementById('eventImgPreview').style.display = 'block';
    document.getElementById('eventImgPlaceholder').style.display = 'none';
    document.getElementById('eventImgRemove').style.display = 'flex';
  };
  reader.readAsDataURL(file);
});

function removeEventImg(event) {
  event.stopPropagation();
  document.getElementById('eventImg').value = '';
  document.getElementById('eventImgPreview').style.display = 'none';
  document.getElementById('eventImgPlaceholder').style.display = 'flex';
  document.getElementById('eventImgRemove').style.display = 'none';
  document.getElementById('eventImgFile').value = '';
}

document.getElementById('eventColor')?.addEventListener('input', e => {
  document.getElementById('eventColorPreview').style.background = e.target.value;
});

function toggleEvent(id) {
  const list = getEvents();
  const ev = list.find(x => x.id === id);
  if (!ev) return;
  ev.active = !ev.active;
  saveEvents(list);
  renderEventsGrid();
  showToast(`${ev.active ? '✅ Evento ativado' : '⏸️ Evento desativado'}.`);
}

function confirmDeleteEvent(id, title) {
  document.getElementById('modalTitle').textContent = 'Excluir evento';
  document.getElementById('modalMsg').textContent = `Tem certeza que deseja excluir "${title}"?`;
  document.getElementById('modalConfirm').onclick = () => {
    let list = getEvents().filter(ev => ev.id !== id);
    saveEvents(list);
    closeModal();
    renderEventsGrid();
    showToast(`🗑️ Evento excluído.`);
  };
  document.getElementById('modalOverlay').style.display = 'flex';
}

// Color swatches for cat/event modals
document.querySelectorAll('.swatch[data-target]').forEach(s => {
  s.addEventListener('click', () => {
    const targetId = s.dataset.target;
    const col = s.dataset.color;
    const input = document.getElementById(targetId);
    if (input) {
      input.value = col;
      input.dispatchEvent(new Event('input'));
    }
  });
});