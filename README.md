# Multi-Vendor E-Commerce Platform (Backend Phase)

**Description:**  
Backend for a full-stack multi-vendor e-commerce platform. Authentication is handled via **MongoDB**, while business data like vendor onboarding, bank, and document management is stored in **MySQL**. Onboarding backend is fully implemented with stepwise flow, status tracking, validation, and transaction safety. Frontend and remaining e-commerce features are under development.

---

## Project Status

- ✅ Authentication (Sign Up / Sign In) using MongoDB
- ✅ Vendor onboarding (Basics → Bank → Documents) using MySQL
- ✅ Stepwise flow with status tracking (`incomplete`, `pending`, `approved`)
- ✅ Backend validation for all input fields
- ✅ Database transactions and unique constraints for data integrity
- ✅ Role-based access control
- ❌ Frontend (vendor dashboard, product pages, customer storefront)
- ❌ Product CRUD operations, orders, and payments
- ❌ Notifications and messaging

---

## Features (Implemented)

1. **Authentication & Vendor Onboarding**
   - MongoDB for user auth (signup/login)
   - Stepwise vendor onboarding in MySQL
   - Status & step tracking in database
   - Transaction-safe inserts and updates with rollback on errors
   - Validation for phone, email, bank details, and document uploads

2. **Database & Security**
   - MySQL for business data, MongoDB for auth
   - Unique constraints to prevent duplicate entries
   - Transactions (`beginTransaction`, `commit`, `rollback`) for critical operations
   - Security middlewares for request sanitization and rate limiting
   - Role-based access control (`vendor`, `admin` etc.)

3. **API Endpoints**
   - `/api/vendor/profile` → Get vendor profile
   - `/api/vendor/basics` → Submit/update basic info
   - `/api/vendor/bank` → Submit/update bank details
   - `/api/vendor/documents` → Submit/update documents

---

## Next Steps (Frontend & Remaining Features)

1. Build vendor dashboard with profile, onboarding step visualization, and status display
2. Implement product management (CRUD operations)
3. Develop customer-facing storefront and shopping experience
4. Add order processing, payments, and notifications
5. Integrate messaging between vendors and customers

---

## Folder Structure (Backend Phase)
