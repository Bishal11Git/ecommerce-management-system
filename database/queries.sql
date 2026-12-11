USE ecommerce_management;
-- 1. Product inventory
SELECT * FROM products ORDER BY name;
-- 2. Low stock
SELECT name, stock FROM products WHERE stock <= 5;
-- 3. Search
SELECT * FROM products WHERE name LIKE '%mouse%';
-- 4. Customer order history: INNER JOIN
SELECT o.id,c.name,o.status,o.created_at FROM orders o JOIN customers c ON c.id=o.customer_id;
-- 5. Order totals: JOIN + GROUP BY
SELECT o.id,c.name,SUM(i.quantity*i.unit_price) AS total FROM orders o JOIN customers c ON c.id=o.customer_id JOIN order_items i ON i.order_id=o.id GROUP BY o.id,c.name;
-- 6. Completed sales revenue
SELECT COALESCE(SUM(i.quantity*i.unit_price),0) AS revenue FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status='Completed';
-- 7. Customers with or without orders: LEFT JOIN
SELECT c.name,COUNT(o.id) AS order_count FROM customers c LEFT JOIN orders o ON c.id=o.customer_id GROUP BY c.id,c.name;
-- 8. Repeat customers: HAVING
SELECT customer_id,COUNT(*) AS order_count FROM orders GROUP BY customer_id HAVING COUNT(*) > 1;
-- 9. Products above average price: subquery
SELECT name,price FROM products WHERE price > (SELECT AVG(price) FROM products);
-- 10. Sales by category
SELECT p.category,SUM(i.quantity*i.unit_price) AS revenue FROM products p JOIN order_items i ON p.id=i.product_id JOIN orders o ON o.id=i.order_id WHERE o.status='Completed' GROUP BY p.category ORDER BY revenue DESC;
-- 11. Inventory value
SELECT SUM(price*stock) AS inventory_value FROM products;
-- 12. Product price ranking: window function
SELECT name,price,DENSE_RANK() OVER (ORDER BY price DESC) AS price_rank FROM products;
-- 13. Completed daily sales
SELECT DATE(o.created_at) AS day,SUM(i.quantity*i.unit_price) AS revenue FROM orders o JOIN order_items i ON o.id=i.order_id WHERE o.status='Completed' GROUP BY DATE(o.created_at) ORDER BY day;
-- 14. Safe CRUD practice: INSERT, UPDATE, DELETE then ROLLBACK
START TRANSACTION;
INSERT INTO products(name,category,price,stock) VALUES ('Practice product','Demo',100,5);
SET @practice_id=LAST_INSERT_ID();
UPDATE products SET stock=8 WHERE id=@practice_id;
SELECT * FROM products WHERE id=@practice_id;
DELETE FROM products WHERE id=@practice_id;
ROLLBACK;
