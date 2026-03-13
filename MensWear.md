

# AI Development Prompt

Create a **modern full-stack web application** for a men's fashion clothing store called **BIGG BOSS Mens Wear – Batlagundu**.

The application must include **trending fashion UI animations, smooth transitions, and a modern e-commerce experience**.

Use the following technology stack:

Frontend: React (Vite preferred)
Backend: Node.js with Express
Database: SQLite
Payment Gateway: Razorpay

---

# Business Information

Store Name: **BIGG BOSS Mens Wear – Batlagundu**
Category: Men's Clothing Fashion Store
Address: Kaliamman Kovil Street, Batlagundu Rd, NML Complex, Batlagundu, Tamil Nadu 624202
Rating: 5.0 ⭐
Instagram integration optional

The website should highlight **fashion collections, trending outfits, and modern men's styles**.

---

# Application Roles

## 1. Store Owner (Admin)

Admin must login to a dashboard.

Admin permissions:

Products CRUD
Add Product
Edit Product
Delete Product
Upload product images

Product Fields:

* Product Name
* Category (Shirt / Pant / T-Shirt / Jeans / Kurta / Formal)
* Price
* Size (S, M, L, XL, XXL)
* Color
* Description
* Stock Quantity
* Product Images
* Trending Flag

Admin also can:

View Orders
Update Order Status
Manage Inventory

Admin authentication required.

---

## 2. Customers

Customers **do NOT need login**.

Customers can:

Browse products
View trending fashion items
Filter by category
View product details
Add to cart
Place order
Make payment using Razorpay

---

# Pages Required

## Home Page

Fashion landing page with modern animations.

Sections:

Hero Banner
Trending Collection
New Arrivals
Best Sellers
Shop by Category
Customer Reviews

Animations:

Scroll animations
Hover animations
Product card flip animation
Smooth transitions

Recommended libraries:

Framer Motion
GSAP
AOS animations

---

## Products Page

Display products in **fashion grid layout**.

Features:

Search
Filter by category
Sort by price
Trending badge

Each product card should include:

Image
Name
Price
Add to cart button

---

## Product Details Page

Display:

Multiple product images
Price
Available sizes
Description
Add to Cart button

Include:

Zoom animation on product image
Size selection UI

---

## Cart Page

Display:

Selected products
Quantity controls
Price summary

Buttons:

Checkout
Remove item

---

## Checkout Page

Customer fills:

Name
Phone number
Address

Payment integration:

Use **Razorpay payment gateway**.

After payment:

Store order in database.

---

## Order Confirmation Page

Display:

Order ID
Purchased items
Payment success message

---

# Admin Dashboard

Admin panel UI must look professional.

Pages:

Dashboard overview
Manage Products
Orders List

Features:

Add Product
Edit Product
Delete Product

Product image upload should be supported.

---

# Database Schema (SQLite)

Tables:

Users
id
username
password
role

Products
id
name
category
price
size
color
description
stock
image_url
trending

Orders
id
customer_name
phone
address
total_amount
payment_id
status

Order_Items
id
order_id
product_id
quantity
price

---

# Backend API (Node.js Express)

Required APIs:

Admin

POST /admin/login
POST /products
PUT /products/:id
DELETE /products/:id

Public

GET /products
GET /products/:id

Cart / Orders

POST /orders
POST /create-razorpay-order
POST /verify-payment

---

# UI Design Requirements

Theme: Premium Fashion Store

Color palette:

Black
Gold
White

Typography:

Modern bold fonts

Animations must feel **luxury fashion brand style**.

Include:

Trending badges
Hover effects
Animated buttons
Smooth page transitions

---

# Extra Features

Trending products carousel
Instagram style gallery
Mobile responsive design
SEO friendly
Fast loading

---

# Folder Structure

frontend

components
pages
hooks
services

backend

routes
controllers
models
middleware

---

# Deliverables

Complete full stack code.

Frontend React project.
Backend Node.js API server.
SQLite database integration.
Razorpay payment working.

The application should be **production ready and responsive**.

---

If you want, I can also generate:

* **Full project source code (React + Node + SQLite)**
* **UI design like Zudio / H&M fashion websites**
* **Admin dashboard with product image upload**
* **Advanced animations for fashion store**

Just tell me and I will generate the **complete production-ready project prompt**.
