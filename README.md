# ShopDesk – E-commerce Management System

An independent full-stack learning project for managing products, customers, orders and sales using a relational database. All seed records are fictional. It uses vanilla HTML5, CSS3 and JavaScript, Node.js/Express and MySQL. No private assignment code is included.

## Features

- Responsive dashboard showing completed revenue, product/customer/order counts, category sales and low-stock alerts.
- Product and customer CRUD, search and category filtering.
- Multi-item order creation, order status updates and order deletion with stock restoration.
- Parameterized SQL queries, input validation, database constraints and transactional stock updates.
- Standalone SQL practice scripts with JOIN, GROUP BY, HAVING, aggregates, a subquery, a window function and rollback.

## Project structure

```text
frontend/       HTML, CSS and JavaScript (served by Express)
backend/        REST APIs, validation, tests and configuration example
database/       MySQL schema, sample data and practice queries
README.md       Setup and documentation
```

## Requirements

Node.js 20 or newer, npm, MySQL Server 8.0.16 or newer (8.4 LTS also works), and optionally MySQL Workbench. MySQL must be running. This is a local demonstration, not a production service.

## Windows setup (VS Code)

1. Extract the project ZIP and open the extracted `ecommerce-management-system` folder in VS Code.
2. In MySQL Workbench, connect to your local MySQL instance. Open and execute `database/schema.sql` using File > Open SQL Script and the lightning button. Then execute `database/sample_data.sql` **once** on the fresh database. Do not rerun the seed on an existing populated database.
3. Open a PowerShell terminal in the project root and run:

   ```powershell
   cd backend
   npm install
   Copy-Item .env.example .env
   ```

4. Open `backend/.env` in VS Code. Replace `your_mysql_password` with your actual local database password (use quotes for passwords containing `#` or spaces). Change the username or port if needed. Keep `.env` private; `.gitignore` excludes it. Use a restricted database account when possible.
5. In the same terminal run:

   ```powershell
   npm run check
   npm test
   npm start
   ```

6. Open http://localhost:3000 in a browser. Express serves the frontend, so no Live Server or separate frontend terminal is required.

## Database relationships

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : references
```

Each order item stores the price at the time of order creation. Product stock is reserved for both Pending and Completed orders. Deleting an order restores its stock. Only Completed orders contribute to revenue. Product/customer deletion is prevented when the record is referenced by an order. Order updates are limited to status changes, not editing items. Category names are stored directly on products for simplicity.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET / POST | `/api/products` | List / create products |
| PUT / DELETE | `/api/products/:id` | Update / delete product |
| GET / POST | `/api/customers` | List / create customers |
| PUT / DELETE | `/api/customers/:id` | Update / delete customer |
| GET / POST | `/api/orders` | List / create orders |
| PUT / DELETE | `/api/orders/:id` | Change status / delete and restore stock |
| GET | `/api/dashboard` | Counts, revenue, categories, low stock |

## Manual verification checklist

On the untouched seed database, expect 6 products, 5 customers, 4 orders, completed revenue INR 5,243, and a low-stock alert for Water Bottle (4 units).

1. Add a product with price 100 and stock 10. Search for it, edit its name and filter its category.
2. Add a customer using a fictional email. Edit their city and search for them.
3. Create a Pending order for the new customer with quantity 2 of the new product. Confirm its stock is 8 and revenue is unchanged.
4. Mark the order Completed. Revenue increases by 200.
5. Try an order for more than 8 units. Confirm rejection and no stock change.
6. Delete the order. Confirm stock returns to 10 and revenue returns to the previous value. Delete the test customer and product.
7. Execute `database/queries.sql` in MySQL Workbench and examine the outputs. The final practice transaction rolls back its changes.
8. Capture your own screenshots after testing, if you wish to document the results.

## GitHub

Create an empty public repository called `ecommerce-management-system` (only if you have permission to publish your own work). In the project root, use:

```powershell
git init
git add .
git status
git commit -m "Add ShopDesk e-commerce learning project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ecommerce-management-system.git
git push -u origin main
```

Before committing, verify that `backend/.env`, credentials, private assignment code and `node_modules` are NOT staged. You can also use GitHub's web upload with the same exclusions. Verify the public link in an incognito browser.

## Test status and limitations

The generated source passed Node.js syntax checks and five automated validation tests. A live MySQL instance and installed runtime dependencies were not available in the generation environment; the full API and browser workflow must be verified locally before claiming it works. The app binds to loopback only. It does not provide authentication, payment processing, authorization, production deployment or a live storefront. AI assistance was used to prepare the initial code; review, run, understand and adapt it as your own learning exercise before using it as evidence of practical skills.
