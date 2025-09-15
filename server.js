const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const DATA_FILE = path.join(__dirname, 'data', 'products.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData(){
  if(!fs.existsSync(DATA_FILE)){
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify({ products: [], transactions: [] }, null, 2));
  }
  return JSON.parse(fs.readFileSync(DATA_FILE));
}
function writeData(data){
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/products', (req, res) => {
  const data = readData();
  res.json(data.products);
});

app.post('/api/products', (req, res) => {
  const data = readData();
  const p = req.body;
  p.id = Date.now();
  data.products.push(p);
  writeData(data);
  res.json(p);
});

app.put('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const data = readData();
  const idx = data.products.findIndex(x => x.id === id);
  if(idx === -1) return res.status(404).json({error:'Not found'});
  data.products[idx] = { ...data.products[idx], ...req.body, id };
  writeData(data);
  res.json(data.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  let data = readData();
  data.products = data.products.filter(x => x.id !== id);
  writeData(data);
  res.json({ success: true });
});

// Transactions: { productId, change, type ('add'|'sell'), note }
app.post('/api/transactions', (req, res) => {
  const { productId, change, type, note } = req.body;
  const data = readData();
  const prod = data.products.find(p => p.id === Number(productId));
  if(!prod) return res.status(404).json({error:'Product not found'});
  prod.quantity = Number(prod.quantity) + Number(change);
  data.transactions = data.transactions || [];
  data.transactions.push({
    id: Date.now(),
    productId: prod.id,
    change: Number(change),
    type,
    note,
    date: new Date().toISOString()
  });
  writeData(data);
  res.json({ product: prod });
});

// Simple report endpoint
app.get('/api/report', (req, res) => {
  const data = readData();
  res.json({
    products: data.products,
    transactions: data.transactions || []
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=> console.log('Wings backend running on', PORT));