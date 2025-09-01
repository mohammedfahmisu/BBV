/*************************************************
 * MicroPOS — Modern Edition (LocalStorage)
 * CRUD + Reports + Backup + Basic Stock Linking
 *************************************************/
const S = {
  get: (k, def=[]) => {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : def;
  },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
  del: (k) => localStorage.removeItem(k),
};

// ===== Auth =====
function login(e){e.preventDefault();
  const u=document.getElementById('username').value.trim();
  const p=document.getElementById('password').value;
  if(u==='admin'&&p==='admin123'){S.set('sessionUser',{user:u,role:'مدير'});location='index.html';}
  else showToast("❌ اسم المستخدم أو كلمة المرور غير صحيحة");
}
function requireAuth(){if(!localStorage.getItem('sessionUser')) location='login.html';}
function logout(){S.del('sessionUser');location='login.html';}

// ===== UI helpers =====
function showToast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200);}
function today(){return new Date().toLocaleDateString('ar-EG');}
function qs(s){return document.querySelector(s)}
function val(s){const el=qs(s); return el?el.value:''}
function tr(tbody, cells){ const tr=document.createElement('tr'); tr.innerHTML=cells.map(td=>`<td>${td}</td>`).join(''); tbody.appendChild(tr); }
function btns(arr){
  return arr.map(([label,fn,type])=>{
    const id='b'+Math.random().toString(36).slice(2);
    setTimeout(()=>{const el=document.getElementById(id); if(el) el.onclick=fn;},0);
    return `<button id="${id}" class="btn ${type||''}">${label}</button>`;
  }).join(' ');
}
function opt(select,txt){const o=document.createElement('option'); o.textContent=txt; select.appendChild(o);}

// ====== Customers ======
function renderCustomers(){const d=S.get('customers');const tb=qs('#tblCustomers tbody');if(!tb)return;tb.innerHTML='';
  d.forEach((c,i)=>{tr(tb,[c.name,c.phone||'-',c.balance||0,
    btns([['تعديل',()=>editCustomer(i)],['حذف',()=>delRow('customers',i,renderCustomers),'danger']])]);});
}
function addCustomer(e){e.preventDefault();const a=S.get('customers');a.push({name:val('#c_name'),phone:val('#c_phone'),balance:0});S.set('customers',a);renderCustomers();e.target.reset();showToast('✅ تمت إضافة عميل');}
function editCustomer(i){const a=S.get('customers');const n=prompt('اسم العميل',a[i].name);if(n===null)return;const ph=prompt('الهاتف',a[i].phone||'');if(ph===null)return;a[i].name=n;a[i].phone=ph;S.set('customers',a);renderCustomers();}

// ====== Suppliers ======
function renderSuppliers(){const d=S.get('suppliers');const tb=qs('#tblSuppliers tbody');if(!tb)return;tb.innerHTML='';
  d.forEach((s,i)=>{tr(tb,[s.name,s.phone||'-',s.balance||0,
    btns([['تعديل',()=>editSupplier(i)],['حذف',()=>delRow('suppliers',i,renderSuppliers),'danger']])]);});
}
function addSupplier(e){e.preventDefault();const a=S.get('suppliers');a.push({name:val('#s_name'),phone:val('#s_phone'),balance:0});S.set('suppliers',a);renderSuppliers();e.target.reset();showToast('✅ تمت إضافة مورد');}
function editSupplier(i){const a=S.get('suppliers');const n=prompt('اسم المورد',a[i].name);if(n===null)return;const ph=prompt('الهاتف',a[i].phone||'');if(ph===null)return;a[i].name=n;a[i].phone=ph;S.set('suppliers',a);renderSuppliers();}

// ====== Stock ======
function renderStock(){const d=S.get('stock');const tb=qs('#tblStock tbody');if(!tb)return;tb.innerHTML='';
  d.forEach((s,i)=>{tr(tb,[s.name,s.qty,btns([['حذف',()=>delRow('stock',i,renderStock),'danger']])]);});
}
function addItem(e){e.preventDefault();const a=S.get('stock');const name=val('#st_name');const qty=+val('#st_qty')||0;const ex=a.find(x=>x.name===name);if(ex)ex.qty+=qty;else a.push({name,qty});S.set('stock',a);renderStock();e.target.reset();showToast('✅ تمت إضافة/تحديث صنف');}

// ====== Purchases ======
function fillSuppliersSelect(sel='#p_supplier'){const s=qs(sel);if(!s)return;s.innerHTML='';S.get('suppliers').forEach(v=>opt(s,v.name));}
function renderPurchases(){const d=S.get('purchases');const tb=qs('#tblPurchases tbody');if(!tb)return;tb.innerHTML='';
  d.forEach(p=>tr(tb,[p.supplier,p.item,p.qty,p.price,p.total,p.date]));}
function addPurchase(e){e.preventDefault();
  const sup=val('#p_supplier'), item=val('#p_item'); const qty=+val('#p_qty'), price=+val('#p_price'), total=qty*price;
  const arr=S.get('purchases'); arr.push({supplier:sup,item,qty,price,total,date:today()}); S.set('purchases',arr); renderPurchases();
  const st=S.get('stock'); const it=st.find(x=>x.name===item); if(it) it.qty+=qty; else st.push({name:item,qty}); S.set('stock',st);
  e.target.reset(); showToast('✅ تم تسجيل فاتورة شراء');
}

// ====== Sales ======
function fillCustomersSelect(sel='#s_customer'){const s=qs(sel);if(!s)return;s.innerHTML='';S.get('customers').forEach(v=>opt(s,v.name));}
function renderSales(){const d=S.get('sales');const tb=qs('#tblSales tbody');if(!tb)return;tb.innerHTML='';
  d.forEach(p=>tr(tb,[p.customer,p.item,p.qty,p.price,p.total,p.date]));}
function addSale(e){e.preventDefault();
  const cust=val('#s_customer'), item=val('#s_item'); const qty=+val('#s_qty'), price=+val('#s_price'), total=qty*price;
  const arr=S.get('sales'); arr.push({customer:cust,item,qty,price,total,date:today()}); S.set('sales',arr); renderSales();
  const st=S.get('stock'); const it=st.find(x=>x.name===item); if(it) it.qty-=qty; S.set('stock',st);
  e.target.reset(); showToast('✅ تم تسجيل فاتورة بيع');
}

// ====== Payments ======
function renderPayments(){const d=S.get('payments');const tb=qs('#tblPayments tbody');if(!tb)return;tb.innerHTML='';
  d.forEach(p=>tr(tb,[p.type,p.name,p.amount,p.date]));}
function addPayment(e){e.preventDefault();const a=S.get('payments');a.push({type:val('#pay_type'),name:val('#pay_name'),amount:+val('#pay_amount'),date:today()});S.set('payments',a);renderPayments();e.target.reset();showToast('💾 تم حفظ الدفعة');}

// ====== Expenses ======
function renderExpenses(){const d=S.get('expenses');const tb=qs('#tblExpenses tbody');if(!tb)return;tb.innerHTML='';
  d.forEach(x=>tr(tb,[x.item,x.amount,x.date]));}
function addExpense(e){e.preventDefault();const a=S.get('expenses');a.push({item:val('#ex_item'),amount:+val('#ex_amount'),date:today()});S.set('expenses',a);renderExpenses();e.target.reset();showToast('✅ تمت إضافة المصروف');}

// ====== Cheques ======
function renderCheques(){const d=S.get('cheques');const tb=qs('#tblCheques tbody');if(!tb)return;tb.innerHTML='';
  d.forEach(c=>tr(tb,[c.no,c.name,c.amount,c.date]));}
function addCheque(e){e.preventDefault();const a=S.get('cheques');a.push({no:val('#ch_no'),name:val('#ch_name'),amount:+val('#ch_amount'),date:val('#ch_date')});S.set('cheques',a);renderCheques();e.target.reset();showToast('✅ تم حفظ الشيك');}

// ====== Users ======
function renderUsers(){const d=S.get('users');const tb=qs('#tblUsers tbody');if(!tb)return;tb.innerHTML=''; d.forEach(u=>tr(tb,[u.name,u.role]));}
function addUser(e){e.preventDefault();const a=S.get('users');a.push({name:val('#u_name'),role:val('#u_role')});S.set('users',a);renderUsers();e.target.reset();showToast('✅ تمت إضافة المستخدم');}

// ====== Reports ======
function genReports(){
  const sales=S.get('sales').reduce((a,b)=>a+b.total,0);
  const purchases=S.get('purchases').reduce((a,b)=>a+b.total,0);
  const expenses=S.get('expenses').reduce((a,b)=>a+b.amount,0);
  const profit=sales-(purchases+expenses);
  const r=qs('#reportArea'); if(r) r.innerHTML=`
    <div class="row">
      <div class="card" style="flex:1"><h2>📈 المبيعات</h2><div style="font-size:28px">${sales}</div></div>
      <div class="card" style="flex:1"><h2>📉 المشتريات</h2><div style="font-size:28px">${purchases}</div></div>
      <div class="card" style="flex:1"><h2>💸 المصاريف</h2><div style="font-size:28px">${expenses}</div></div>
      <div class="card" style="flex:1"><h2>💰 صافي الربح</h2><div style="font-size:28px">${profit}</div></div>
    </div>`;
}

// ====== Settings (Backup/Restore/Reset) ======
function backup(){
  const data={};
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i); data[k]=localStorage.getItem(k);}
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='micropos-backup.json'; a.click();
}
function restore(e){
  const f=e.target.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=()=>{try{const data=JSON.parse(r.result); for(const k in data) localStorage.setItem(k,data[k]); showToast('✅ تمت الاستعادة'); setTimeout(()=>location.reload(),600);}catch{alert('ملف غير صالح')}}; 
  r.readAsText(f);
}
function resetAll(){if(confirm('تأكيد التصفير؟')){localStorage.clear();location.reload();}}

// ====== Generic delete ======
function delRow(key,i,cb){const a=S.get(key);a.splice(i,1);S.set(key,a);cb&&cb();}
