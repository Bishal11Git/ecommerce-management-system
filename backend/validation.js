const fail = (message, status = 400) => Object.assign(new Error(message), { status });
function integer(value, label, min=1, max=2147483647) {
  if (value === '' || value == null || !Number.isInteger(Number(value)) || Number(value)<min || Number(value)>max) throw fail(`${label} must be an integer between ${min} and ${max}.`);
  return Number(value);
}
function required(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length>max) throw fail(`${label} is required (maximum ${max} characters).`);
  return value.trim();
}
function product(body) {
  const price = Number(body.price);
  if (!Number.isFinite(price) || price <= 0 || price > 99999999.99 || Math.abs(price*100-Math.round(price*100))>0.00001) throw fail('Price must be positive with at most two decimal places.');
  return [required(body.name,'Name',120),required(body.category,'Category',80),price,integer(body.stock,'Stock',0)];
}
function customer(body) {
  const email=required(body.email,'Email',150);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw fail('Enter a valid email address.');
  return [required(body.name,'Name',100),email,required(body.city,'City',100)];
}
function status(value) {
  if (!['Pending','Completed'].includes(value)) throw fail('Invalid order status.');
  return value;
}
function order(body) {
  if (!Array.isArray(body.items) || !body.items.length || body.items.length>50) throw fail('Add between 1 and 50 order items.');
  const items=new Map();
  for (const item of body.items) {
    if (!item || typeof item!=='object') throw fail('Invalid item.');
    const id=integer(item.product_id,'Product ID');
    const qty=integer(item.quantity,'Quantity',1,10000);
    items.set(id,integer((items.get(id)||0)+qty,'Total quantity',1,10000));
  }
  return {customer_id:integer(body.customer_id,'Customer ID'),status:status(body.status||'Pending'),items:[...items].sort((a,b)=>a[0]-b[0])};
}
module.exports={fail,integer,product,customer,status,order};
