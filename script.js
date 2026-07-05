const products = [
  {
    id: "p001",
    name: "再製帆布托特包",
    price: 880,
    status: "販售中",
    intro: "使用展覽剩餘布料與再製材料製作，適合作為日常外出包。",
    material: "再製帆布、棉繩、回收標籤",
    artist: "行動美術館商品組",
    shipping: "付款完成後 7–10 個工作天出貨",
    variants: ["自然白", "深灰", "限量編號款"],
  },
  {
    id: "p002",
    name: "展板再製鑰匙圈",
    price: 320,
    status: "預購中",
    intro: "由展覽撤展後的材料重新切割製作，每件紋理略有差異。",
    material: "再製壓克力、金屬扣件",
    artist: "合作創作者 A",
    shipping: "預購結束後統一製作與出貨",
    variants: ["透明", "霧面", "混色隨機"],
  },
  {
    id: "p003",
    name: "藝術家聯名短袖",
    price: 1280,
    status: "即將推出",
    intro: "以行動美術館展覽概念延伸的聯名服飾。",
    material: "棉質布料、網版印刷",
    artist: "合作創作者 B",
    shipping: "尚未開放購買",
    variants: ["S", "M", "L", "XL"],
  },
  {
    id: "p004",
    name: "限量展覽海報組",
    price: 600,
    status: "已售完",
    intro: "收錄展覽主視覺與延伸文字的海報組。",
    material: "美術紙、環保墨水",
    artist: "合作創作者 C",
    shipping: "已售完，暫不補貨",
    variants: ["A2 海報組"],
  }
];

let currentProduct = products[0];
let cart = [];
let createdOrder = null;

const pages = ["home", "browse", "product", "cart", "checkout", "confirm", "payment", "complete", "lookup", "orderDetail", "empty"];

function go(page) {
  pages.forEach(id => document.getElementById(id).classList.remove("active"));
  document.getElementById(page).classList.add("active");
  if (page === "browse") renderProducts();
  if (page === "cart") renderCart();
  if (page === "confirm") renderConfirm();
  if (page === "payment") renderPayment();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function money(num) {
  return "NT$ " + num.toLocaleString("zh-TW");
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function updateCartCount() {
  document.getElementById("cartCount").textContent = cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderProducts() {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = products.map(p => `
    <article class="product-card ${p.status === "已售完" ? "soldout" : ""}" onclick="openProduct('${p.id}')">
      <div class="product-img">商品圖片位置<br>${p.name}</div>
      <div class="product-meta">
        <h2>${p.name}</h2>
        <div class="price">${money(p.price)}</div>
        <span class="status">${p.status}</span>
      </div>
    </article>
  `).join("");
}

function openProduct(id) {
  currentProduct = products.find(p => p.id === id);
  document.getElementById("detailImage").innerHTML = `商品圖片位置<br>${currentProduct.name}`;
  document.getElementById("detailName").textContent = currentProduct.name;
  document.getElementById("detailPrice").textContent = money(currentProduct.price);
  document.getElementById("detailIntro").textContent = currentProduct.intro;
  document.getElementById("detailStatus").textContent = currentProduct.status;
  document.getElementById("detailMaterial").textContent = currentProduct.material;
  document.getElementById("detailArtist").textContent = currentProduct.artist;
  document.getElementById("detailShipping").textContent = currentProduct.shipping;
  document.getElementById("variantSelect").innerHTML = currentProduct.variants.map(v => `<option>${v}</option>`).join("");
  document.getElementById("qtyInput").value = 1;
  document.getElementById("productNotice").textContent = currentProduct.status === "已售完"
    ? "此商品目前已售完，按鈕可在正式版本中停用。"
    : "請選擇規格與數量。";
  go("product");
}

function addCurrentToCart() {
  const qty = Math.max(1, Number(document.getElementById("qtyInput").value || 1));
  const variant = document.getElementById("variantSelect").value;
  const notice = document.getElementById("productNotice");

  if (currentProduct.status === "已售完" || currentProduct.status === "即將推出") {
    notice.textContent = "此狀態下不可加入購物車：商品尚未開放或已售完。";
    return;
  }

  const existing = cart.find(item => item.id === currentProduct.id && item.variant === variant);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: currentProduct.id,
      name: currentProduct.name,
      price: currentProduct.price,
      variant,
      qty
    });
  }

  updateCartCount();
  notice.textContent = "已加入購物車。";
}

function buyNow() {
  addCurrentToCart();
  if (currentProduct.status === "販售中" || currentProduct.status === "預購中") {
    go("cart");
  }
}

function renderCart() {
  const root = document.getElementById("cartContent");

  if (cart.length === 0) {
    root.innerHTML = `
      <div class="panel hero">
        <h1>購物車目前沒有商品</h1>
        <p>這是空狀態示範，設計時需要保留明確返回入口。</p>
        <button class="primary" onclick="go('browse')">返回商品瀏覽</button>
      </div>
    `;
    return;
  }

  const items = cart.map((item, i) => `
    <div class="cart-row">
      <div class="cart-thumb">圖片</div>
      <div>
        <h2>${item.name}</h2>
        <p>規格：${item.variant}</p>
        <p>單價：${money(item.price)}｜小計：${money(item.price * item.qty)}</p>
      </div>
      <div class="cart-controls">
        <button onclick="changeQty(${i}, -1)">－</button>
        <b>${item.qty}</b>
        <button onclick="changeQty(${i}, 1)">＋</button>
        <button onclick="removeItem(${i})">刪除</button>
      </div>
    </div>
  `).join("");

  root.innerHTML = `
    ${items}
    <div class="panel summary">
      <div class="summary-row"><span>商品總額</span><b>${money(cartTotal())}</b></div>
      <div class="summary-row"><span>運費</span><b>${money(80)}</b></div>
      <div class="summary-row total"><span>訂單總額</span><b>${money(cartTotal() + 80)}</b></div>
      <div class="actions">
        <button onclick="go('browse')">繼續購物</button>
        <button class="primary" onclick="go('checkout')">前往結帳</button>
      </div>
    </div>
  `;
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) cart.splice(index, 1);
  updateCartCount();
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  updateCartCount();
  renderCart();
}

function getCheckoutData() {
  return {
    buyerName: document.getElementById("buyerName").value.trim(),
    buyerPhone: document.getElementById("buyerPhone").value.trim(),
    buyerEmail: document.getElementById("buyerEmail").value.trim(),
    receiverName: document.getElementById("receiverName").value.trim(),
    receiverPhone: document.getElementById("receiverPhone").value.trim(),
    address: document.getElementById("address").value.trim(),
    shippingMethod: document.getElementById("shippingMethod").value,
    paymentMethod: document.getElementById("paymentMethod").value,
    invoice: document.getElementById("invoice").value.trim(),
    note: document.getElementById("note").value.trim()
  };
}

function validateCheckout() {
  const data = getCheckoutData();
  const error = document.getElementById("checkoutError");
  const required = ["buyerName", "buyerPhone", "buyerEmail", "receiverName", "receiverPhone", "address"];

  const missing = required.filter(k => !data[k]);
  if (missing.length) {
    error.textContent = "請確認必填資料是否完整。";
    error.classList.remove("hidden");
    return;
  }
  if (!data.buyerEmail.includes("@")) {
    error.textContent = "Email 格式錯誤。";
    error.classList.remove("hidden");
    return;
  }
  error.classList.add("hidden");
  go("confirm");
}

function renderConfirm() {
  const data = getCheckoutData();
  document.getElementById("confirmItems").innerHTML = cart.map(item => `
    <div class="summary-row"><span>${item.name}｜${item.variant} × ${item.qty}</span><b>${money(item.price * item.qty)}</b></div>
  `).join("") + `
    <div class="summary-row"><span>運費</span><b>${money(80)}</b></div>
    <div class="summary-row total"><span>總額</span><b>${money(cartTotal() + 80)}</b></div>
  `;

  document.getElementById("confirmInfo").innerHTML = `
    <div><b>購買者</b><span>${data.buyerName}</span></div>
    <div><b>手機</b><span>${data.buyerPhone}</span></div>
    <div><b>Email</b><span>${data.buyerEmail}</span></div>
    <div><b>收件人</b><span>${data.receiverName}</span></div>
    <div><b>地址</b><span>${data.address}</span></div>
    <div><b>配送方式</b><span>${data.shippingMethod}</span></div>
    <div><b>付款方式</b><span>${data.paymentMethod}</span></div>
    <div><b>發票</b><span>${data.invoice || "未填寫"}</span></div>
  `;
}

function renderPayment() {
  const data = getCheckoutData();
  document.getElementById("payMethodText").textContent = data.paymentMethod;
  document.getElementById("payTotalText").textContent = money(cartTotal() + 80);
  document.getElementById("payStatus").textContent = "尚未付款";
  document.getElementById("paymentNotice").textContent = "請點擊付款成功或失敗，確認不同狀態下頁面如何呈現。";
}

function simulatePaymentFail() {
  document.getElementById("payStatus").textContent = "付款失敗";
  document.getElementById("paymentNotice").textContent = "付款失敗狀態：正式版本需提供重新付款與聯絡客服入口。";
}

function completeOrder() {
  const data = getCheckoutData();
  const orderNo = "WOTM" + new Date().getFullYear() + String(Math.floor(Math.random() * 900000 + 100000));
  createdOrder = {
    orderNo,
    date: new Date().toLocaleDateString("zh-TW"),
    items: [...cart],
    total: cartTotal() + 80,
    paymentStatus: "已付款",
    shippingStatus: "商品準備中",
    data
  };
  document.getElementById("completedOrderNo").textContent = orderNo;
  cart = [];
  updateCartCount();
  go("complete");
}

function openCreatedOrder() {
  renderOrderDetail(createdOrder || demoOrder());
  go("orderDetail");
}

function demoOrder() {
  return {
    orderNo: "WOTM20260704001",
    date: "2026/7/4",
    items: [{ name: "再製帆布托特包", variant: "自然白", qty: 1, price: 880 }],
    total: 960,
    paymentStatus: "已付款",
    shippingStatus: "已出貨",
    data: {
      buyerName: "王小明",
      buyerPhone: "0912345678",
      buyerEmail: "test@example.com",
      receiverName: "王小明",
      receiverPhone: "0912345678",
      address: "新北市板橋區範例路 100 號",
      shippingMethod: "宅配",
      paymentMethod: "信用卡"
    }
  };
}

function lookupOrder() {
  const orderNo = document.getElementById("lookupOrderNo").value.trim();
  const key = document.getElementById("lookupKey").value.trim();
  const error = document.getElementById("lookupError");

  if (!orderNo || !key) {
    error.textContent = "請輸入訂單編號與手機或 Email。";
    error.classList.remove("hidden");
    return;
  }

  error.classList.add("hidden");
  renderOrderDetail(createdOrder || demoOrder());
  go("orderDetail");
}

function showLookupFail() {
  const error = document.getElementById("lookupError");
  error.textContent = "查無此訂單，請確認訂單編號與手機或 Email 是否正確。";
  error.classList.remove("hidden");
}

function renderOrderDetail(order) {
  const steps = ["訂單已成立", "等待付款", "已付款", "商品準備中", "已出貨", "配送中", "已送達", "訂單完成"];
  const currentIndex = order.shippingStatus === "已出貨" ? 4 : 3;

  document.getElementById("orderTimeline").innerHTML = steps.map((step, i) => `
    <div class="timeline-step ${i < currentIndex ? "done" : ""} ${i === currentIndex ? "current" : ""}">
      <div class="timeline-dot"></div>
      <div>
        <b>${step}</b>
        <p>${i === currentIndex ? "目前進度" : i < currentIndex ? "已完成" : "尚未完成"}</p>
      </div>
    </div>
  `).join("");

  const itemText = order.items.map(item => `${item.name}｜${item.variant} × ${item.qty}`).join("<br>");
  document.getElementById("orderInfo").innerHTML = `
    <div><b>訂單編號</b><span>${order.orderNo}</span></div>
    <div><b>下單日期</b><span>${order.date}</span></div>
    <div><b>商品內容</b><span>${itemText}</span></div>
    <div><b>訂單總額</b><span>${money(order.total)}</span></div>
    <div><b>付款方式</b><span>${order.data.paymentMethod}</span></div>
    <div><b>付款狀態</b><span>${order.paymentStatus}</span></div>
    <div><b>配送方式</b><span>${order.data.shippingMethod}</span></div>
    <div><b>配送狀態</b><span>${order.shippingStatus}</span></div>
    <div><b>收件資料</b><span>${order.data.receiverName}<br>${order.data.address}</span></div>
    <div><b>物流公司</b><span>範例物流</span></div>
    <div><b>物流編號</b><span>WOTM-TRACK-0001</span></div>
  `;

  const showPay = order.paymentStatus !== "已付款";
  const showLogistics = order.shippingStatus === "已出貨" || order.shippingStatus === "配送中";
  document.getElementById("orderActions").innerHTML = `
    ${showPay ? '<button class="primary" onclick="go(\'payment\')">前往付款</button>' : ''}
    ${showLogistics ? '<button onclick="alert(\'正式版本可連到物流查詢頁\')">查看物流</button>' : ''}
    <button onclick="alert('正式版本可連到客服表單或 LINE')">聯絡客服</button>
    <button onclick="go('lookup')">返回訂單查詢</button>
  `;
}

renderProducts();
updateCartCount();
