require('dotenv').config();
const express=require('express');
const mysql=require('mysql2/promise');
const path=require('path');
const V=require('./validation');
const app=express();

const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'ecommerce_management',
    allowPublicKeyRetrieval: (process.env.DB_HOST || '127.0.0.1') === '127.0.0.1',
    connectionLimit: 10,
    decimalNumbers: true
});
app.use(express.json({limit:'100kb'}));
app.use(express.static(path.join(__dirname,'../frontend')));
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res)).catch(next);
const idOf=req=>V.integer(req.params.id,'ID');
async function rows(sql,args=[]){const [data]=await pool.execute(sql,args);return data;}
async function transaction(fn){const c=await pool.getConnection();try{await c.beginTransaction();const result=await fn(c);await c.commit();return result;}catch(e){await c.rollback();throw e;}finally{c.release();}}
// CRUD for products and customers. Identifiers are fixed application constants.
for(const [table,fields,validate] of [['products',['name','category','price','stock'],V.product],['customers',['name','email','city'],V.customer]]){
  app.get('/api/'+table,wrap(async(req,res)=>res.json(await rows(`SELECT * FROM ${table} ORDER BY id DESC`))));
  app.post('/api/'+table,wrap(async(req,res)=>{const data=validate(req.body||{});const r=await rows(`INSERT INTO ${table} (${fields.join(',')}) VALUES (${fields.map(()=>'?').join(',')})`,data);res.status(201).json({id:r.insertId});}));
  app.put('/api/'+table+'/:id',wrap(async(req,res)=>{const r=await rows(`UPDATE ${table} SET ${fields.map(f=>f+'=?').join(',')} WHERE id=?`,[...validate(req.body||{}),idOf(req)]);if(!r.affectedRows)throw V.fail('Record not found.',404);res.json({ok:true});}));
  app.delete('/api/'+table+'/:id',wrap(async(req,res)=>{const r=await rows(`DELETE FROM ${table} WHERE id=?`,[idOf(req)]);if(!r.affectedRows)throw V.fail('Record not found.',404);res.json({ok:true});}));
}
app.get('/api/orders',wrap(async(req,res)=>res.json(await rows(`SELECT o.id,c.name AS customer,o.status,o.created_at,SUM(i.quantity*i.unit_price) AS total,GROUP_CONCAT(CONCAT(p.name,' × ',i.quantity) ORDER BY p.id SEPARATOR ', ') AS items FROM orders o JOIN customers c ON c.id=o.customer_id JOIN order_items i ON i.order_id=o.id JOIN products p ON p.id=i.product_id GROUP BY o.id,c.name,o.status,o.created_at ORDER BY o.id DESC`))));
app.post('/api/orders',wrap(async(req,res)=>{
 const order=V.order(req.body||{});
 const id=await transaction(async c=>{
   const [[customer]]=await c.execute('SELECT id FROM customers WHERE id=?',[order.customer_id]);if(!customer)throw V.fail('Customer not found.',404);
   const [r]=await c.execute('INSERT INTO orders(customer_id,status) VALUES (?,?)',[order.customer_id,order.status]);
   for(const [pid,qty] of order.items){
     const [[p]]=await c.execute('SELECT price,stock,name FROM products WHERE id=? FOR UPDATE',[pid]);
     if(!p)throw V.fail('Product not found.',404);if(p.stock<qty)throw V.fail(`Insufficient stock for ${p.name}.`,409);
     await c.execute('INSERT INTO order_items(order_id,product_id,quantity,unit_price) VALUES (?,?,?,?)',[r.insertId,pid,qty,p.price]);
     await c.execute('UPDATE products SET stock=stock-? WHERE id=?',[qty,pid]);
   }return r.insertId;
 });res.status(201).json({id});
}));
app.put('/api/orders/:id',wrap(async(req,res)=>{const r=await rows('UPDATE orders SET status=? WHERE id=?',[V.status(req.body?.status),idOf(req)]);if(!r.affectedRows)throw V.fail('Order not found.',404);res.json({ok:true});}));
app.delete('/api/orders/:id',wrap(async(req,res)=>{
 await transaction(async c=>{const id=idOf(req);const [[o]]=await c.execute('SELECT id FROM orders WHERE id=? FOR UPDATE',[id]);if(!o)throw V.fail('Order not found.',404);
 const [items]=await c.execute('SELECT product_id,quantity FROM order_items WHERE order_id=? ORDER BY product_id',[id]);
 for(const i of items)await c.execute('UPDATE products SET stock=stock+? WHERE id=?',[i.quantity,i.product_id]);
 await c.execute('DELETE FROM orders WHERE id=?',[id]);});res.json({ok:true});
}));
app.get('/api/dashboard',wrap(async(req,res)=>{
 const [counts,categories,low]=await Promise.all([
 rows(`SELECT (SELECT COUNT(*) FROM products) AS products,(SELECT COUNT(*) FROM customers) AS customers,(SELECT COUNT(*) FROM orders) AS orders,(SELECT COALESCE(SUM(i.quantity*i.unit_price),0) FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status='Completed') AS revenue`),
 rows(`SELECT p.category,SUM(i.quantity*i.unit_price) AS revenue FROM products p JOIN order_items i ON p.id=i.product_id JOIN orders o ON o.id=i.order_id WHERE o.status='Completed' GROUP BY p.category ORDER BY revenue DESC`),
 rows('SELECT id,name,stock FROM products WHERE stock<=5 ORDER BY stock,name')]);res.json({...counts[0],categories,low});
}));
app.use('/api',(req,res)=>res.status(404).json({error:'API route not found.'}));
app.use((err,req,res,next)=>{if(err.code==='ER_DUP_ENTRY')return res.status(409).json({error:'This email is already registered.'});if(err.code==='ER_ROW_IS_REFERENCED_2'||err.code==='ER_NO_REFERENCED_ROW_2')return res.status(409).json({error:'This record is linked to another record. Check existing orders first.'});if(err.status && err.status<500)return res.status(err.status).json({error:err.message});console.error(err.code||err.message);res.status(500).json({error:'Database or server error. Check the terminal and database configuration.'});});
async function start(){await pool.query('SELECT 1 FROM products LIMIT 1');const port=Number(process.env.PORT||3000);app.listen(port,'127.0.0.1',()=>console.log(`ShopDesk running at http://localhost:${port}`));}
start().catch(e=>{console.error('Startup failed:',e.code||e.message,'Check .env and run database/schema.sql.');process.exit(1);});
