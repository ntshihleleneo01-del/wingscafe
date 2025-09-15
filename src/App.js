import React, { useEffect, useState, useRef } from 'react';

function Sidebar({setView}){
  return (
    <div className="sidebar">
      <h2>Wings Cafe</h2>
      <div className="menu">
        <button onClick={()=>setView('dashboard')}>Dashboard</button>
        <button onClick={()=>setView('products')}>Products</button>
        <button onClick={()=>setView('inventory')}>Inventory</button>
        <button onClick={()=>setView('report')}>Print Report</button>
      </div>
    </div>
  );
}

function Footer(){
  return <div className="footer card">Wings Cafe Inventory  Made with ❤️By Neo © 2025 Wings Cafe</div>
}

function Dashboard({products}){
  const canvasRef = useRef();
  useEffect(()=>{
    if(!window.Chart) return;
    const ctx = canvasRef.current.getContext('2d');
    const labels = products.map(p=>p.name);
    const data = products.map(p=>p.quantity);
    new window.Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: [{ label: 'Quantity', data }] },
      options: { responsive:true, maintainAspectRatio:false }
    });
  }, [products]);
  
  return (
    <div>
      <h3>Overview</h3>
      <div className="card" style={{height:300}}>
        <canvas ref={canvasRef}></canvas>
      </div>
    </div>
  );
}

function ProductForm({onSave, current}){
  const [p, setP] = useState(current || {name:'',description:'',category:'',price:0,quantity:0});
  useEffect(()=> setP(current || {name:'',description:'',category:'',price:0,quantity:0}), [current]);
  const sesothoNames = ['Pentele Kofi','Mokopu oa Tee','Khekhe ea Mantsiboea','Bara la Mosiu'];
  function ensureName(){
    if(!p.name) setP(pr=> ({...pr, name: sesothoNames[Math.floor(Math.random()*sesothoNames.length)]}));
  }
  return (
    <div className="card">
      <h4>{current ? 'Edit product' : 'Add new product'}</h4>
      <div>
        <input placeholder="Name" value={p.name} onChange={e=>setP({...p,name:e.target.value})} onBlur={ensureName} />
      </div>
      <div>
        <textarea placeholder="Description" value={p.description} onChange={e=>setP({...p,description:e.target.value})}></textarea>
      </div>
      <div>
        <input placeholder="Category" value={p.category} onChange={e=>setP({...p,category:e.target.value})} />
        <input type="number" placeholder="Price" value={p.price} onChange={e=>setP({...p,price:e.target.value})} />
        <input type="number" placeholder="Quantity" value={p.quantity} onChange={e=>setP({...p,quantity:e.target.value})} />
      </div>
      <div style={{marginTop:8}}>
        <button className="btn btn-primary" onClick={()=>onSave(p)}>{current ? 'Update' : 'Save'}</button>
      </div>
    </div>
  );
}

function Products({apiBase}){
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null);
  useEffect(()=> fetchProducts(), []);
  function fetchProducts(){
    fetch(apiBase + '/api/products').then(r=>r.json()).then(setProducts);
  }
  function saveProduct(p){
    if(p.id){
      fetch(apiBase + '/api/products/'+p.id, {method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(p)})
        .then(()=>{ setEditing(null); fetchProducts(); });
    } else {
      fetch(apiBase + '/api/products', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(p)})
        .then(()=> fetchProducts());
    }
  }
  function deleteProduct(id){
    if(!confirm('Delete product?')) return;
    fetch(apiBase + '/api/products/'+id, {method:'DELETE'}).then(()=>fetchProducts());
  }
  function changeStock(id, change, type){
    fetch(apiBase + '/api/transactions', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({productId:id,change,type})})
      .then(()=>fetchProducts());
  }
  return (
    <div>
      <h3>Products</h3>
      <ProductForm onSave={saveProduct} current={editing} />
      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Qty</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map(p=>(
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>{p.price}</td>
                <td>{p.quantity < 5 ? <span className="low">{p.quantity}</span> : p.quantity}</td>
                <td>
                  <button onClick={()=>setEditing(p)}>Edit</button>
                  <button onClick={()=>deleteProduct(p.id)}>Delete</button>
                  <button onClick={()=>{ const c = prompt('Add (+) or sell (-) quantity?','1'); if(c) changeStock(p.id, Number(c), Number(c)>0?'add':'sell'); }}>Transact</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Report({apiBase}){
  function printReport(){
    fetch(apiBase + '/api/report').then(r=>r.json()).then(data=>{
      const w = window.open('','_blank');
      let html = '<h1>Wings Cafe Inventory Report</h1><table border="1" cellpadding="6"><tr><th>Name</th><th>Category</th><th>Price</th><th>Quantity</th></tr>';
      data.products.forEach(p=> html += `<tr><td>${p.name}</td><td>${p.category}</td><td>${p.price}</td><td>${p.quantity}</td></tr>`);
      html += '</table>';
      w.document.write(html);
      w.document.close();
      w.print();
    });
  }
  return (
    <div>
      <h3>Reports</h3>
      <div className="card">
        <button className="btn btn-primary" onClick={printReport}>Print Inventory Report</button>
      </div>
    </div>
  );
}

export default function App(){
  const [view, setView] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const apiBase = ''; 
  useEffect(()=> {
    fetch((apiBase || '') + '/api/products').then(r=>r.json()).then(setProducts).catch(()=>{ /* ignore if backend unreachable */ });
  }, [view]);
  return (
    <div className="app">
      <Sidebar setView={setView} />
      <div className="main">
        <div className="header card">
          <div>Welcome, Neo — Wings Cafe Inventory</div>
          <div>Quick Actions: <button onClick={()=>setView('products')}>Manage Products</button></div>
        </div>
        {view === 'dashboard' && <Dashboard products={products} />}
        {view === 'products' && <Products apiBase={apiBase || 'http://localhost:5000'} />}
        {view === 'inventory' && <Products apiBase={apiBase || 'http://localhost:5000'} />}
        {view === 'report' && <Report apiBase={apiBase || 'http://localhost:5000'} />}
        <Footer />
      </div>
    </div>
  );
}