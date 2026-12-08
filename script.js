document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "poke_healthy_order_v1";
  const BASE_PRICE = 129;

  /* -----------------------------------------
     0. 餐點狀態管理 (localStorage 跨頁同步)
     ----------------------------------------- */
  function getDefaultOrder() {
    return {
      mains: [],
      base: null,
      sides: [],
      sauce: null,
      topping: null
    };
  }

  function loadOrder() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return getDefaultOrder();
      const parsed = JSON.parse(raw);
      return {
        mains: Array.isArray(parsed.mains) ? parsed.mains : [],
        base: parsed.base || null,
        sides: Array.isArray(parsed.sides) ? parsed.sides : [],
        sauce: parsed.sauce || null,
        topping: parsed.topping || null
      };
    } catch (e) {
      return getDefaultOrder();
    }
  }

  function saveOrder(order) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
    } catch (e) {
      // 略過無痕模式限制
    }
  }

  let currentOrder = loadOrder();

  // Toast 提示元件
  const toastEl = document.createElement("div");
  toastEl.className = "toast-notice";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  document.body.appendChild(toastEl);

  let toastTimer = null;
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  function hasAnySelection(order) {
    return (
      order.mains.length > 0 ||
      order.base !== null ||
      order.sides.length > 0 ||
      order.sauce !== null ||
      order.topping !== null
    );
  }

  function calcTotals(order) {
    if (!hasAnySelection(order)) {
      return { price: 0, kcal: 0 };
    }
    let price = BASE_PRICE;
    let kcal = 0;

    order.mains.forEach((m) => {
      price += Number(m.price || 0);
      kcal += Number(m.kcal || 0);
    });
    if (order.base) {
      price += Number(order.base.price || 0);
      kcal += Number(order.base.kcal || 0);
    }
    order.sides.forEach((s) => {
      price += Number(s.price || 0);
      kcal += Number(s.kcal || 0);
    });
    if (order.sauce) {
      price += Number(order.sauce.price || 0);
      kcal += Number(order.sauce.kcal || 0);
    }
    if (order.topping) {
      price += Number(order.topping.price || 0);
      kcal += Number(order.topping.kcal || 0);
    }
    return { price, kcal };
  }

  function formatOrderText(order) {
    const totals = calcTotals(order);
    const mainsText =
      order.mains.length > 0
        ? order.mains.map((m) => m.name).join(" + ")
        : "不加主菜（基本碗）";
    const baseText = order.base ? order.base.name : "尚未選擇";
    const sidesText =
      order.sides.length > 0
        ? order.sides.map((s) => s.name).join("、")
        : "尚未選擇";
    const sauceText = order.sauce ? order.sauce.name : "尚未選擇";
    const toppingText = order.topping ? order.topping.name : "尚未選擇";

    return [
      "【poke健康餐 訂餐明細】",
      `主菜：${mainsText}`,
      `基底：${baseText}`,
      `配菜(${order.sides.length}/5)：${sidesText}`,
      `醬汁：${sauceText}`,
      `撒料：${toppingText}`,
      `預估總熱量：約 ${totals.kcal} kcal`,
      `預估總金額：$${totals.price}`
    ].join("\n");
  }

  /* -----------------------------------------
     1. 底部跨頁浮動點餐列
     ----------------------------------------- */
  const floatingBar = document.createElement("div");
  floatingBar.className = "floating-cart-bar";
  floatingBar.innerHTML = `
    <div class="container floating-cart-inner">
      <div class="floating-cart-info">
        <span class="floating-cart-stats" id="cart-stats">尚未選擇餐點（基本碗 $129 起）</span>
        <span class="floating-cart-items" id="cart-items-preview">點擊「主菜」或「配菜」卡片即可開始自由搭配</span>
      </div>
      <div class="floating-cart-actions">
        <button type="button" class="btn-cart-clear" id="floating-clear-btn">清空</button>
        <a href="./contact.html" class="btn btn-primary" id="floating-go-order">查看明細 / 訂購</a>
      </div>
    </div>
  `;
  document.body.appendChild(floatingBar);

  function renderAllUI() {
    const totals = calcTotals(currentOrder);
    const statsEl = document.getElementById("cart-stats");
    const previewEl = document.getElementById("cart-items-preview");

    if (hasAnySelection(currentOrder)) {
      statsEl.textContent = `預估金額 $${totals.price} ｜ 總熱量約 ${totals.kcal} kcal`;
      const parts = [];
      if (currentOrder.mains.length > 0) {
        parts.push("主菜：" + currentOrder.mains.map((m) => m.name).join("+"));
      }
      if (currentOrder.base) parts.push("基底：" + currentOrder.base.name);
      if (currentOrder.sides.length > 0) parts.push(`配菜：${currentOrder.sides.length}/5`);
      if (currentOrder.sauce) parts.push("醬汁：" + currentOrder.sauce.name);
      if (currentOrder.topping) parts.push("撒料：" + currentOrder.topping.name);
      previewEl.textContent = parts.join(" ｜ ");
    } else {
      statsEl.textContent = "尚未選擇餐點（基本碗 $129 起）";
      previewEl.textContent = "點擊「主菜」或「配菜」卡片即可開始自由搭配";
    }

    // 同步配菜計數
    const sidesCountEl = document.getElementById("sides-count");
    if (sidesCountEl) {
      sidesCountEl.textContent = String(currentOrder.sides.length);
    }

    // 同步所有可選卡片的選中樣式
    const selectableCards = document.querySelectorAll(".selectable-card");
    selectableCards.forEach((card) => {
      const group = card.dataset.group;
      const name = card.dataset.name;
      let isSelected = false;

      if (group === "mains") {
        isSelected = currentOrder.mains.some((item) => item.name === name);
      } else if (group === "sides") {
        isSelected = currentOrder.sides.some((item) => item.name === name);
      } else if (group === "base") {
        isSelected = currentOrder.base && currentOrder.base.name === name;
      } else if (group === "sauce") {
        isSelected = currentOrder.sauce && currentOrder.sauce.name === name;
      } else if (group === "topping") {
        isSelected = currentOrder.topping && currentOrder.topping.name === name;
      }

      card.classList.toggle("is-selected", Boolean(isSelected));
      card.setAttribute("aria-pressed", String(Boolean(isSelected)));

      const statusBar = card.querySelector(".select-status-bar");
      if (statusBar) {
        statusBar.textContent = isSelected ? "✓ 已加入主菜（點擊取消）" : "點擊加入主菜";
      }
    });

    // 同步訂購頁明細區塊 (contact.html)
    const reviewContent = document.getElementById("order-review-content");
    if (reviewContent) {
      if (!hasAnySelection(currentOrder)) {
        reviewContent.innerHTML =
          '<p class="order-empty-hint">尚未選擇任何餐點，請先前往「主菜」或「配菜」頁面點選想吃的品項！</p>';
      } else {
        const mainsStr =
          currentOrder.mains.length > 0
            ? currentOrder.mains.map((m) => `${m.name} (+$${m.price})`).join("、")
            : "無（純蔬食基本碗）";
        const baseStr = currentOrder.base ? currentOrder.base.name : "尚未選擇";
        const sidesStr =
          currentOrder.sides.length > 0
            ? currentOrder.sides
                .map((s) => (s.price > 0 ? `${s.name} (+$${s.price})` : s.name))
                .join("、")
            : "尚未選擇";
        const sauceStr = currentOrder.sauce ? currentOrder.sauce.name : "尚未選擇";
        const toppingStr = currentOrder.topping ? currentOrder.topping.name : "尚未選擇";

        reviewContent.innerHTML = `
          <ul class="order-review-list">
            <li><strong>主菜：</strong>${mainsStr}</li>
            <li><strong>基底：</strong>${baseStr}</li>
            <li><strong>配菜 (${currentOrder.sides.length}/5)：</strong>${sidesStr}</li>
            <li><strong>醬汁：</strong>${sauceStr}</li>
            <li><strong>撒料：</strong>${toppingStr}</li>
          </ul>
          <div class="order-review-totals">
            <span>💰 預估總金額：$${totals.price}（含基本碗 $129）</span>
            <span>🔥 預估總熱量：約 ${totals.kcal} kcal</span>
          </div>
        `;
      }
    }
  }

  /* -----------------------------------------
     2. 卡片點擊選取事件 (team.html & services.html)
     ----------------------------------------- */
  function handleCardToggle(card) {
    const group = card.dataset.group;
    const item = {
      name: card.dataset.name,
      price: Number(card.dataset.price || 0),
      kcal: Number(card.dataset.kcal || 0)
    };

    if (group === "mains") {
      const idx = currentOrder.mains.findIndex((m) => m.name === item.name);
      if (idx > -1) {
        currentOrder.mains.splice(idx, 1);
        showToast(`已取消「${item.name}」`);
      } else {
        currentOrder.mains.push(item);
        showToast(`已加入主菜「${item.name}」`);
      }
    } else if (group === "sides") {
      const idx = currentOrder.sides.findIndex((s) => s.name === item.name);
      if (idx > -1) {
        currentOrder.sides.splice(idx, 1);
        showToast(`已取消配菜「${item.name}」`);
      } else {
        if (currentOrder.sides.length >= 5) {
          showToast("配菜最多選擇 5 種，請先取消一項再選！");
          return;
        }
        currentOrder.sides.push(item);
        showToast(`已選擇配菜「${item.name}」(${currentOrder.sides.length}/5)`);
      }
    } else if (group === "base" || group === "sauce" || group === "topping") {
      if (currentOrder[group] && currentOrder[group].name === item.name) {
        currentOrder[group] = null;
        showToast(`已取消「${item.name}」`);
      } else {
        currentOrder[group] = item;
        showToast(`已選擇「${item.name}」`);
      }
    }

    saveOrder(currentOrder);
    renderAllUI();
  }

  const selectableCards = document.querySelectorAll(".selectable-card");
  selectableCards.forEach((card) => {
    card.addEventListener("click", () => handleCardToggle(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleCardToggle(card);
      }
    });
  });

  /* -----------------------------------------
     3. 首頁人氣組合一鍵套用 (index.html)
     ----------------------------------------- */
  const presets = {
    "salmon-avocado": {
      mains: [{ name: "挪威生食級鮭魚", price: 75, kcal: 165 }],
      base: { name: "一半飯一半菜", price: 0, kcal: 145 },
      sides: [
        { name: "新鮮酪梨", price: 20, kcal: 80 },
        { name: "毛豆仁", price: 0, kcal: 55 },
        { name: "日式玉子燒", price: 0, kcal: 75 },
        { name: "聖女小番茄", price: 0, kcal: 18 },
        { name: "和風海帶芽", price: 0, kcal: 15 }
      ],
      sauce: { name: "和風柚子油醋", price: 0, kcal: 35 },
      topping: { name: "切絲海苔", price: 0, kcal: 5 }
    },
    "chicken-light": {
      mains: [{ name: "舒肥嫩雞胸", price: 55, kcal: 125 }],
      base: { name: "綜合生菜", price: 0, kcal: 25 },
      sides: [
        { name: "半熟溏心蛋", price: 0, kcal: 70 },
        { name: "鮮甜玉米筍", price: 0, kcal: 20 },
        { name: "毛豆仁", price: 0, kcal: 55 },
        { name: "聖女小番茄", price: 0, kcal: 18 },
        { name: "冰鎮紫洋蔥", price: 0, kcal: 12 }
      ],
      sauce: { name: "特調胡麻優格", price: 0, kcal: 65 },
      topping: { name: "切絲海苔", price: 0, kcal: 5 }
    },
    "beef-shrimp": {
      mains: [
        { name: "炙燒板腱牛", price: 85, kcal: 175 },
        { name: "蒜香鮮蝦", price: 65, kcal: 105 }
      ],
      base: { name: "台灣糙米飯", price: 0, kcal: 230 },
      sides: [
        { name: "新鮮酪梨", price: 20, kcal: 80 },
        { name: "日式玉子燒", price: 0, kcal: 75 },
        { name: "鮮甜玉米筍", price: 0, kcal: 20 },
        { name: "和風海帶芽", price: 0, kcal: 15 },
        { name: "毛豆仁", price: 0, kcal: 55 }
      ],
      sauce: { name: "經典夏威夷醬油", price: 0, kcal: 45 },
      topping: { name: "焙煎白芝麻", price: 0, kcal: 25 }
    }
  };

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.preset;
      if (presets[key]) {
        currentOrder = JSON.parse(JSON.stringify(presets[key]));
        saveOrder(currentOrder);
        renderAllUI();
        showToast("已套用推薦組合！可至下方查看明細或繼續微調");
      }
    });
  });

  /* -----------------------------------------
     4. 清空與複製明細按鈕
     ----------------------------------------- */
  function clearOrder() {
    currentOrder = getDefaultOrder();
    saveOrder(currentOrder);
    renderAllUI();
    showToast("已清空餐點選擇");
  }

  const floatingClearBtn = document.getElementById("floating-clear-btn");
  if (floatingClearBtn) {
    floatingClearBtn.addEventListener("click", clearOrder);
  }

  const reviewClearBtn = document.getElementById("review-clear-btn");
  if (reviewClearBtn) {
    reviewClearBtn.addEventListener("click", clearOrder);
  }

  const copyOrderBtn = document.getElementById("copy-order-btn");
  if (copyOrderBtn) {
    copyOrderBtn.addEventListener("click", () => {
      if (!hasAnySelection(currentOrder)) {
        showToast("尚未選擇餐點，請先挑選主菜或配菜");
        return;
      }
      const text = formatOrderText(currentOrder);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          () => showToast("已複製點餐明細！可直接到 LINE 貼上"),
          () => showToast("複製失敗，請手動截圖傳至 LINE")
        );
      } else {
        showToast("已準備好明細，請直接透過 LINE 訂購");
      }
    });
  }

  /* -----------------------------------------
     5. 手機版漢堡選單切換 (全站共用)
     ----------------------------------------- */
  const menuToggle = document.querySelector(".menu-toggle");
  const siteNav = document.querySelector("#primary-nav");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      siteNav.classList.toggle("is-open", !isExpanded);
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("is-open");
      });
    });
  }

  /* -----------------------------------------
     6. 主菜頁分類篩選 (team.html)
     ----------------------------------------- */
  const filterButtons = document.querySelectorAll(".filter-btn");
  const dishCards = document.querySelectorAll(".dish-card");

  if (filterButtons.length > 0 && dishCards.length > 0) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedFilter = button.dataset.filter;
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");

        dishCards.forEach((card) => {
          const cardCategory = card.dataset.category;
          const shouldShow =
            selectedFilter === "all" || cardCategory === selectedFilter;
          card.classList.toggle("is-hidden", !shouldShow);
        });
      });
    });
  }

  /* -----------------------------------------
     7. 訂購頁 FAQ 手風琴 (contact.html)
     ----------------------------------------- */
  const faqQuestions = document.querySelectorAll(".faq-question");

  if (faqQuestions.length > 0) {
    faqQuestions.forEach((questionBtn) => {
      questionBtn.addEventListener("click", () => {
        const isExpanded =
          questionBtn.getAttribute("aria-expanded") === "true";
        const answerPanel = questionBtn.nextElementSibling;
        if (!answerPanel) return;

        questionBtn.setAttribute("aria-expanded", String(!isExpanded));
        answerPanel.hidden = isExpanded;
      });
    });
  }

  // 初始化畫面
  renderAllUI();
});
