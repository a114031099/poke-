# 工程實作計畫書 (Implementation Plan)：poke健康餐 形象官網

## 1. 實作目標與架構原則
本計畫書依據 `PRD.md` 制定，旨在以**純淨、零依賴的標準前端技術（HTML5 + CSS3 + Vanilla JS）**完成 4 頁面響應式形象官網。開發過程嚴格禁止導入任何前端框架或建置工具（如 React、Vue、Vite、Tailwind、Bootstrap 等）。

---

## 2. 專案檔案結構規劃

```text
/poke-website
├── index.html          # 首頁：Hero、品牌特色、人氣 Top 3、點餐 3 步驟
├── team.html           # 主菜頁：計價說明、生熟食 JS 篩選器、主菜卡片網格
├── services.html       # 配菜頁：基底/配菜/醬汁/撒料 4 大類、熱量搭配建議
├── contact.html        # 訂購頁：LINE CTA 與 QR Code、營運資訊、FAQ 手風琴
├── style.css           # 全站共用樣式表（Reset、:root 變數、元件、RWD）
├── script.js           # 全站共用原生 JS（漢堡選單、主菜篩選、FAQ 手風琴）
└── images/             # 靜態圖片資源（可使用 Unsplash 佔位或本地實拍圖）
```

---

## 3. 分階段實作步驟 (Phased Execution)

### Phase 1：共用基礎建設 (`style.css` & 共用版型骨架)
1. **建立 `style.css` 設計系統**：
   * 定義 `:root` 色票變數（`--color-primary: #2E7D5B`、`--color-accent: #FF7A59`、`--color-bg: #FAF7F2` 等）、圓角、陰影與字體。
   * 撰寫 CSS Reset（`box-sizing: border-box`、`img { max-width: 100%; display: block; }`）。
2. **實作共用佈局元件**：
   * `.container`：最大寬度 `1200px` 置中，左右留白 `20px`。
   * `header` / `nav`：使用 Flexbox 實作 Logo 與導覽連結左右對齊；加入 `.active` 樣式與手機版 `.menu-toggle` 漢堡按鈕。
   * `.btn-primary`（鮭魚橘 LINE CTA）與 `.btn-secondary`（外框次要按鈕）。
   * `.card` 通用卡片樣式、`.badge` 標籤樣式（區分生食／熟食／低卡／全素）。
   * `footer`：版權宣告、快速導覽連結與 LINE 訂餐按鈕。
3. **實作 RWD 響應式斷點**：
   * 預設桌機版：`grid-template-columns: repeat(3, 1fr)`。
   * `@media (max-width: 1023px)`：平板版切換為 `repeat(2, 1fr)`。
   * `@media (max-width: 767px)`：手機版強制單欄 `1fr`、顯示漢堡按鈕、導覽列改為垂直展開抽屜、CTA 按鈕設為 `width: 100%`。

---

### Phase 2：4 個 HTML5 語意化頁面建置
所有頁面 `<head>` 皆需包含正確的 `viewport` 設定、`Noto Sans TC` 字體連結，以及 `<link rel="stylesheet" href="./style.css">`，並於 `</body>` 前載入 `<script src="./script.js" defer></script>`。

1. **`index.html`（首頁）**：
   * `<header>`：`./index.html` 標記 `class="active" aria-current="page"`。
   * `<section class="hero">`：左文右圖（手機版上圖下文），包含唯一 `<h1>`、副標、主 CTA（LINE 訂餐）與次 CTA（瀏覽主菜）。
   * `<section class="features">`：3 欄 Grid 呈現「每日鮮魚直送」、「嫩口舒肥熟食」、「透明熱量標示」。
   * `<section class="popular-bowls">`：3 張人氣推薦碗卡片，清楚標示價格與總熱量（kcal）。
   * `<section class="steps">`：3 步驟點餐流程視覺引導。
2. **`team.html`（主菜）**：
   * `<header>`：`./team.html` 標記 `class="active" aria-current="page"`。
   * `<section class="pricing-banner">`：置頂說明基本碗價位與主菜加購規則。
   * `<div class="filter-bar">`：3 顆篩選按鈕（`data-filter="all"`、`data-filter="raw"`、`data-filter="cooked"`）。
   * `<section class="menu-grid">`：至少 6 張主菜 `<article class="card" data-category="raw|cooked">` 卡片（如：挪威生食級鮭魚、黃鰭生食級鮪魚、蒜香舒肥雞胸、炙燒板腱牛、鮮甜水煮白蝦、香煎嫩豆腐），標示價格、熱量、蛋白質與過敏原。
3. **`services.html`（配菜）**：
   * `<header>`：`./services.html` 標記 `class="active" aria-current="page"`。
   * 依序建立 4 個語意化 `<section>`：`基底 (Base)`、`精選配菜 (Sides)`、`獨家低卡醬汁 (Sauce)`、`風味撒料 (Toppings)`。
   * 每項食材使用精簡卡片呈現名稱、熱量 (`kcal`) 與飲食標籤（如：全素、低卡、含堅果）。
   * 頁尾前加入 `<section class="combo-guide">`：提供「減脂輕盈組 (<450 kcal)」與「飽足均衡組 (~580 kcal)」參考範例。
4. **`contact.html`（訂購方式）**：
   * `<header>`：`./contact.html` 標記 `class="active" aria-current="page"`。
   * `<section class="order-hero">`：大尺寸 LINE 訂餐 CTA 按鈕（`target="_blank" rel="noopener noreferrer"`）與 QR Code 區塊。
   * `<section class="store-info">`：2 欄 Grid 呈現營業時間、地址、自取等待時間、外送免運門檻與付款方式。
   * `<section class="faq">`：4～5 題常見問題手風琴結構（`.faq-item`、`.faq-question`、`.faq-answer`）。

---

### Phase 3：原生 JavaScript 互動實作 (`script.js`)
所有程式碼包覆於 `document.addEventListener('DOMContentLoaded', () => { ... })` 中，並確保各模組具備防呆判斷：

1. **模組 A：手機版漢堡選單**
   * 選取 `.menu-toggle` 與 `.nav-links`。
   * 點擊時切換 `.nav-links.is-open`，並同步切換 `aria-expanded="true" / "false"`。
2. **模組 B：主菜頁生熟食篩選 (`team.html`)**
   * 檢查 `.filter-btn` 是否存在。
   * 點擊按鈕時更新 `.active` 樣式，遍歷 `.menu-card`，比對 `dataset.category` 與按鈕的 `dataset.filter`，決定顯示或加上 `.is-hidden`（`display: none`）。
3. **模組 C：訂購頁 FAQ 手風琴 (`contact.html`)**
   * 檢查 `.faq-question` 是否存在。
   * 點擊問題按鈕時切換對應 `.faq-item.is-open`，並更新 `aria-expanded` 屬性。

---

## 4. 驗收與品質檢查清單 (QA Checklist)

* [ ] **架構護欄檢查**：確認專案中無任何 `package.json`、CDN 框架連結（Tailwind/Bootstrap/jQuery/Vue/React）。
* [ ] **導覽路徑檢查**：於 4 個頁面間互相點擊導覽列，確認相對路徑 `./index.html`、`./team.html`、`./services.html`、`./contact.html` 皆正常跳轉且 `active` 狀態正確。
* [ ] **RWD 斷點檢查**：使用瀏覽器 DevTools 測試 `1440px`（桌機 3 欄）、`820px`（平板 2 欄）、`375px`（手機強制單欄＋漢堡選單＋滿版按鈕），確認無水平捲軸溢出 (`overflow-x`)。
* [ ] **JS 無報錯檢查**：開啟 Console 依序瀏覽 4 個頁面並操作篩選器、漢堡選單與 FAQ，確認全程 0 Error。
* [ ] **轉換目標檢查**：確認全站所有「LINE 立即訂餐」按鈕皆具備醒目鮭魚橘配色且正確設定 `target="_blank" rel="noopener noreferrer"`。