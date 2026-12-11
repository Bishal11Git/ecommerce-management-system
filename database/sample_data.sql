-- Optional demo data. Execute only once on a fresh database.
USE ecommerce_management;
START TRANSACTION;
INSERT INTO customers (id,name,email,city) VALUES
(1,'Aditi Roy','aditi@example.com','Kolkata'),(2,'Rahul Sen','rahul@example.com','Pune'),(3,'Neha Das','neha@example.com','Bhubaneswar'),(4,'Arjun Kumar','arjun@example.com','Delhi'),(5,'Meera Shah','meera@example.com','Mumbai');
-- Stock below represents remaining inventory after the sample orders.
INSERT INTO products (id,name,category,price,stock) VALUES
(1,'Wireless Mouse','Electronics',799,24),(2,'Notebook Set','Stationery',249,40),(3,'USB-C Hub','Electronics',1499,8),(4,'Desk Lamp','Home',1199,15),(5,'Water Bottle','Lifestyle',499,4),(6,'Laptop Sleeve','Accessories',899,18);
INSERT INTO orders (id,customer_id,status,created_at) VALUES
(1,1,'Completed','2026-12-01 10:00:00'),(2,2,'Completed','2026-12-02 11:00:00'),(3,3,'Pending','2026-12-03 12:00:00'),(4,1,'Completed','2026-12-04 15:00:00');
INSERT INTO order_items (order_id,product_id,quantity,unit_price) VALUES
(1,1,2,799),(1,2,1,249),(2,3,1,1499),(3,4,1,1199),(4,5,2,499),(4,6,1,899);
COMMIT;
