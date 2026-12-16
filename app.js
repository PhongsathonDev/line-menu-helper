(() => {
  const STORAGE_KEYS = {
    customMenu: 'lmh_custom_v1_maesri',
    importedMenu: 'lmh_imported_v1_maesri',
    dailySync: 'lmh_daily_sync_v1_maesri',
    order: 'lmh_order_v2_maesri',
    address: 'lmh_address_v1',
    includeAddress: 'lmh_include_address_v1'
  };

  const ALWAYS_AVAILABLE_UTILITY_IDS = new Set([
    'plain-rice',
    'rice-fried-egg',
    'rice-omelette',
    'bowl-spoon-set',
    'butter-toast'
  ]);

  const CATEGORY_LABELS = {
    curry: 'แกง & ต้ม',
    stirfry: 'ผัด & ยำ',
    fried: 'ของทอด & ไข่',
    single: 'จานเดียว & เส้น',
    snack: 'ทานเล่น & ของหวาน',
    drink: 'เครื่องดื่ม'
  };

  const SPICE_LABELS = ['ไม่เผ็ด', 'เผ็ดน้อย', 'เผ็ดกลาง', 'เผ็ดจัด'];

  const MODIFIERS_BY_MODE = {
    rice_or_side: [
      { label: 'พิเศษ +10฿', lineText: 'พิเศษ', extraPrice: 10, primary: true },
      { label: 'ไม่เผ็ด', lineText: 'ไม่เผ็ด', extraPrice: 0, primary: true },
      { label: 'ไข่ดาว +10฿', lineText: 'ไข่ดาว', extraPrice: 10, primary: true },
      { label: 'ไข่เจียว +10฿', lineText: 'ไข่เจียว', extraPrice: 10, primary: true },
      { label: 'ขอข้าวเยอะๆ', lineText: 'ขอข้าวเยอะๆ', extraPrice: 0, primary: false },
      { label: 'ข้าวน้อย', lineText: 'ข้าวน้อย', extraPrice: 0, primary: false },
      { label: 'ขอน้ำเยอะๆ', lineText: 'ขอน้ำเยอะๆ', extraPrice: 0, primary: false },
      { label: 'น้ำน้อยๆ', lineText: 'น้ำน้อยๆ', extraPrice: 0, primary: false },
      { label: 'ไข่เจียวชะอม +15฿', lineText: 'ไข่เจียวชะอม', extraPrice: 15, primary: false },
      { label: 'ไข่ข้น +20฿', lineText: 'ไข่ข้น', extraPrice: 20, primary: false },
      { label: 'ไข่ต้มยางมะตูม +10฿', lineText: 'ไข่ต้มยางมะตูม', extraPrice: 10, primary: false },
      { label: 'ไข่เค็มดาว +20฿', lineText: 'ไข่เค็มดาว', extraPrice: 20, primary: false },
      { label: 'หมูยอทอด +10฿', lineText: 'หมูยอทอด', extraPrice: 10, primary: false },
      { label: 'กุนเชียงทอด +10฿', lineText: 'กุนเชียงทอด', extraPrice: 10, primary: false },
      { label: 'หมูก้อน +20฿', lineText: 'หมูก้อน', extraPrice: 20, primary: false },
      { label: 'ปลาทูทอด +25฿', lineText: 'ปลาทูทอด', extraPrice: 25, primary: false }
    ],
    single: [
      { label: 'พิเศษ +10฿', lineText: 'พิเศษ', extraPrice: 10, primary: true },
      { label: 'ไม่เผ็ด', lineText: 'ไม่เผ็ด', extraPrice: 0, primary: true },
      { label: 'ไข่ดาว +10฿', lineText: 'ไข่ดาว', extraPrice: 10, primary: true },
      { label: 'ไข่เจียว +10฿', lineText: 'ไข่เจียว', extraPrice: 10, primary: true },
      { label: 'ขอข้าวเยอะๆ', lineText: 'ขอข้าวเยอะๆ', extraPrice: 0, primary: false },
      { label: 'ข้าวน้อย', lineText: 'ข้าวน้อย', extraPrice: 0, primary: false }
    ],
    snack: [
      { label: 'เพิ่มชีสดิป +10฿', lineText: 'เพิ่มชีสดิป', extraPrice: 10, primary: true },
      { label: 'เพิ่มหัวหอม&ชีส +10฿', lineText: 'เพิ่มหัวหอม&ชีส', extraPrice: 10, primary: true },
      { label: 'ไม่เอาซอส', lineText: 'ไม่เอาซอส', extraPrice: 0, primary: true }
    ],
    cafe: [
      { label: 'หวานน้อย', lineText: 'หวานน้อย', extraPrice: 0, primary: true },
      { label: 'หวานปกติ', lineText: 'หวานปกติ', extraPrice: 0, primary: true },
      { label: 'หวาน 100%', lineText: 'หวาน 100%', extraPrice: 0, primary: true },
      { label: 'ไม่หวาน', lineText: 'ไม่หวาน', extraPrice: 0, primary: true },
      { label: 'เพิ่มไวท์มอลต์ +5฿', lineText: 'เพิ่มไวท์มอลต์', extraPrice: 5, primary: false },
      { label: 'บุกไข่มุกบราวชูก้า +5฿', lineText: 'บุกไข่มุกบราวชูก้า', extraPrice: 5, primary: false },
      { label: 'บุกน้ำผึ้ง +5฿', lineText: 'บุกน้ำผึ้ง', extraPrice: 5, primary: false },
      { label: 'ฟุตสลัด +5฿', lineText: 'ฟุตสลัด', extraPrice: 5, primary: false }
    ]
  };

  const state = {
    menu: loadMenu(),
    dailySync: loadDailySync(),
    showUnlistedToday: false,
    pendingDailyParse: null,
    order: loadOrder(),
    address: localStorage.getItem(STORAGE_KEYS.address) || '',
    includeAddress: localStorage.getItem(STORAGE_KEYS.includeAddress) !== 'false',
    category: 'all',
    search: '',
    nonSpicyOnly: false,
    activeDishId: null,
    editingOrderIndex: -1,
    targetJoinBoxIndex: -1,
    editingBoxDishes: null,
    returnToOrderDialog: false,
    customTextEdited: false
  };

  const el = {
    menuGrid: document.getElementById('menu-grid'),
    emptyState: document.getElementById('empty-state'),
    resultsMeta: document.getElementById('results-meta'),
    resultsCount: document.getElementById('results-count'),
    activeFilterNote: document.getElementById('active-filter-note'),
    searchInput: document.getElementById('search-input'),
    nonSpicyOnly: document.getElementById('non-spicy-only'),
    categoryPills: document.querySelectorAll('.tab-btn[data-category]'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    openAddressBtn: document.getElementById('open-address-btn'),
    openPaymentBtn: document.getElementById('open-payment-btn'),
    openManageBtn: document.getElementById('open-manage-btn'),
    orderDock: document.getElementById('order-dock'),
    openOrderBtn: document.getElementById('open-order-btn'),
    orderSummaryLine: document.getElementById('order-summary-line'),
    orderModalTotal: document.getElementById('order-modal-total'),
    orderPreviewLine: document.getElementById('order-preview-line'),
    lineOrderSource: document.getElementById('line-order-source'),
    dishDialog: document.getElementById('dish-dialog'),
    dishDialogTitle: document.getElementById('dish-dialog-title'),
    dishDialogImg: document.getElementById('dish-dialog-img'),
    dishDialogMeta: document.getElementById('dish-dialog-meta'),
    dishDialogSummary: document.getElementById('dish-dialog-summary'),
    dishDialogNote: document.getElementById('dish-dialog-note'),
    dishCustomizeForm: document.getElementById('dish-customize-form'),
    boxDishesGroup: document.getElementById('box-dishes-group'),
    boxDishesChips: document.getElementById('box-dishes-chips'),
    variantGroup: document.getElementById('variant-group'),
    variantChips: document.getElementById('variant-chips'),
    servingModeGroup: document.getElementById('serving-mode-group'),
    joinBoxOption: document.getElementById('join-box-option'),
    joinBoxLabel: document.getElementById('join-box-label'),
    newRiceLabel: document.getElementById('new-rice-label'),
    toppingModeOption: document.getElementById('topping-mode-option'),
    toppingModeLabel: document.getElementById('topping-mode-label'),
    riceBoxFullHint: document.getElementById('rice-box-full-hint'),
    modifierGroup: document.getElementById('modifier-group'),
    modifierLegend: document.getElementById('modifier-legend'),
    modifierChips: document.getElementById('modifier-chips'),
    moreModifiersWrap: document.getElementById('more-modifiers-wrap'),
    extraModifierChips: document.getElementById('extra-modifier-chips'),
    dishCustomNote: document.getElementById('dish-custom-note'),
    qtyRow: document.getElementById('qty-row'),
    qtyMinus: document.getElementById('qty-minus'),
    qtyPlus: document.getElementById('qty-plus'),
    qtyValue: document.getElementById('qty-value'),
    confirmAddDishBtn: document.getElementById('confirm-add-dish-btn'),
    removeDishBtn: document.getElementById('remove-dish-btn'),
    orderDialog: document.getElementById('order-dialog'),
    orderItemsSection: document.getElementById('order-items-section'),
    orderItemsList: document.getElementById('order-items-list'),
    emptyOrderMsg: document.getElementById('empty-order-msg'),
    clearOrderBtn: document.getElementById('clear-order-btn'),
    deliveryAddressInput: document.getElementById('delivery-address-input'),
    includeAddressCheck: document.getElementById('include-address-check'),
    finalOrderTextarea: document.getElementById('final-order-textarea'),
    syncPreviewBtn: document.getElementById('sync-preview-btn'),
    orderWarningBanner: document.getElementById('order-warning-banner'),
    orderSoldoutBanner: document.getElementById('order-soldout-banner'),
    openDailySyncBtn: document.getElementById('open-daily-sync-btn'),
    dailySyncLabel: document.getElementById('daily-sync-label'),
    dailySyncMeta: document.getElementById('daily-sync-meta'),
    dailySyncActions: document.getElementById('daily-sync-actions'),
    toggleUnlistedBtn: document.getElementById('toggle-unlisted-btn'),
    clearDailySyncBtn: document.getElementById('clear-daily-sync-btn'),
    dailySyncDialog: document.getElementById('daily-sync-dialog'),
    pasteDailyBtn: document.getElementById('paste-daily-btn'),
    clearDailyInputBtn: document.getElementById('clear-daily-input-btn'),
    dailyMenuInput: document.getElementById('daily-menu-input'),
    dailyParseError: document.getElementById('daily-parse-error'),
    dailyParsePreview: document.getElementById('daily-parse-preview'),
    previewAvailCount: document.getElementById('preview-avail-count'),
    previewSoldoutCount: document.getElementById('preview-soldout-count'),
    previewNewCount: document.getElementById('preview-new-count'),
    dailyNewList: document.getElementById('daily-new-list'),
    dailyNewChips: document.getElementById('daily-new-chips'),
    applyDailySyncBtn: document.getElementById('apply-daily-sync-btn'),
    resetDailySyncBtn: document.getElementById('reset-daily-sync-btn'),
    manageDialog: document.getElementById('manage-dialog'),
    addDishForm: document.getElementById('add-dish-form'),
    exportJsonBtn: document.getElementById('export-json-btn'),
    importJsonInput: document.getElementById('import-json-input'),
    resetMenuBtn: document.getElementById('reset-menu-btn'),
    confirmDialog: document.getElementById('confirm-dialog'),
    confirmDialogTitle: document.getElementById('confirm-dialog-title'),
    confirmDialogMessage: document.getElementById('confirm-dialog-message'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),
    paymentDialog: document.getElementById('payment-dialog'),
    paymentStatusBadge: document.getElementById('payment-status-badge'),
    paymentAmountLine: document.getElementById('payment-amount-line'),
    closePaymentBtn: document.getElementById('close-payment-btn')
  };

  function loadMenu() {
    try {
      const imported = localStorage.getItem(STORAGE_KEYS.importedMenu);
      if (imported) {
        const parsed = JSON.parse(imported);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }

    const base = structuredClone(window.DEFAULT_MENU_ITEMS || []);
    let customDishes = [];
    try {
      const custom = localStorage.getItem(STORAGE_KEYS.customMenu);
      if (custom) {
        const parsedCustom = JSON.parse(custom);
        if (Array.isArray(parsedCustom)) customDishes = parsedCustom;
      }
    } catch {
      // ignore
    }

    return [...customDishes, ...base];
  }

  function saveCustomMenu() {
    try {
      const customDishes = state.menu.filter((dish) => String(dish.id).startsWith('custom-'));
      localStorage.setItem(STORAGE_KEYS.customMenu, JSON.stringify(customDishes));
    } catch {
      // ignore
    }
  }

  function loadOrder() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.order);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((entry) =>
            entry?.type === 'rice'
              ? {
                  type: 'rice_box',
                  dishes: [{ id: entry.dishId, name: entry.name }],
                  modifierItems: entry.modifierItems || [],
                  note: entry.note || '',
                  qty: entry.qty || 1
                }
              : entry
          );
        }
      }
    } catch {
      // ignore
    }
    return [];
  }

  function saveOrder() {
    try {
      localStorage.setItem(STORAGE_KEYS.order, JSON.stringify(state.order));
    } catch {
      // ignore
    }
  }

  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatThaiShortDate(dateKey) {
    const months = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const parts = String(dateKey || '').split('-');
    if (parts.length !== 3) return dateKey || '';
    const day = Number(parts[2]);
    const month = months[Number(parts[1]) - 1] || parts[1];
    return `${day} ${month}`;
  }

  function loadDailySync() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.dailySync);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.availableIds)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return null;
  }

  function saveDailySync(syncData) {
    try {
      if (!syncData) {
        localStorage.removeItem(STORAGE_KEYS.dailySync);
      } else {
        localStorage.setItem(STORAGE_KEYS.dailySync, JSON.stringify(syncData));
      }
    } catch {
      // ignore
    }
  }

  function normalizeText(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[^\u0E00-\u0E7Fa-z0-9]/gi, '');
  }

  function normalizeMatchKey(str) {
    return (str || '')
      .toLowerCase()
      .replace(/ปลากะพง/g, 'ปลากระพง')
      .replace(/คลิสตัล/g, 'คริสตัล')
      .replace(/กระเพรา/g, 'กะเพรา')
      .replace(/เฉาก๋วย/g, 'เฉาก๊วย')
      .replace(/เชต/g, 'เซต')
      .replace(/[^\u0E00-\u0E7Fa-z0-9]/gi, '');
  }

  function createMediaPlaceholder(labelText = 'ยังไม่มีรูปภาพ') {
    const box = document.createElement('div');
    box.className = 'dish-placeholder';
    box.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="8"></circle>' +
      '<circle cx="12" cy="12" r="4.5"></circle>' +
      '</svg>';
    const span = document.createElement('span');
    span.textContent = labelText;
    box.append(span);
    return box;
  }

  function getAllKnownDishes() {
    const ephemeral = state.dailySync?.ephemeralDishes || [];
    const base = state.menu.map((dish) => {
      const priceOverride = state.dailySync?.priceOverrides?.[dish.id];
      return priceOverride ? { ...dish, price: priceOverride } : dish;
    });
    return [...ephemeral, ...base];
  }

  function inferCategoryFromLine(name, section) {
    if (section === 'special' || section === 'super_special') {
      if (/น่อง|ปีก|ไก่ทอด/.test(name) && !/ข้าว|ก๋วยเตี๋ยว|ขนมจีน/.test(name)) return 'fried';
      return 'single';
    }
    if (section === 'snack') {
      if (/น้ำ|ชา|กาแฟ|โค้ก|แป๊บซี่|เป๊ปซี่|โอ่ง/.test(name)) return 'drink';
      return 'snack';
    }
    if (/แกง|ต้ม|พะแนง|มัสมั่น|พะโล้/.test(name)) return 'curry';
    if (/ทอด|ไข่|ปลาทู|น่อง|ปีก/.test(name)) return 'fried';
    return 'stirfry';
  }

  function inferSpiceFromName(name) {
    if (/พริกแกง|คั่วกลิ้ง|แกงส้ม|แกงป่า|ไตปลา|แกงพริก|ผัดเผ็ด/.test(name)) return 3;
    if (/ต้มยำ|ต้มแซ่บ|ยำ|ลาบ|มะนาว|พริกเกลือ|กะเพรา|กระเพรา|แกงคั่ว|แกงเขียวหวาน|แกงกะทิ/.test(name)) return 2;
    if (/พริกไทยดำ|พริกอ่อน|พริกเผา|เกาหลี|พะแนง|มัสมั่น|แกงเทโพ|ต้มข่า/.test(name)) return 1;
    return 0;
  }

  function buildMatcherLookup(menuList) {
    const exactMap = new Map();
    const aliasEntries = [];
    for (const dish of menuList) {
      const nk = normalizeMatchKey(dish.name);
      if (nk && !exactMap.has(nk)) exactMap.set(nk, dish);
      for (const alias of dish.aliases || []) {
        const ak = normalizeMatchKey(alias);
        if (ak) {
          if (!exactMap.has(ak)) exactMap.set(ak, dish);
          aliasEntries.push({ key: ak, dish });
        }
      }
      if (nk) aliasEntries.push({ key: nk, dish });
    }
    aliasEntries.sort((a, b) => b.key.length - a.key.length);
    return { exactMap, aliasEntries };
  }

  function cleanLineForMatch(rawBody, section) {
    let text = rawBody
      .replace(/‼️.*$/, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    const priceMatches = [...text.matchAll(/(\d+)\s*฿/g)];
    const hasMultiOptions = /ทะเล|2\s*กล่อง|ห่อไข่/.test(text);
    const singlePrice = priceMatches.length === 1 && !hasMultiOptions ? Number(priceMatches[0][1]) : null;

    let cleanName = text
      .replace(/ชิ้นละ\s*\d+\s*฿?/g, '')
      .replace(/ตัวละ\s*\d+\s*฿?/g, '')
      .replace(/\d+\s*ชิ้น\s*\d+\s*฿?/g, '')
      .replace(/2\s*กล่อง\s*\d+\s*฿?/g, '')
      .replace(/เส้นห่อไข่\s*\+?\d*/g, '')
      .replace(/\d+\s*฿.*$/, '')
      .trim();

    if (section === 'special') {
      cleanName = cleanName
        .replace(/(หมู\/ไก่|หมู)$/, '')
        .replace(/ไก่ต้ม\/ไก่ย่าง\/ไก่กรอบ$/, 'ไก่ต้ม/ไก่ย่าง/ไก่กรอบ')
        .trim();
    }

    return { cleanName, rawText: text, singlePrice };
  }

  function matchDishFromLine(cleanName, section, lookup) {
    const key = normalizeMatchKey(cleanName);
    if (!key) return null;

    if (lookup.exactMap.has(key)) return lookup.exactMap.get(key);

    // Handle special variant suffixes like ขนมจีนแกงเขียวหวานไก่/ไก่ย่าง/ไก่กรอบ or ข้าวหมกไก่ต้ม/ไก่ย่าง
    const strippedVariants = cleanName
      .replace(/(ไก่ต้ม|ไก่ย่าง|ไก่กรอบ|หมู\/ไก่|\/ไก่ย่าง|\/ไก่กรอบ|\/ไก่)+$/g, '')
      .trim();
    const strippedKey = normalizeMatchKey(strippedVariants);
    if (strippedKey && lookup.exactMap.has(strippedKey)) return lookup.exactMap.get(strippedKey);

    if (section === 'special' || section === 'snack') {
      for (const entry of lookup.aliasEntries) {
        if (entry.key.length >= 6 && key.startsWith(entry.key)) {
          return entry.dish;
        }
      }
    }
    return null;
  }

  function parseDailyLineMenu(rawInput) {
    const lines = String(rawInput || '').split(/\r?\n/);
    let section = null;
    let recognizedCount = 0;

    const lookup = buildMatcherLookup(state.menu);
    const availableSet = new Set();
    const soldOutSet = new Set();
    const availableToppings = new Set();
    const soldOutToppings = new Set();
    const priceOverrides = {};
    const variantAvailability = {};
    const ephemeralDishes = [];
    const seenEphemeralKeys = new Set();

    const toppingTargets = [
      { key: 'ทอดมัน', lineText: 'ทอดมัน' },
      { key: 'หมูยอทอด', lineText: 'หมูยอทอด' },
      { key: 'กุนเชียงทอด', lineText: 'กุนเชียงทอด' },
      { key: 'หมูก้อน', lineText: 'หมูก้อน' },
      { key: 'ไข่ดาว', lineText: 'ไข่ดาว', standaloneId: 'top-kai-dao', variantLabel: 'ไข่ดาว' },
      { key: 'ไข่เจียวชะอม', lineText: 'ไข่เจียวชะอม', standaloneId: 'top-cha-om-egg' },
      { key: 'ไข่เจียว', lineText: 'ไข่เจียว', standaloneId: 'top-kai-dao', variantLabel: 'ไข่เจียว' },
      { key: 'ไข่ข้น', lineText: 'ไข่ข้น', standaloneId: 'top-kai-khon' },
      { key: 'ไข่ต้มยางมะตูม', lineText: 'ไข่ต้มยางมะตูม', standaloneId: 'top-kai-tom-soft' },
      { key: 'ไข่เค็มดาว', lineText: 'ไข่เค็มดาว', standaloneId: 'top-kai-kem-dao' },
      { key: 'ปลาทูทอด', lineText: 'ปลาทูทอด', standaloneId: 'top-pla-thu' }
    ];

    for (const rawLine of lines) {
      const s = rawLine.trim();
      if (!s) continue;

      if (/เมนูวันนี/.test(s)) {
        section = 'main';
        continue;
      }
      if (/Topping/i.test(s)) {
        section = 'topping';
        continue;
      }
      if (/เมนูโคตรพิเศษ/.test(s)) {
        section = 'super_special';
        continue;
      }
      if (/เมนูพิเศษ/.test(s)) {
        section = 'special';
        continue;
      }
      if (/ของทานเล่น/.test(s)) {
        section = 'snack';
        continue;
      }
      if (/^ราดข้าว\s*1\s*อย่าง/.test(s)) {
        section = null;
        break;
      }

      let status = null;
      let body = s;
      if (s.startsWith('✅')) {
        status = 'available';
        body = s.slice(1).trim();
      } else if (s.startsWith('❌')) {
        status = 'sold_out';
        body = s.slice(1).trim();
      } else if (s.startsWith('🙏🏻')) {
        status = 'sold_out';
        body = s.slice(2).trim();
      } else {
        continue;
      }

      if (!body) continue;
      recognizedCount += 1;
      const activeSection = section || 'main';
      const { cleanName, rawText, singlePrice } = cleanLineForMatch(body, activeSection);

      if (activeSection === 'topping') {
        const key = normalizeMatchKey(cleanName);
        for (const t of toppingTargets) {
          if (key.includes(normalizeMatchKey(t.key))) {
            if (status === 'available') {
              availableToppings.add(t.lineText);
              if (t.standaloneId) availableSet.add(t.standaloneId);
              if (t.variantLabel && t.standaloneId) {
                variantAvailability[t.standaloneId] = variantAvailability[t.standaloneId] || [];
                if (!variantAvailability[t.standaloneId].includes(t.variantLabel)) {
                  variantAvailability[t.standaloneId].push(t.variantLabel);
                }
              }
            } else {
              soldOutToppings.add(t.lineText);
              if (t.standaloneId && t.standaloneId !== 'top-kai-dao') {
                soldOutSet.add(t.standaloneId);
              }
            }
            break;
          }
        }
        continue;
      }

      const matched = matchDishFromLine(cleanName, activeSection, lookup);
      if (matched) {
        if (status === 'available') {
          availableSet.add(matched.id);
          soldOutSet.delete(matched.id);
        } else if (!availableSet.has(matched.id)) {
          soldOutSet.add(matched.id);
        }

        if (singlePrice && !Array.isArray(matched.variants) && matched.orderMode !== 'rice_or_side') {
          priceOverrides[matched.id] = singlePrice;
        }

        // Track protein/style variants when present in LINE text
        if (Array.isArray(matched.variants) && matched.variants.length > 0 && status === 'available') {
          const allowed = matched.variants
            .filter((v) => {
              const lbl = v.label;
              if (/ทะเล/.test(lbl) && !/ทะเล/.test(rawText)) return false;
              if (/ไก่กรอบ/.test(lbl) && !/ไก่กรอบ/.test(rawText) && /ไก่/.test(rawText)) return false;
              if (/ไก่ย่าง/.test(lbl) && !/ไก่ย่าง/.test(rawText) && /ไก่/.test(rawText)) return false;
              if (/ไก่ต้ม/.test(lbl) && !/ไก่ต้ม/.test(rawText) && /ไก่/.test(rawText)) return false;
              if (/2\s*กล่อง/.test(lbl) && !/2\s*กล่อง/.test(rawText)) return false;
              if (/ห่อไข่/.test(lbl) && !/ห่อไข่/.test(rawText)) return false;
              return true;
            })
            .map((v) => v.label);
          if (allowed.length > 0 && allowed.length < matched.variants.length) {
            variantAvailability[matched.id] = allowed;
          }
        }
      } else {
        const ephKey = normalizeMatchKey(cleanName);
        if (!ephKey || seenEphemeralKeys.has(ephKey)) continue;
        seenEphemeralKeys.add(ephKey);

        const category = inferCategoryFromLine(cleanName, activeSection);
        const spice = inferSpiceFromName(cleanName);
        const isRiceSide = activeSection === 'main';
        const orderMode = isRiceSide ? 'rice_or_side' : category === 'snack' ? 'snack' : 'single';
        const id = `daily-new-${ephemeralDishes.length + 1}-${ephKey.slice(0, 12)}`;

        ephemeralDishes.push({
          id,
          name: cleanName,
          aliases: [cleanName],
          category,
          categoryLabel: CATEGORY_LABELS[category] || 'เมนูวันนี้',
          orderMode,
          price: isRiceSide ? undefined : singlePrice || 60,
          spice,
          spiceLabel: SPICE_LABELS[spice] || 'ไม่เผ็ด',
          summary: isRiceSide
            ? 'เมนูพิเศษจากประกาศวันนี้ (สั่งราดข้าว 50–70฿ หรือเป็นกับ 60฿)'
            : `เมนูใหม่จากประกาศวันนี้${singlePrice ? ` ${singlePrice}฿` : ''}`,
          tasteNote: 'เพิ่มอัตโนมัติจากข้อความ LINE วันนี้',
          image: '',
          isEphemeralDaily: true
        });

        if (status === 'available') {
          availableSet.add(id);
        } else {
          soldOutSet.add(id);
        }
      }
    }

    // Handle combined egg card if both egg toppings were explicitly sold out
    if (soldOutToppings.has('ไข่ดาว') && soldOutToppings.has('ไข่เจียว')) {
      soldOutSet.add('top-kai-dao');
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dateKey = getLocalDateKey(now);

    return {
      recognizedCount,
      dateKey,
      dateLabel: formatThaiShortDate(dateKey),
      syncedTime: `${hh}:${mm}`,
      rawText: rawInput,
      availableIds: [...availableSet],
      soldOutIds: [...soldOutSet],
      availableToppings: [...availableToppings],
      soldOutToppings: [...soldOutToppings],
      priceOverrides,
      variantAvailability,
      ephemeralDishes
    };
  }

  function getDishDailyStatus(dish) {
    const sync = state.dailySync;
    if (!sync) return 'normal';
    if (sync.soldOutIds.includes(dish.id)) return 'sold_out';
    if (sync.availableIds.includes(dish.id)) return dish.isEphemeralDaily ? 'new' : 'available';
    if (dish.orderMode === 'cafe' || ALWAYS_AVAILABLE_UTILITY_IDS.has(dish.id)) return 'always';
    return 'unlisted';
  }

  function getDishCountInOrder(dishId) {
    let count = 0;
    for (const entry of state.order) {
      if (entry.type === 'rice_box') {
        if (entry.dishes.some((d) => d.id === dishId)) count += entry.qty || 1;
      } else if (entry.dishId === dishId) {
        count += entry.qty || 1;
      }
    }
    return count;
  }

  function getFilteredMenu() {
    const query = normalizeMatchKey(state.search);
    const hasSync = Boolean(state.dailySync);

    const list = getAllKnownDishes().filter((dish) => {
      if (state.category !== 'all' && dish.category !== state.category) return false;
      if (state.nonSpicyOnly && Number(dish.spice) > 0) return false;

      if (hasSync && !state.showUnlistedToday) {
        const status = getDishDailyStatus(dish);
        if (status === 'unlisted') return false;
      }

      if (!query) return true;

      const variantText = (dish.variants || []).map((v) => v.label).join(' ');
      const haystack = normalizeMatchKey(
        [dish.name, ...(dish.aliases || []), variantText, dish.summary, dish.tasteNote, dish.spiceLabel].join(' ')
      );
      return haystack.includes(query);
    });

    if (!hasSync) return list;

    const rank = { new: 0, available: 1, always: 2, unlisted: 3, sold_out: 4 };
    return list.sort((a, b) => (rank[getDishDailyStatus(a)] ?? 2) - (rank[getDishDailyStatus(b)] ?? 2));
  }

  function getDisplayPriceLabel(dish) {
    if (dish.orderMode === 'rice_or_side') return 'ราด 50–70฿ / กับ 60฿';
    if (Array.isArray(dish.variants) && dish.variants.length > 0) {
      const prices = dish.variants.map((v) => Number(v.price)).filter((n) => n > 0);
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      return minP === maxP ? `${minP}฿` : `${minP}–${maxP}฿`;
    }
    return dish.price ? `${dish.price}฿` : '';
  }

  function renderDailySyncBar() {
    const sync = state.dailySync;
    if (!sync) {
      el.openDailySyncBtn.className = 'daily-sync-trigger';
      el.dailySyncLabel.textContent = 'วางเมนูวันนี้จาก LINE';
      el.dailySyncMeta.textContent = '';
      el.dailySyncMeta.className = 'daily-sync-meta';
      el.dailySyncActions.hidden = true;
      return;
    }

    const isStale = sync.dateKey !== getLocalDateKey();
    const availCount = sync.availableIds.length;
    const soldCount = sync.soldOutIds.length;
    const newCount = sync.ephemeralDishes?.length || 0;

    el.openDailySyncBtn.className = `daily-sync-trigger ${isStale ? 'is-stale' : 'is-synced'}`;
    el.dailySyncLabel.textContent = isStale ? 'อัปเดตเมนูวันนี้' : `เมนูวันนี้ (${sync.syncedTime})`;

    if (isStale) {
      el.dailySyncMeta.textContent = `กำลังแสดงเมนูของวันที่ ${sync.dateLabel} (วันก่อนหน้า)`;
      el.dailySyncMeta.className = 'daily-sync-meta is-stale';
    } else {
      const parts = [`พร้อมสั่ง ${availCount}`, `หมด ${soldCount}`];
      if (newCount > 0) parts.push(`ใหม่ ${newCount}`);
      el.dailySyncMeta.textContent = parts.join(' · ');
      el.dailySyncMeta.className = 'daily-sync-meta';
    }

    el.dailySyncActions.hidden = false;
    el.toggleUnlistedBtn.setAttribute('aria-pressed', state.showUnlistedToday ? 'true' : 'false');
    el.toggleUnlistedBtn.textContent = state.showUnlistedToday ? 'ซ่อนเมนูที่ไม่มีวันนี้' : 'รวมเมนูที่วันนี้ไม่มี';
  }

  function renderMenu() {
    renderDailySyncBar();
    const items = getFilteredMenu();
    el.menuGrid.innerHTML = '';

    const isFiltering = Boolean(state.search.trim()) || state.nonSpicyOnly || Boolean(state.dailySync);
    el.resultsMeta.hidden = !isFiltering;
    el.resultsCount.textContent = isFiltering ? `แสดง ${items.length} เมนู` : '';
    const noteParts = [];
    if (state.nonSpicyOnly) noteParts.push('เฉพาะไม่เผ็ด');
    if (state.dailySync && !state.showUnlistedToday) noteParts.push('กรองตามเมนูวันนี้');
    el.activeFilterNote.textContent = noteParts.join(' · ');

    if (items.length === 0) {
      el.emptyState.hidden = false;
      return;
    }
    el.emptyState.hidden = true;

    const fragment = document.createDocumentFragment();
    for (const dish of items) {
      const inOrderCount = getDishCountInOrder(dish.id);
      const dailyStatus = getDishDailyStatus(dish);
      const isSoldOut = dailyStatus === 'sold_out';
      const isUnlisted = dailyStatus === 'unlisted';

      const card = document.createElement('article');
      card.className = 'dish-card';
      if (inOrderCount > 0) card.classList.add('is-selected');
      if (isSoldOut) card.classList.add('is-sold-out');
      if (isUnlisted) card.classList.add('is-unlisted');

      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.className = 'dish-card-btn';
      if (isSoldOut && inOrderCount === 0) {
        cardBtn.disabled = true;
        cardBtn.setAttribute('aria-label', `${dish.name} (หมดแล้ว)`);
      } else {
        cardBtn.addEventListener('click', () => openDishDialog(dish.id));
      }

      const media = document.createElement('div');
      media.className = 'dish-media';

      if (dish.image) {
        const img = document.createElement('img');
        img.src = dish.image;
        img.alt = dish.name;
        img.decoding = 'async';
        img.onerror = () => {
          img.replaceWith(createMediaPlaceholder());
        };
        media.append(img);
      } else {
        media.append(createMediaPlaceholder(dailyStatus === 'new' ? 'เมนูใหม่ · ยังไม่มีรูป' : 'ยังไม่มีรูปภาพ'));
      }

      if (isSoldOut) {
        const statusBadge = document.createElement('span');
        statusBadge.className = 'dish-status-badge is-sold-out';
        statusBadge.textContent = 'หมดแล้ว';
        media.append(statusBadge);
      } else if (dailyStatus === 'new') {
        const statusBadge = document.createElement('span');
        statusBadge.className = 'dish-status-badge is-new';
        statusBadge.textContent = 'มาใหม่วันนี้';
        media.append(statusBadge);
      } else if (isUnlisted) {
        const statusBadge = document.createElement('span');
        statusBadge.className = 'dish-status-badge is-unlisted';
        statusBadge.textContent = 'วันนี้ไม่มี';
        media.append(statusBadge);
      }

      if (inOrderCount > 0) {
        const badge = document.createElement('span');
        badge.className = 'dish-qty-badge';
        badge.textContent = `×${inOrderCount}`;
        media.append(badge);
      }

      const info = document.createElement('div');
      info.className = 'dish-info';

      const titleRow = document.createElement('div');
      titleRow.className = 'dish-title-row';

      const title = document.createElement('h2');
      title.className = 'dish-name';
      title.textContent = dish.name;
      titleRow.append(title);

      const priceLabel = getDisplayPriceLabel(dish);
      if (priceLabel && dish.orderMode !== 'rice_or_side') {
        const priceEl = document.createElement('span');
        priceEl.className = 'dish-price';
        priceEl.textContent = priceLabel;
        titleRow.append(priceEl);
      }

      const summary = document.createElement('p');
      summary.className = 'dish-summary';
      summary.textContent = dish.summary;

      info.append(titleRow, summary);

      const spiceLevel = Math.min(Math.max(Number(dish.spice) || 0, 0), 3);
      if (spiceLevel > 0) {
        const spiceLine = document.createElement('span');
        spiceLine.className = 'dish-spice-line';

        const dot = document.createElement('span');
        dot.className = `spice-dot spice-dot-${spiceLevel}`;
        dot.setAttribute('aria-hidden', 'true');

        const label = document.createElement('span');
        label.textContent = dish.spiceLabel || SPICE_LABELS[spiceLevel];

        spiceLine.append(dot, label);
        info.append(spiceLine);
      }

      cardBtn.append(media, info);
      card.append(cardBtn);
      fragment.append(card);
    }

    el.menuGrid.append(fragment);
  }

  function getRiceBoxBasePrice(count) {
    const baseTable = window.SHOP_INFO?.riceBoxPrices || { 1: 50, 2: 55, 3: 60, 4: 70 };
    return baseTable[count] || (count > 4 ? 70 + (count - 4) * 10 : 50);
  }

  function findLastOpenRiceBoxIndex() {
    for (let i = state.order.length - 1; i >= 0; i--) {
      const entry = state.order[i];
      if (entry?.type === 'rice_box' && Array.isArray(entry.dishes) && entry.dishes.length > 0 && entry.dishes.length < 4) {
        return i;
      }
    }
    return -1;
  }

  function formatBoxShortNames(dishes) {
    if (!Array.isArray(dishes) || dishes.length === 0) return 'กล่องเดิม';
    if (dishes.length === 1) return dishes[0].name;
    if (dishes.length === 2) return `${dishes[0].name} + ${dishes[1].name}`;
    return `กล่องเดิม ${dishes.length} อย่าง`;
  }

  function computeEntryPrice(entry) {
    const qty = entry.qty || 1;
    const modExtra = (entry.modifierItems || []).reduce((sum, m) => sum + (Number(m.extraPrice) || 0), 0);

    if (entry.type === 'rice_box') {
      const base = getRiceBoxBasePrice(entry.dishes.length);
      return (base + modExtra) * qty;
    }

    if (entry.type === 'side_bag') {
      const base = window.SHOP_INFO?.sideBagPrice || 60;
      return (base + modExtra) * qty;
    }

    const unitBase = Number(entry.unitPrice) || 0;
    return (unitBase + modExtra) * qty;
  }

  function computeTotalPrice() {
    return state.order.reduce((sum, entry) => sum + computeEntryPrice(entry), 0);
  }

  function formatOrderLine(entry) {
    const modTexts = entry.modifierItems
      ? entry.modifierItems.map((m) => m.lineText)
      : entry.modifiers || [];
    const extras = [...modTexts];
    if (entry.note) extras.push(entry.note);
    const suffix = extras.length > 0 ? ` ${extras.join(' ')}` : '';

    if (entry.type === 'rice_box' && Array.isArray(entry.dishes)) {
      const names = entry.dishes.map((d) => d.name).join(' + ');
      const qtyText = entry.qty > 1 ? ` ${entry.qty}` : '';
      return `ราดข้าว ${names}${suffix}${qtyText}`.trim();
    }

    if (entry.type === 'rice') {
      const qtyText = entry.qty > 1 ? ` ${entry.qty}` : '';
      return `ราดข้าว ${entry.name}${suffix}${qtyText}`.trim();
    }

    const modeLabel = entry.type === 'side_bag' ? ' (กับข้าว)' : '';
    const skipUnitOne = entry.qty === 1 && /กล่อง/.test(entry.name);
    const qtyText = entry.qty > 0 && !skipUnitOne ? ` ${entry.qty}` : '';
    return `${entry.name}${modeLabel}${suffix}${qtyText}`.trim();
  }

  function formatAddressLine(raw) {
    const clean = (raw || '').trim();
    if (!clean) return '';
    return clean.startsWith('ส่ง') ? clean : `ส่ง ${clean}`;
  }

  function buildOrderText() {
    if (state.order.length === 0) return '';
    const lines = state.order.map(formatOrderLine);
    if (state.includeAddress) {
      const addrLine = formatAddressLine(state.address);
      if (addrLine) lines.push(addrLine);
    }
    return lines.join('\n');
  }

  function findSoldOutInOrder() {
    const sync = state.dailySync;
    if (!sync) return [];
    const soldSet = new Set(sync.soldOutIds || []);
    const soldToppings = new Set(sync.soldOutToppings || []);
    const hits = [];

    for (const entry of state.order) {
      if (entry.type === 'rice_box' && Array.isArray(entry.dishes)) {
        for (const d of entry.dishes) {
          if (soldSet.has(d.id)) hits.push(d.name);
        }
      } else if (entry.dishId && soldSet.has(entry.dishId)) {
        hits.push(entry.name);
      }
      for (const m of entry.modifierItems || []) {
        if (soldToppings.has(m.lineText)) hits.push(m.lineText);
      }
    }
    return [...new Set(hits)];
  }

  function renderOrderUI() {
    const totalItems = state.order.reduce((acc, entry) => acc + (entry.qty || 1), 0);
    const totalPrice = computeTotalPrice();
    const formatted = buildOrderText();
    const soldOutHits = findSoldOutInOrder();

    if (totalItems === 0) {
      el.orderDock.hidden = true;
      document.body.classList.remove('has-order');
      el.orderModalTotal.textContent = '';
      el.orderWarningBanner.hidden = true;
      el.orderSoldoutBanner.hidden = true;
      el.orderSummaryLine.classList.remove('is-warn');
    } else {
      const belowMin = totalPrice < 50;
      const missing = Math.max(0, 50 - totalPrice);
      el.orderDock.hidden = false;
      document.body.classList.add('has-order');
      el.orderSummaryLine.textContent = soldOutHits.length > 0
        ? `${state.order.length} รายการ · ~${totalPrice}฿ (มีของหมด ${soldOutHits.length})`
        : belowMin
          ? `${state.order.length} รายการ · ~${totalPrice}฿ (ขาด ${missing}฿)`
          : `${state.order.length} รายการ · ~${totalPrice}฿`;
      el.orderSummaryLine.classList.toggle('is-warn', belowMin || soldOutHits.length > 0);
      el.orderPreviewLine.textContent = formatted.replace(/\n+/g, ' / ');
      el.orderModalTotal.textContent = belowMin ? `~${totalPrice}฿ (ขั้นต่ำ 50฿)` : `~${totalPrice}฿`;
      el.orderWarningBanner.hidden = !belowMin;
      el.orderWarningBanner.textContent = belowMin
        ? `ยอด ~${totalPrice}฿ ยังไม่ถึงขั้นต่ำ 50฿ ของร้าน (ขาดอีก ${missing}฿)`
        : '';
      el.orderSoldoutBanner.hidden = soldOutHits.length === 0;
      el.orderSoldoutBanner.className = 'warn-banner warn-banner-danger';
      el.orderSoldoutBanner.textContent = soldOutHits.length > 0
        ? `มีรายการที่ร้านแจ้งหมดแล้วในเมนูวันนี้: ${soldOutHits.join(', ')}`
        : '';
    }

    if (!state.customTextEdited) {
      el.finalOrderTextarea.value = formatted;
      el.lineOrderSource.textContent = formatted;
    } else {
      el.lineOrderSource.textContent = el.finalOrderTextarea.value;
    }

    renderOrderDialogList();
  }

  function renderOrderDialogList() {
    el.orderItemsList.innerHTML = '';
    const hasItems = state.order.length > 0;
    el.orderItemsSection.hidden = !hasItems;
    el.emptyOrderMsg.hidden = hasItems;
    if (!hasItems) return;

    const fragment = document.createDocumentFragment();
    state.order.forEach((entry, idx) => {
      const li = document.createElement('li');
      li.className = 'order-item-row';

      const info = document.createElement('div');
      info.className = 'order-item-info';
      const mainText = document.createElement('span');
      mainText.className = 'order-item-text';
      mainText.textContent = formatOrderLine(entry);

      const estPrice = computeEntryPrice(entry);
      const typeSub = document.createElement('span');
      typeSub.className = 'order-item-type';
      const kindLabel =
        entry.type === 'rice'
          ? 'ราดข้าว'
          : entry.type === 'rice_box'
            ? `กล่องราดข้าว (${entry.dishes.length} อย่าง)`
            : entry.type === 'side_bag'
              ? 'เป็นกับข้าว'
              : entry.type === 'topping'
                ? 'Topping'
                : 'รายการแยก';
      typeSub.textContent = estPrice > 0 ? `${kindLabel} ~${estPrice}฿` : kindLabel;

      info.append(mainText, typeSub);

      const actions = document.createElement('div');
      actions.className = 'order-item-actions';

      const knownDishes = getAllKnownDishes();
      const canEdit =
        entry.type === 'rice_box'
          ? Array.isArray(entry.dishes) && entry.dishes.length > 0 && knownDishes.some((d) => d.id === entry.dishes[0].id)
          : Boolean(entry.dishId && knownDishes.some((d) => d.id === entry.dishId));
      if (canEdit) {
        const targetDishId = entry.type === 'rice_box' ? entry.dishes[0].id : entry.dishId;
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'btn-link';
        editBtn.textContent = 'แก้ไข';
        editBtn.setAttribute('aria-label', `แก้ไข ${formatOrderLine(entry)}`);
        editBtn.addEventListener('click', () => {
          state.returnToOrderDialog = true;
          el.orderDialog.close();
          openDishDialog(targetDishId, idx);
        });
        actions.append(editBtn);
      }

      const stepper = document.createElement('div');
      stepper.className = 'qty-stepper qty-stepper-sm';

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.className = 'btn-step';
      minusBtn.textContent = '−';
      minusBtn.setAttribute('aria-label', (entry.qty || 1) <= 1 ? `ลบ ${formatOrderLine(entry)}` : `ลดจำนวน ${formatOrderLine(entry)}`);
      minusBtn.addEventListener('click', () => {
        if ((entry.qty || 1) <= 1) {
          state.order.splice(idx, 1);
        } else {
          entry.qty = (entry.qty || 1) - 1;
        }
        state.customTextEdited = false;
        saveOrder();
        renderOrderUI();
        renderMenu();
      });

      const qtyVal = document.createElement('span');
      qtyVal.className = 'qty-val';
      qtyVal.textContent = String(entry.qty || 1);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.className = 'btn-step';
      plusBtn.textContent = '+';
      plusBtn.setAttribute('aria-label', `เพิ่มจำนวน ${formatOrderLine(entry)}`);
      plusBtn.addEventListener('click', () => {
        entry.qty = Math.min(20, (entry.qty || 1) + 1);
        state.customTextEdited = false;
        saveOrder();
        renderOrderUI();
        renderMenu();
      });

      stepper.append(minusBtn, qtyVal, plusBtn);
      actions.append(stepper);

      li.append(info, actions);
      fragment.append(li);
    });
    el.orderItemsList.append(fragment);
  }

  function renderBoxDishesChips() {
    const dishes = state.editingBoxDishes || [];
    el.boxDishesChips.innerHTML = '';
    el.dishDialogMeta.textContent = `${dishes.length} อย่าง · ${getRiceBoxBasePrice(dishes.length)}฿`;
    el.dishDialogSummary.textContent = dishes.map((d) => d.name).join(' + ');

    dishes.forEach((item, dishIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'box-dish-pill';
      btn.setAttribute('aria-label', `เอา ${item.name} ออกจากกล่อง`);

      const nameSpan = document.createElement('span');
      nameSpan.textContent = item.name;
      const closeSpan = document.createElement('span');
      closeSpan.className = 'box-dish-remove';
      closeSpan.setAttribute('aria-hidden', 'true');
      closeSpan.textContent = '✕';

      btn.append(nameSpan, closeSpan);
      btn.addEventListener('click', () => {
        state.editingBoxDishes.splice(dishIdx, 1);
        if (state.editingBoxDishes.length === 0) {
          if (state.editingOrderIndex >= 0 && state.order[state.editingOrderIndex]) {
            state.order.splice(state.editingOrderIndex, 1);
            state.editingOrderIndex = -1;
            state.editingBoxDishes = null;
            state.customTextEdited = false;
            saveOrder();
            renderOrderUI();
            renderMenu();
          }
          el.dishDialog.close();
          return;
        }
        renderBoxDishesChips();
      });
      el.boxDishesChips.append(btn);
    });
  }

  function openDishDialog(dishId, explicitIndex = -1) {
    const dish = getAllKnownDishes().find((d) => d.id === dishId);
    if (!dish) return;
    state.activeDishId = dish.id;
    state.editingOrderIndex =
      explicitIndex >= 0
        ? explicitIndex
        : state.order.findIndex((entry) =>
            entry.type === 'rice_box'
              ? Array.isArray(entry.dishes) && entry.dishes.some((d) => d.id === dishId)
              : entry.dishId === dishId
          );
    const existing = state.editingOrderIndex >= 0 ? state.order[state.editingOrderIndex] : null;
    const isMultiBoxEdit = Boolean(
      existing && existing.type === 'rice_box' && Array.isArray(existing.dishes) && existing.dishes.length >= 2
    );

    state.targetJoinBoxIndex = -1;
    state.editingBoxDishes = isMultiBoxEdit ? structuredClone(existing.dishes) : null;

    const heroMedia = el.dishDialogImg.parentElement;
    heroMedia?.querySelector('.dish-placeholder')?.remove();
    if (dish.image) {
      el.dishDialogImg.hidden = false;
      el.dishDialogImg.src = dish.image;
      el.dishDialogImg.alt = dish.name;
      el.dishDialogImg.onerror = () => {
        el.dishDialogImg.hidden = true;
        if (!heroMedia?.querySelector('.dish-placeholder')) {
          heroMedia?.append(createMediaPlaceholder());
        }
      };
    } else {
      el.dishDialogImg.hidden = true;
      el.dishDialogImg.removeAttribute('src');
      el.dishDialogImg.alt = '';
      heroMedia?.append(createMediaPlaceholder(dish.isEphemeralDaily ? 'เมนูใหม่ · ยังไม่มีรูปจริง' : 'ยังไม่มีรูปภาพ'));
    }

    if (isMultiBoxEdit) {
      el.dishDialogTitle.textContent = 'กล่องราดข้าว';
      el.dishDialogNote.textContent = '';
      el.dishDialogNote.hidden = true;
      el.boxDishesGroup.hidden = false;
      el.variantGroup.hidden = true;
      el.servingModeGroup.hidden = true;
      renderBoxDishesChips();
    } else {
      el.boxDishesGroup.hidden = true;
      el.dishDialogTitle.textContent = dish.name;
      el.dishDialogSummary.textContent = dish.summary;
      el.dishDialogNote.textContent = dish.tasteNote || '';
      el.dishDialogNote.hidden = !dish.tasteNote;

      const metaParts = [
        dish.categoryLabel || CATEGORY_LABELS[dish.category] || 'เมนู',
        dish.spiceLabel || SPICE_LABELS[dish.spice] || 'ไม่เผ็ด'
      ];
      const priceLabel = getDisplayPriceLabel(dish);
      if (priceLabel) metaParts.push(priceLabel);
      el.dishDialogMeta.textContent = metaParts.join(' · ');

      const hasVariants = Array.isArray(dish.variants) && dish.variants.length > 0;
      el.variantGroup.hidden = !hasVariants;
      el.variantChips.innerHTML = '';
      if (hasVariants) {
        const allowedVariants = state.dailySync?.variantAvailability?.[dish.id] || null;
        const matchedIdx = existing
          ? dish.variants.findIndex((v) => v.label === existing.name)
          : -1;
        let selectedVarIdx = matchedIdx >= 0 ? matchedIdx : 0;
        if (allowedVariants && !allowedVariants.includes(dish.variants[selectedVarIdx]?.label)) {
          const firstValid = dish.variants.findIndex((v) => allowedVariants.includes(v.label));
          if (firstValid >= 0) selectedVarIdx = firstValid;
        }
        dish.variants.forEach((variant, i) => {
          const isUnavailable = Boolean(allowedVariants && !allowedVariants.includes(variant.label));
          const label = document.createElement('label');
          label.className = 'chip-option';
          if (isUnavailable) label.classList.add('is-disabled');
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = 'dishVariant';
          radio.value = String(i);
          if (i === selectedVarIdx) radio.checked = true;
          if (isUnavailable) radio.disabled = true;
          const span = document.createElement('span');
          const pricePart = variant.price ? `${variant.label} (${variant.price}฿)` : variant.label;
          span.textContent = isUnavailable ? `${pricePart} · หมด` : pricePart;
          label.append(radio, span);
          el.variantChips.append(label);
        });
      }

      const supportsRiceBox = dish.orderMode === 'rice_or_side';
      el.servingModeGroup.hidden = !supportsRiceBox;
      if (supportsRiceBox) {
        const soldToppingSet = new Set(state.dailySync?.soldOutToppings || []);
        const dishToppingKey = dish.id === 'tod-man' ? 'ทอดมัน' : dish.id === 'moo-kon-thot' ? 'หมูก้อน' : dish.name;
        const toppingSoldOut = soldToppingSet.has(dishToppingKey);
        const hasTopping = Number(dish.toppingPrice) > 0 && !toppingSoldOut;
        el.toppingModeOption.hidden = !hasTopping;
        if (hasTopping) {
          el.toppingModeLabel.textContent = `Topping ${dish.toppingPrice}฿`;
        }

        const openBoxIdx = !existing ? findLastOpenRiceBoxIndex() : -1;
        if (openBoxIdx >= 0) {
          state.targetJoinBoxIndex = openBoxIdx;
          const openBox = state.order[openBoxIdx];
          const curCount = openBox.dishes.length;
          const delta = getRiceBoxBasePrice(curCount + 1) - getRiceBoxBasePrice(curCount);
          el.joinBoxOption.hidden = false;
          el.joinBoxLabel.textContent = `ราดรวมกับ ${formatBoxShortNames(openBox.dishes)} (+${delta}฿)`;
          el.newRiceLabel.textContent = `ราดข้าวกล่องใหม่ ${getRiceBoxBasePrice(1)}฿`;
          const joinRadio = el.dishCustomizeForm.querySelector('input[name="servingMode"][value="join_box"]');
          if (joinRadio) joinRadio.checked = true;
        } else {
          el.joinBoxOption.hidden = true;
          el.newRiceLabel.textContent = `ราดข้าว ${getRiceBoxBasePrice(1)}฿`;
          const targetMode =
            existing && (existing.type === 'side_bag' || (existing.type === 'topping' && hasTopping))
              ? existing.type
              : 'new_rice';
          const modeRadio = el.dishCustomizeForm.querySelector(`input[name="servingMode"][value="${targetMode}"]`);
          if (modeRadio) modeRadio.checked = true;
        }
        const hasFullBox = state.order.some(
          (entry) => entry?.type === 'rice_box' && Array.isArray(entry.dishes) && entry.dishes.length >= 4
        );
        el.riceBoxFullHint.hidden = !(!existing && openBoxIdx === -1 && hasFullBox);
      } else {
        el.joinBoxOption.hidden = true;
        el.toppingModeOption.hidden = true;
        el.riceBoxFullHint.hidden = true;
      }
    }

    const modifierMode = isMultiBoxEdit ? 'rice_or_side' : dish.orderMode;
    const modifiers = modifierMode === 'plain' ? [] : MODIFIERS_BY_MODE[modifierMode] || MODIFIERS_BY_MODE.single;
    el.modifierGroup.hidden = modifiers.length === 0;
    el.modifierLegend.textContent =
      modifierMode === 'cafe'
        ? 'ความหวาน'
        : modifierMode === 'snack'
          ? 'ซอส / เพิ่มชีส'
          : 'ตัวเลือกเพิ่มเติม';

    const existingModTexts = new Set((existing?.modifierItems || []).map((m) => m.lineText));
    const soldOutToppings = new Set(state.dailySync?.soldOutToppings || []);
    el.modifierChips.innerHTML = '';
    el.extraModifierChips.innerHTML = '';
    let hasExtras = false;
    let hasCheckedExtra = false;
    modifiers.forEach((mod, idx) => {
      const isSoldOutMod = soldOutToppings.has(mod.lineText);
      const label = document.createElement('label');
      label.className = 'chip-option';
      if (isSoldOutMod) label.classList.add('is-disabled');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.name = 'modifier';
      cb.value = String(idx);
      if (isSoldOutMod && !existingModTexts.has(mod.lineText)) {
        cb.disabled = true;
      }
      if (existingModTexts.has(mod.lineText)) {
        cb.checked = true;
        if (mod.primary === false) hasCheckedExtra = true;
      }
      const span = document.createElement('span');
      span.textContent = isSoldOutMod ? `${mod.label} (หมด)` : mod.label;
      label.append(cb, span);
      if (mod.primary === false) {
        hasExtras = true;
        el.extraModifierChips.append(label);
      } else {
        el.modifierChips.append(label);
      }
    });
    el.moreModifiersWrap.hidden = !hasExtras;
    el.moreModifiersWrap.open = hasCheckedExtra;

    el.dishCustomNote.value = existing?.note || '';
    el.qtyValue.textContent = String(existing?.qty || 1);
    el.qtyRow.hidden = state.targetJoinBoxIndex >= 0;
    el.confirmAddDishBtn.textContent = existing ? 'อัปเดตรายการ' : 'เพิ่มลงโพย';
    el.removeDishBtn.hidden = !existing;

    el.dishDialog.showModal();
    const body = el.dishDialog.querySelector('.dish-dialog-body');
    if (body) body.scrollTop = 0;
  }

  function reopenOrderDialogIfNeeded() {
    if (!state.returnToOrderDialog) return;
    state.returnToOrderDialog = false;
    el.deliveryAddressInput.value = state.address;
    el.includeAddressCheck.checked = state.includeAddress;
    el.orderDialog.showModal();
  }

  function handleAddDishSubmit(event) {
    event.preventDefault();
    const dish = getAllKnownDishes().find((d) => d.id === state.activeDishId);
    if (!dish) return;

    const qty = Math.max(1, Number(el.qtyValue.textContent) || 1);
    const modifierMode = state.editingBoxDishes ? 'rice_or_side' : dish.orderMode;
    const modCatalog =
      modifierMode === 'plain' ? [] : MODIFIERS_BY_MODE[modifierMode] || MODIFIERS_BY_MODE.single;
    const modifierItems = Array.from(
      el.dishCustomizeForm.querySelectorAll('input[name="modifier"]:checked')
    )
      .map((node) => modCatalog[Number(node.value)])
      .filter(Boolean);
    const note = el.dishCustomNote.value.trim();

    if (state.editingBoxDishes && state.editingOrderIndex >= 0 && state.order[state.editingOrderIndex]) {
      state.order[state.editingOrderIndex] = {
        type: 'rice_box',
        dishes: state.editingBoxDishes,
        modifierItems,
        note,
        qty
      };
      state.editingBoxDishes = null;
      state.editingOrderIndex = -1;
      state.customTextEdited = false;
      saveOrder();
      renderOrderUI();
      renderMenu();
      el.dishDialog.close();
      reopenOrderDialogIfNeeded();
      return;
    }

    let selectedName = dish.name;
    let selectedPrice = Number(dish.price) || 0;
    if (Array.isArray(dish.variants) && dish.variants.length > 0) {
      const checkedVar = el.dishCustomizeForm.querySelector('input[name="dishVariant"]:checked');
      const v = dish.variants[Number(checkedVar?.value || 0)] || dish.variants[0];
      if (v) {
        selectedName = v.label;
        selectedPrice = Number(v.price) || selectedPrice;
      }
    }

    let newEntry;
    if (dish.orderMode === 'rice_or_side') {
      const servingMode =
        el.dishCustomizeForm.querySelector('input[name="servingMode"]:checked')?.value || 'new_rice';

      if (servingMode === 'join_box' && state.targetJoinBoxIndex >= 0 && state.order[state.targetJoinBoxIndex]?.type === 'rice_box') {
        const box = state.order[state.targetJoinBoxIndex];
        box.dishes.push({ id: dish.id, name: selectedName });
        box.modifierItems = box.modifierItems || [];
        for (const m of modifierItems) {
          if (!box.modifierItems.some((existingMod) => existingMod.lineText === m.lineText)) {
            box.modifierItems.push(m);
          }
        }
        if (note) box.note = box.note ? `${box.note} ${note}` : note;
        state.targetJoinBoxIndex = -1;
        state.editingOrderIndex = -1;
        state.customTextEdited = false;
        saveOrder();
        renderOrderUI();
        renderMenu();
        el.dishDialog.close();
        return;
      }

      if (servingMode === 'new_rice' || servingMode === 'join_box') {
        newEntry = {
          type: 'rice_box',
          dishes: [{ id: dish.id, name: selectedName }],
          modifierItems,
          note,
          qty
        };
      } else if (servingMode === 'topping') {
        newEntry = {
          type: 'topping',
          dishId: dish.id,
          name: dish.toppingLabel || selectedName,
          unitPrice: Number(dish.toppingPrice) || 10,
          modifierItems,
          note,
          qty
        };
      } else {
        newEntry = {
          type: 'side_bag',
          dishId: dish.id,
          name: selectedName,
          unitPrice: window.SHOP_INFO?.sideBagPrice || 60,
          modifierItems,
          note,
          qty
        };
      }
    } else {
      newEntry = {
        type: dish.orderMode,
        dishId: dish.id,
        name: selectedName,
        unitPrice: selectedPrice,
        modifierItems,
        note,
        qty
      };
    }

    if (state.editingOrderIndex >= 0 && state.order[state.editingOrderIndex]) {
      state.order[state.editingOrderIndex] = newEntry;
    } else {
      state.order.push(newEntry);
    }

    state.targetJoinBoxIndex = -1;
    state.editingOrderIndex = -1;
    state.customTextEdited = false;
    saveOrder();
    renderOrderUI();
    renderMenu();
    el.dishDialog.close();
    reopenOrderDialogIfNeeded();
  }

  function updateCategoryPills() {
    el.categoryPills.forEach((pill) => {
      const active = pill.dataset.category === state.category;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  const copyTimers = new WeakMap();
  let lastAnnouncement = '';

  function reportCopy(button, ok) {
    const tip = button.nextElementSibling;
    if (!tip) return;
    clearTimeout(copyTimers.get(button));
    button.removeAttribute('data-copied');
    button.removeAttribute('data-failed');

    let message = ok ? 'คัดลอกแล้ว' : 'ยังไม่มีรายการ';
    if (message === lastAnnouncement) message += '\u00A0';
    lastAnnouncement = message;

    tip.textContent = '';
    void button.offsetWidth;
    button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
    setTimeout(() => {
      tip.textContent = message;
    }, 16);

    copyTimers.set(
      button,
      setTimeout(() => {
        button.removeAttribute('data-copied');
        button.removeAttribute('data-failed');
        tip.textContent = '';
      }, 2200)
    );
  }

  function legacyCopy(text, hostElement) {
    const previousFocus = document.activeElement;
    const container = hostElement?.closest('dialog') || document.body;
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0';
    container.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  let confirmHandlers = { onOk: null, onCancel: null };

  function showConfirmModal({
    title,
    message,
    okText = 'ยืนยัน',
    cancelText = 'ยกเลิก',
    danger = false,
    onOk = null,
    onCancel = null
  }) {
    confirmHandlers = { onOk, onCancel };
    el.confirmDialogTitle.textContent = title;
    el.confirmDialogMessage.textContent = message;
    el.confirmOkBtn.textContent = okText;
    el.confirmOkBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
    el.confirmCancelBtn.hidden = !cancelText;
    if (cancelText) el.confirmCancelBtn.textContent = cancelText;
    el.confirmDialog.showModal();
  }

  function openPaymentDialog(afterCopy = false) {
    const totalPrice = computeTotalPrice();
    el.paymentStatusBadge.hidden = !afterCopy;
    el.paymentAmountLine.hidden = totalPrice <= 0;
    if (totalPrice > 0) {
      el.paymentAmountLine.textContent = `ยอดประมาณ ~${totalPrice}฿`;
    }
    el.paymentDialog.showModal();
  }

  async function performCopy(button, text) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopy(text, button);
    }
    reportCopy(button, ok);
    if (ok) openPaymentDialog(true);
  }

  async function copyFromTarget(button, target, bypassConfirm = false) {
    const text = target.matches('input, textarea') ? target.value.trim() : target.textContent.trim();
    if (!text) {
      reportCopy(button, false);
      return;
    }

    if (!bypassConfirm && state.order.length > 0) {
      const totalPrice = computeTotalPrice();
      const belowMin = totalPrice > 0 && totalPrice < 50;
      const missingAddress = state.includeAddress && !state.address.trim() && !state.customTextEdited;

      if (belowMin && missingAddress) {
        showConfirmModal({
          title: 'ตรวจสอบก่อนคัดลอก',
          message: `ยอด ~${totalPrice}฿ ยังไม่ถึงขั้นต่ำ 50฿ (ขาดอีก ${50 - totalPrice}฿) และยังไม่ได้ใส่ที่อยู่จัดส่ง`,
          cancelText: 'กลับไปแก้',
          okText: 'คัดลอกเลย',
          onCancel: () => {
            el.deliveryAddressInput.value = state.address;
            el.includeAddressCheck.checked = state.includeAddress;
            if (!el.orderDialog.open) el.orderDialog.showModal();
            el.deliveryAddressInput.focus();
          },
          onOk: () => performCopy(button, text)
        });
        return;
      }

      if (belowMin) {
        showConfirmModal({
          title: 'ยอดยังไม่ถึงขั้นต่ำ 50฿',
          message: `ตอนนี้ยอดรวมอยู่ที่ ~${totalPrice}฿ (ขาดอีก ${50 - totalPrice}฿) ร้านอาจมีค่าส่งเพิ่ม ต้องการคัดลอกเลยไหม?`,
          cancelText: 'เลือกเพิ่ม',
          okText: 'คัดลอกเลย',
          onCancel: () => {
            if (el.orderDialog.open) el.orderDialog.close();
          },
          onOk: () => performCopy(button, text)
        });
        return;
      }

      if (missingAddress) {
        showConfirmModal({
          title: 'ยังไม่ได้ใส่ที่อยู่จัดส่ง',
          message: 'ข้อความยังไม่มีชื่อหอหรือซอยที่ให้ไปส่ง ต้องการคัดลอกโดยไม่มีที่อยู่ไหม?',
          cancelText: 'ใส่ที่อยู่',
          okText: 'คัดลอกเลย',
          onCancel: () => {
            el.deliveryAddressInput.value = state.address;
            el.includeAddressCheck.checked = state.includeAddress;
            if (!el.orderDialog.open) el.orderDialog.showModal();
            el.deliveryAddressInput.focus();
          },
          onOk: () => performCopy(button, text)
        });
        return;
      }
    }

    await performCopy(button, text);
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxSide = 640;
          const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleAddCustomDish(event) {
    event.preventDefault();
    const name = document.getElementById('new-dish-name').value.trim();
    const category = document.getElementById('new-dish-category').value;
    const spice = Number(document.getElementById('new-dish-spice').value);
    const price = Number(document.getElementById('new-dish-price').value) || 0;
    const aliasesRaw = document.getElementById('new-dish-aliases').value;
    const summary = document.getElementById('new-dish-summary').value.trim();
    const urlInput = document.getElementById('new-dish-image-url').value.trim();
    const fileInput = document.getElementById('new-dish-image-file');

    if (!name || !summary) return;

    let image = urlInput || '';
    if (fileInput.files && fileInput.files[0]) {
      try {
        image = await compressImageFile(fileInput.files[0]);
      } catch {
        // fallback to URL/default
      }
    }

    const aliases = aliasesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const orderMode =
      category === 'curry' || category === 'stirfry' || category === 'fried'
        ? 'rice_or_side'
        : category === 'drink'
          ? 'cafe'
          : category === 'snack'
            ? 'snack'
            : 'single';

    const newDish = {
      id: `custom-${Date.now()}`,
      name,
      aliases: [name, ...aliases],
      category,
      categoryLabel: CATEGORY_LABELS[category] || 'เมนู',
      orderMode,
      price: price || undefined,
      spice,
      spiceLabel: SPICE_LABELS[spice] || 'ไม่เผ็ด',
      summary,
      tasteNote: '',
      image
    };

    state.menu.unshift(newDish);
    saveCustomMenu();
    el.addDishForm.reset();
    el.manageDialog.close();
    renderMenu();
  }

  function setupDialogFallbacks() {
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e, dialog) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener('pointerdown', (e) => {
          pressedOutside = outside(e, dialog);
        });
        dialog.addEventListener('pointerup', (e) => {
          if (pressedOutside && outside(e, dialog)) dialog.close();
        });
      }
    }
  }

  function updateDailyParsePreview() {
    const raw = el.dailyMenuInput.value;
    if (!raw.trim()) {
      state.pendingDailyParse = null;
      el.dailyParseError.hidden = true;
      el.dailyParsePreview.hidden = true;
      el.applyDailySyncBtn.disabled = true;
      return;
    }

    const parsed = parseDailyLineMenu(raw);
    if (parsed.recognizedCount === 0) {
      state.pendingDailyParse = null;
      el.dailyParsePreview.hidden = true;
      el.dailyParseError.hidden = false;
      el.dailyParseError.textContent = 'ไม่พบบรรทัดเมนูที่มีเครื่องหมาย ✅ หรือ ❌ กรุณาก๊อปโพสต์เมนูวันนี้จากแชท LINE มาวาง';
      el.applyDailySyncBtn.disabled = true;
      return;
    }

    state.pendingDailyParse = parsed;
    el.dailyParseError.hidden = true;
    el.dailyParsePreview.hidden = false;
    el.applyDailySyncBtn.disabled = false;

    el.previewAvailCount.textContent = String(parsed.availableIds.length);
    el.previewSoldoutCount.textContent = String(parsed.soldOutIds.length);
    el.previewNewCount.textContent = String(parsed.ephemeralDishes.length);

    el.dailyNewChips.innerHTML = '';
    if (parsed.ephemeralDishes.length > 0) {
      el.dailyNewList.hidden = false;
      for (const item of parsed.ephemeralDishes) {
        const chip = document.createElement('span');
        chip.className = 'daily-new-chip';
        chip.textContent = item.name;
        el.dailyNewChips.append(chip);
      }
    } else {
      el.dailyNewList.hidden = true;
    }
  }

  function openDailySyncDialog() {
    el.dailyMenuInput.value = state.dailySync?.rawText || '';
    el.resetDailySyncBtn.hidden = !state.dailySync;
    updateDailyParsePreview();
    el.dailySyncDialog.showModal();
  }

  function clearDailySyncState() {
    state.dailySync = null;
    state.showUnlistedToday = false;
    saveDailySync(null);
    renderOrderUI();
    renderMenu();
  }

  function bindEvents() {
    el.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderMenu();
    });

    el.nonSpicyOnly.addEventListener('change', (e) => {
      state.nonSpicyOnly = e.target.checked;
      renderMenu();
    });

    el.categoryPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.category = pill.dataset.category;
        updateCategoryPills();
        renderMenu();
      });
    });

    el.resetFiltersBtn.addEventListener('click', () => {
      state.search = '';
      state.nonSpicyOnly = false;
      state.category = 'all';
      if (state.dailySync) state.showUnlistedToday = true;
      el.searchInput.value = '';
      el.nonSpicyOnly.checked = false;
      updateCategoryPills();
      renderMenu();
    });

    el.openDailySyncBtn.addEventListener('click', openDailySyncDialog);

    el.toggleUnlistedBtn.addEventListener('click', () => {
      state.showUnlistedToday = !state.showUnlistedToday;
      renderMenu();
    });

    el.clearDailySyncBtn.addEventListener('click', () => {
      clearDailySyncState();
    });

    el.dailyMenuInput.addEventListener('input', updateDailyParsePreview);

    el.clearDailyInputBtn.addEventListener('click', () => {
      el.dailyMenuInput.value = '';
      updateDailyParsePreview();
      el.dailyMenuInput.focus();
    });

    el.pasteDailyBtn.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          el.dailyMenuInput.value = text;
          updateDailyParsePreview();
        }
      } catch {
        el.dailyParseError.hidden = false;
        el.dailyParseError.textContent = 'เบราว์เซอร์ไม่อนุญาตให้อ่านคลิปบอร์ดอัตโนมัติ กดวาง (Ctrl+V / แตะค้างเพื่อวาง) ในช่องด้านล่างได้เลย';
        el.dailyMenuInput.focus();
      }
    });

    el.applyDailySyncBtn.addEventListener('click', () => {
      if (!state.pendingDailyParse) return;
      state.dailySync = state.pendingDailyParse;
      state.showUnlistedToday = false;
      saveDailySync(state.dailySync);
      el.dailySyncDialog.close();
      renderOrderUI();
      renderMenu();
    });

    el.resetDailySyncBtn.addEventListener('click', () => {
      clearDailySyncState();
      el.dailySyncDialog.close();
    });

    el.dishCustomizeForm.addEventListener('change', (e) => {
      if (e.target.name === 'servingMode') {
        el.qtyRow.hidden = e.target.value === 'join_box';
      }
    });

    el.qtyMinus.addEventListener('click', () => {
      const current = Number(el.qtyValue.textContent) || 1;
      el.qtyValue.textContent = String(Math.max(1, current - 1));
    });

    el.qtyPlus.addEventListener('click', () => {
      const current = Number(el.qtyValue.textContent) || 1;
      el.qtyValue.textContent = String(Math.min(20, current + 1));
    });

    el.dishCustomizeForm.addEventListener('submit', handleAddDishSubmit);

    el.removeDishBtn.addEventListener('click', () => {
      if (state.editingOrderIndex >= 0 && state.order[state.editingOrderIndex]) {
        state.order.splice(state.editingOrderIndex, 1);
        state.editingOrderIndex = -1;
        state.customTextEdited = false;
        saveOrder();
        renderOrderUI();
        renderMenu();
      }
      el.dishDialog.close();
      reopenOrderDialogIfNeeded();
    });

    el.dishDialog.addEventListener('close', reopenOrderDialogIfNeeded);

    el.openOrderBtn.addEventListener('click', () => {
      el.deliveryAddressInput.value = state.address;
      el.includeAddressCheck.checked = state.includeAddress;
      if (!state.customTextEdited) {
        el.finalOrderTextarea.value = buildOrderText();
      }
      el.orderDialog.showModal();
    });

    el.openAddressBtn.addEventListener('click', () => {
      el.deliveryAddressInput.value = state.address;
      el.includeAddressCheck.checked = state.includeAddress;
      el.orderDialog.showModal();
      el.deliveryAddressInput.focus();
    });

    el.deliveryAddressInput.addEventListener('input', (e) => {
      state.address = e.target.value;
      localStorage.setItem(STORAGE_KEYS.address, state.address);
      state.customTextEdited = false;
      renderOrderUI();
    });

    el.includeAddressCheck.addEventListener('change', (e) => {
      state.includeAddress = e.target.checked;
      localStorage.setItem(STORAGE_KEYS.includeAddress, String(state.includeAddress));
      state.customTextEdited = false;
      renderOrderUI();
    });

    el.finalOrderTextarea.addEventListener('input', () => {
      state.customTextEdited = true;
      el.lineOrderSource.textContent = el.finalOrderTextarea.value;
    });

    el.syncPreviewBtn.addEventListener('click', () => {
      if (!state.customTextEdited) {
        el.finalOrderTextarea.value = buildOrderText();
        el.lineOrderSource.textContent = el.finalOrderTextarea.value;
        return;
      }
      showConfirmModal({
        title: 'รีเซ็ตข้อความ?',
        message: 'ข้อความที่คุณพิมพ์แก้ไขเองในช่องจะถูกแทนที่ด้วยรายการจากโพย',
        cancelText: 'ยกเลิก',
        okText: 'รีเซ็ต',
        onOk: () => {
          state.customTextEdited = false;
          el.finalOrderTextarea.value = buildOrderText();
          el.lineOrderSource.textContent = el.finalOrderTextarea.value;
        }
      });
    });

    el.clearOrderBtn.addEventListener('click', () => {
      if (state.order.length === 0) return;
      showConfirmModal({
        title: 'ล้างโพยทั้งหมด?',
        message: `จะลบรายการอาหารทั้งหมด ${state.order.length} รายการออกจากโพย`,
        cancelText: 'ยกเลิก',
        okText: 'ล้างโพย',
        danger: true,
        onOk: () => {
          state.order = [];
          state.customTextEdited = false;
          saveOrder();
          renderOrderUI();
          renderMenu();
        }
      });
    });

    el.openManageBtn.addEventListener('click', () => {
      el.manageDialog.showModal();
    });

    el.openPaymentBtn.addEventListener('click', () => {
      openPaymentDialog(false);
    });

    el.closePaymentBtn.addEventListener('click', () => {
      el.paymentDialog.close();
    });

    el.addDishForm.addEventListener('submit', handleAddCustomDish);

    el.exportJsonBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.menu, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'maesri-menu-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    el.importJsonInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          state.menu = parsed;
          localStorage.setItem(STORAGE_KEYS.importedMenu, JSON.stringify(parsed));
          renderMenu();
          el.manageDialog.close();
        } else {
          throw new Error('empty');
        }
      } catch {
        showConfirmModal({
          title: 'นำเข้าเมนูไม่สำเร็จ',
          message: 'ไฟล์ที่เลือกไม่ใช่ไฟล์เมนู .json ที่ถูกต้อง',
          cancelText: '',
          okText: 'ตกลง'
        });
      } finally {
        e.target.value = '';
      }
    });

    el.resetMenuBtn.addEventListener('click', () => {
      showConfirmModal({
        title: 'รีเซ็ตเมนูเป็นค่าเริ่มต้น?',
        message: 'เมนูที่คุณเพิ่มหรือนำเข้าไว้ในเครื่องนี้จะถูกลบทั้งหมด',
        cancelText: 'ยกเลิก',
        okText: 'รีเซ็ตเมนู',
        danger: true,
        onOk: () => {
          localStorage.removeItem(STORAGE_KEYS.customMenu);
          localStorage.removeItem(STORAGE_KEYS.importedMenu);
          state.menu = structuredClone(window.DEFAULT_MENU_ITEMS || []);
          renderMenu();
          el.manageDialog.close();
        }
      });
    });

    el.confirmCancelBtn.addEventListener('click', () => {
      const fn = confirmHandlers.onCancel;
      confirmHandlers = { onOk: null, onCancel: null };
      el.confirmDialog.close();
      if (fn) fn();
    });

    el.confirmOkBtn.addEventListener('click', () => {
      const fn = confirmHandlers.onOk;
      confirmHandlers = { onOk: null, onCancel: null };
      el.confirmDialog.close();
      if (fn) fn();
    });

    el.confirmDialog.addEventListener('close', () => {
      confirmHandlers = { onOk: null, onCancel: null };
    });

    document.addEventListener(
      'command',
      (event) => {
        if (event.command.startsWith('--copy')) {
          copyFromTarget(event.source, event.target);
        }
      },
      true
    );

    if (!('CommandEvent' in window)) {
      document.addEventListener('click', (event) => {
        if (event.defaultPrevented) return;
        const button = event.target.closest('button[command^="--copy"]');
        if (!button) return;
        const target = document.getElementById(button.getAttribute('commandfor'));
        if (target) copyFromTarget(button, target);
      });
    }
  }

  setupDialogFallbacks();
  bindEvents();
  renderMenu();
  renderOrderUI();
})();
