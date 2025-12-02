
# Project Title
📘 PLACERLY – Personal Financial Management System

Placerly is a comprehensive personal finance management system that helps users manage their assets, debts, insurances, utilities, transitions (executors/beneficiaries) along with a complete user dashboard, admin dashboard, authentication, and subscription system.

![Logo](https://res.cloudinary.com/darzwevae/image/upload/v1762887380/placerly-logo_u14mje.png)


## Features
🚀 Features
👤 User Features

Register & Login (Email/Password + OTP Login)
Forgot / Reset Password (OTP based)
Profile update (with avatar upload)
Change password
Contact support
Logout

💼 Financial Modules
Each module includes CRUD + Search + CSV Upload + File Upload:
Assets
Debts
Insurances
Utilities
Transition Management (Executors & Beneficiaries)

📊 Dashboard

Summary cards for all modules
Pie chart for finance distribution
Organization suggestions
Clean navigation layout

🛠 Admin Panel

View all users
Edit, update, delete users
Block/Unblock users
View user activity history
Fully protected by role-based authentication

💳 Subscriptions

View active plans
Integrates with Razorpay
Create order, verify payment
Auto-redirect after registration to plan purchase

🌐 Public Pages

Landing page
About page
FAQs
Blogs + details
Public support ticket page

## Tech Stack

<!-- Backend -->
Node.js
Express.js
MongoDB + Mongoose
JWT Authentication
Multer (file uploads)
Fast-CSV 
Joi Validation
Razorpay SDK
Swagger OpenAPI documentation

<!-- Frontend -->
EJS Template Engine
Bootstrap 5
jQuery
Chart.js

## Working Flow
🧑 User Journey

User registers
User is redirected to subscription plans
After payment → Access to dashboard

Manages:
.Assets
.Debts
.Insurances
.Utilities
.Executors / Beneficiaries
.Upload documents or CSV
.Update profile
.Contact support
.Logout

🛡 Admin Journey

1.Admin login
2.View list of users
3.Edit / Block / Unblock users
4.Delete users
5.See user activity history
6.Admin routes protected by auth + adminOnly middleware
7.admin is seeded
## Credentials
Admin
email:adi@yopmail.com
pass:ankit123
User:
email:ankit@yopmail.com
pass:ankit1234