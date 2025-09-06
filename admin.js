const ORDERS_KEY = 'cafeteria_orders';

function loadOrders(){
  return JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
}

function saveOrders(list){
  localStorage.setItem(ORDERS_KEY, JSON.stringify(list));
}

function formatPrice(v){ return Number(v).toFixed(2) + ' ر.س'; }

function setStatus(order, status){
  order.status = status;
  render();
}

function exportCSV(){
  const orders = loadOrders();
  if(orders.length === 0){ alert('لا توجد طلبات.'); return; }
  const rows = [
    ['order_id','student_name','student_class','status','created_at','item_id','item_name','qty','price','line_total','order_total']
  ];
  for(const o of orders){
    for(const it of o.items){
      const line = (it.qty * it.price).toFixed(2);
      rows.push([o.id, o.studentName, o.studentClass, o.status, o.createdAt, it.id, it.name, it.qty, it.price, line, o.total.toFixed(2)]);
    }
  }
  const csv = rows.map(r => r.map(String).map(v => `"${v.replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'orders.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function render(){
  const container = document.getElementById('orders');
  const statusFilter = document.getElementById('statusFilter').value;
  const orders = loadOrders().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  container.innerHTML = '';

  const filtered = orders.filter(o => statusFilter === 'all' ? true : o.status === statusFilter);

  if(filtered.length === 0){
    container.innerHTML = '<p>لا توجد طلبات.</p>';
    return;
  }

  const tpl = document.getElementById('orderCardTpl');

  for(const o of filtered){
    const node = tpl.content.cloneNode(true);
    node.querySelector('.oid').textContent = o.id;
    node.querySelector('.sname').textContent = o.studentName || '—';
    node.querySelector('.sclass').textContent = o.studentClass || '—';
    node.querySelector('.time').textContent = new Date(o.createdAt).toLocaleString('ar-SA');
    node.querySelector('.total').textContent = o.total.toFixed(2);

    const list = node.querySelector('.order-items');
    for(const it of o.items){
      const li = document.createElement('li');
      const line = (it.qty * it.price).toFixed(2);
      li.innerHTML = `<span>${it.name} × ${it.qty}</span><span>${line} ر.س</span>`;
      list.appendChild(li);
    }

    const badge = node.querySelector('.status-badge');
    badge.textContent = (
      o.status === 'pending' ? 'قيد التحضير' :
      o.status === 'ready'   ? 'جاهز للاستلام' :
      o.status === 'completed' ? 'مكتمل' : 'غير معروف'
    );

    const actions = node.querySelector('.actions');
    actions.querySelector('[data-action="to-pending"]').addEventListener('click', () => {
      o.status = 'pending'; saveOrders(orders); render();
    });
    actions.querySelector('[data-action="to-ready"]').addEventListener('click', () => {
      o.status = 'ready'; saveOrders(orders); render();
    });
    actions.querySelector('[data-action="to-completed"]').addEventListener('click', () => {
      o.status = 'completed'; saveOrders(orders); render();
    });

    container.appendChild(node);
  }
}

document.getElementById('statusFilter').addEventListener('change', render);
document.getElementById('exportCsv').addEventListener('click', exportCSV);
document.getElementById('clearOrders').addEventListener('click', () => {
  if(confirm('مسح كل الطلبات؟ هذا الإجراء للتجربة فقط.')){
    localStorage.removeItem(ORDERS_KEY);
    render();
  }
});

render();
