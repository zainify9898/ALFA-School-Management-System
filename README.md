# 🏫 ALFA School Management System

### Door to the future

A professional **offline-first desktop School Management System** designed for ALFA Schools to manage students, school inventory, stationery, furniture, fees, payments, receipts, and administrative records through a clean and modern interface.

---

## 📌 Overview

**ALFA School Management System** is a Windows desktop application built to simplify and organize everyday school administration.

The system provides a centralized interface for managing:

- 👨‍🎓 Student Records
- 🪑 Furniture Inventory
- ✏️ Stationery Inventory
- 💰 Fee Management
- 🧾 Fee Payments & Receipts
- 📊 Dashboard Statistics
- 🔔 Notifications & Alerts
- ⚙️ Administrative Settings

The application is designed as an **offline-first local system**, allowing core functionality to work without requiring an internet connection.

---

## ✨ Features

### 🔐 Secure Login

- Branded ALFA Schools login screen
- Username and password authentication
- Password visibility toggle
- Login validation
- Invalid login state
- Secure School Administration Portal interface

---

### 📊 Dashboard

The dashboard provides an overview of important school information.

#### Statistics

- Total Students
- Total Furniture
- Total Stationery
- Pending Fees

#### Student Overview

- Total Students
- Boys
- Girls
- Primary Students
- Middle Students
- Secondary Students

#### Attention Required

The dashboard highlights important issues such as:

- Pending Fees
- Low Stationery Stock
- Furniture Requiring Repair
- Furniture Requiring Replacement

Dashboard statistics update automatically when records are modified.

---

## 👨‍🎓 Student Management

Complete student record management with CRUD operations.

### Features

- Add students
- Edit student information
- Delete students
- Search students
- Filter student records
- Student status management

### Student Information

- Student ID
- Student Name
- Father/Guardian Name
- Gender
- Class
- Section
- Contact
- Admission Date
- Status

### Student Status

- `ACTIVE`
- `LEFT SCHOOL`

Student IDs are unique to prevent duplicate records.

---

## 🪑 Furniture Management

Manage school furniture inventory from one place.

### Supported Information

- Item Name
- Total Quantity
- Good/Fit Quantity
- Repair Quantity
- Replacement Quantity
- Status

Example inventory items:

- Tables
- Chairs
- Desks
- Cupboards
- Custom Furniture

### Validation

The system ensures:

```text
Good + Repair + Replacement = Total
