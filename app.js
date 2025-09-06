// ===== بيانات أولية (يمكن تعديلها بسهولة) =====
const MENU = [
  { id: "F402", name: "مناقيش زعتر", price: 3, calories: 280, cat: "مخبوزات", tags: ["light"], img: " images/manaqeesh.jpeg" },
  { id: "F101", name: "فطائر تونة", price: 3, calories: 250, cat: "فطائر", tags: ["healthy","light"], img: "images/ftaer.jpg.jpeg" },
  { id: "F102", name: "ساندويتش جبن حلومي", price: 2, calories: 300, cat: "سندويتشات", tags: ["light"], img: "images/haloome.jpg.jpeg" },
  { id: "F401", name: "ميني بيتزا", price: 5, calories: 320, cat: "مخبوزات", tags: [], img: "images/peetza.jpg.jpeg" },
  { id: "F103", name: "ساندويتش بيض بالجبن", price: 3, calories: 310, cat: "سندويتشات", tags: ["light"], img: "images/egg.jpg.jpeg" },
  { id: "F201", name: "سلطة خضراء", price: 6, calories: 180, cat: "سلطات", tags: ["healthy"], img: "images/salad green.jpg.jpeg" },
  { id: "F202", name: "سلطة سيزر", price: 7, calories: 220, cat: "سلطات", tags: ["healthy"], img: "images/Caesar Salad.jpg.jpeg" },
  { id: "F501", name: "كيكة تمر", price: 4, calories: 350, cat: "حلويات", tags: ["sweet"], img: "images/kaekh tamr.jpg.jpeg" },
  { id: "F502", name: "تيراميسو", price: 7, calories: 380, cat: "حلويات", tags: ["sweet"], img: "images/terameeso.jpg.jpeg" },
  { id: "F301", name: "عصير برتقال طبيعي", price: 2, calories: 110, cat: "مشروبات باردة", tags: ["healthy","no_sugar"], img: "images/asseer.jpg.jpeg" },
  { id: "F302", name: "مشروب حليب بالشوكولا", price: 3, calories: 210, cat: "مشروبات باردة", tags: ["healthy","no_sugar"], img: "images/choclet.jpg.jpeg" },
  { id: "F601", name: "شاي", price: 3, calories: 5, cat: "مشروبات ساخنة", tags: ["light"], img: "images/tea.jpg.jpeg" },
  { id: "F602", name:"💚قهوة سعودية", price: 4, calories: 15, cat: "مشروبات ساخنة", tags: ["light"], img: "images/coffe saudi.jpg.jpeg" }

];
const CURRENCY = "ر.س";

// ===== عناصر DOM =====
const menuList = document.getElementById('menuList');
const categoryFilter = document.getElementById('categoryFilter');
const healthFilter = document.getElementById('healthFilter');
const searchInput = document.getElementById('search');

const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCart');
const placeOrderBtn = document.getElementById('placeOrder');

const studentNameEl = document.getElementById('studentName');
const studentClassEl = document.getElementById('studentClass');

const orderDialog = document.getElementById('orderDialog');
const orderIdText = document.getElementById('orderIdText');

// ===== سلة الطلب =====
let CART = {}; // key: item.id -> {qty, item}

function formatPrice(v){ return Number(v).toFixed(2); }

function buildCategoryOptions(){
  const cats = Array.from(new Set(MENU.map(m => m.cat)));
  categoryFilter.innerHTML = '<option value="all">كل الأصناف</option>' + 
    cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

function passesHealthFilter(item){
  const hf = healthFilter.value;
  if(hf === 'all') return true;
  return item.tags.includes(hf);
}

function renderMenu(){
  const q = searchInput.value.trim();
  const cat = categoryFilter.value;
  menuList.innerHTML = '';
  const filtered = MENU.filter(item => {
    const matchesCat = (cat === 'all' || item.cat === cat);
    const matchesHealth = passesHealthFilter(item);
    const matchesQuery = q === '' || item.name.includes(q);
    return matchesCat && matchesHealth && matchesQuery;
  });

  if(filtered.length === 0){
    menuList.innerHTML = '<p>لا توجد نتائج مطابقه.</p>';
    return;
  }

  for(const item of filtered){
    const el = document.createElement('div');
    el.className = 'item';
  el.innerHTML = `
  <img src="${item.img}" alt="${item.name}" class="item-img" />
  <div class="title">${item.name}</div>
  <div class="meta">${item.cat} • ${item.calories} سعرة</div>
  <div class="price">${formatPrice(item.price)} ${CURRENCY}</div>
  <button class="primary" data-id="${item.id}">إضافة للسلة</button>
`;

    
    el.querySelector('button').addEventListener('click', () => addToCart(item.id));
    menuList.appendChild(el);
  }
}

function addToCart(id){
  const item = MENU.find(m => m.id === id);
  if(!item) return;
  if(!CART[id]) CART[id] = { qty: 0, item };
  CART[id].qty += 1;
  renderCart();
}

function changeQty(id, delta){
  if(!CART[id]) return;
  CART[id].qty += delta;
  if(CART[id].qty <= 0) delete CART[id];
  renderCart();
}

function renderCart(){
  cartItemsEl.innerHTML = '';
  let total = 0;
  const ids = Object.keys(CART);
  if(ids.length === 0){
    cartItemsEl.innerHTML = '<p>السلة فارغة.</p>';
    cartTotalEl.textContent = '0';
    return;
  }
  for(const id of ids){
    const { item, qty } = CART[id];
    const line = item.price * qty;
    total += line;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>${item.name} × ${qty}</div>
      <div class="qty">
        <button class="secondary" data-action="dec">−</button>
        <button class="primary" data-action="inc">+</button>
        <div class="line">${formatPrice(line)} ${CURRENCY}</div>
      </div>
    `;
    row.querySelector('[data-action="dec"]').addEventListener('click', () => changeQty(id, -1));
    row.querySelector('[data-action="inc"]').addEventListener('click', () => changeQty(id, +1));
    cartItemsEl.appendChild(row);
  }
  cartTotalEl.textContent = formatPrice(total);
}

function clearCart(){
  CART = {};
  renderCart();
}

function shortId(){
  // مثال بسيط لتوليد رقم طلب قصير
  const t = Date.now().toString(36).toUpperCase().slice(-6);
  const r = Math.random().toString(36).toUpperCase().slice(2,4);
  return `${t}-${r}`;
}

function placeOrder(){
  const sname = studentNameEl.value.trim();
  const sclass = studentClassEl.value.trim();
  if(!sname || !sclass){
    alert('فضلاً أدخل الاسم والصف.');
    return;
  }
  if(Object.keys(CART).length === 0){
    alert('السلة فارغة.');
    return;
  }
  // إنشاء الطلب
  const items = Object.values(CART).map(({item, qty}) => ({
    id: item.id, name: item.name, price: item.price, qty
  }));
  const total = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const order = {
    id: shortId(),
    studentName: sname,
    studentClass: sclass,
    items,
    total,
    status: 'pending', // pending -> ready -> completed
    createdAt: new Date().toISOString()
  };
  // حفظ في LocalStorage
  const key = 'cafeteria_orders';
  const all = JSON.parse(localStorage.getItem(key) || '[]');
  all.push(order);
  localStorage.setItem(key, JSON.stringify(all));

  // عرض رقم الطلب
  orderIdText.textContent = order.id;
  orderDialog.showModal();

  // تفريغ السلة
  clearCart();
}

function restoreStudent(){
  const s = JSON.parse(localStorage.getItem('last_student') || '{}');
  if(s.name) studentNameEl.value = s.name;
  if(s.cls) studentClassEl.value = s.cls;
}

function persistStudent(){
  const obj = { name: studentNameEl.value.trim(), cls: studentClassEl.value.trim() };
  localStorage.setItem('last_student', JSON.stringify(obj));
}

// ===== أحداث =====
buildCategoryOptions();
renderMenu();
renderCart();
restoreStudent();

searchInput.addEventListener('input', renderMenu);
categoryFilter.addEventListener('change', renderMenu);
healthFilter.addEventListener('change', renderMenu);
clearCartBtn.addEventListener('click', clearCart);
placeOrderBtn.addEventListener('click', placeOrder);
studentNameEl.addEventListener('change', persistStudent);
studentClassEl.addEventListener('change', persistStudent);
