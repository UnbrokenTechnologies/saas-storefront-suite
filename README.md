# SaaS Storefront Suite

Build a Complete Subscription-Based E-Commerce Platform

Create a production-ready E-Commerce Website + Admin Panel using:

React

Vite

TypeScript

Tailwind CSS

shadcn/ui

Supabase

Supabase Authentication

Supabase PostgreSQL Database

Supabase Storage

Supabase Edge Functions

React Query / TanStack Query

React Router

Responsive Mobile-First Design

The platform must work as a SaaS E-Commerce system, where businesses subscribe to a monthly plan and receive features/limits according to their active subscription.

1. Subscription Plans

Create the following monthly subscription plans:

Starter — ₹999/month

Suitable for small businesses.

Suggested limits:

1 Store

3 Admin/Staff Users

Up to 100 Products

Up to 1,000 Customers

Basic Order Management

Product Management

Category Management

Coupon Management

Basic Dashboard

Basic Sales Reports

COD Support

Online Payment Integration

Customer Website

Basic SEO

Email Notifications

Business — ₹1,999/month

Everything in Starter plus:

Up to 500 Products

Up to 5,000 Customers

10 Staff Users

Advanced Dashboard

Inventory Management

Low Stock Alerts

Product Variants

Multiple Product Images

Customer Reviews

Wishlist

Abandoned Cart Tracking

Discount Rules

Advanced Coupons

Invoice Generation

Order Status Tracking

Sales Reports

Customer Reports

WhatsApp Order Notifications

Custom Homepage Sections

Professional — ₹4,999/month

Everything in Business plus:

Up to 5,000 Products

Up to 25 Staff Users

Up to 50,000 Customers

Advanced Inventory

Purchase Management

Supplier Management

Return & Refund Management

Wallet System

Cashback System

Loyalty Points

Referral Program

Advanced Analytics

Profit/Loss Reports

Custom Reports

Role-Based Access Control

Staff Permissions

Shipping Zone Management

Delivery Charges

Pincode-Based Delivery

Product Import/Export

Bulk Product Updates

Marketing Campaign Management

Facebook Pixel

Google Analytics

Google Tag Manager

Advanced SEO Controls

Enterprise — ₹9,999+/month

Everything in Professional plus:

Unlimited / Custom Product Limits

Unlimited / Custom Customers

Multiple Branches

Multiple Warehouses

Multiple Admins

Advanced Roles & Permissions

Branch-Wise Inventory

Warehouse-Wise Inventory

Inter-Warehouse Stock Transfer

Advanced Accounting Reports

Tax Reports

Custom GST Settings

B2B Customer Pricing

Wholesale Pricing

Customer Groups

Credit Limits

Sales Person Management

Custom Integrations

API Access

Webhook Support

Priority Support

Custom Branding

White-Label Options

Custom Domain Support

Enterprise Analytics

Custom Feature Limits

Multi-Vendor Marketplace — ₹14,999+/month

Everything in Enterprise plus:

Multiple Vendors

Vendor Registration

Vendor Login

Vendor Dashboard

Vendor Verification

Vendor KYC

Vendor Product Management

Vendor Inventory Management

Vendor Order Management

Vendor Sales Reports

Vendor Wallet

Vendor Earnings

Vendor Commission

Category-Wise Commission

Product-Wise Commission

Vendor-Wise Commission

Admin Commission Management

Vendor Withdrawal Requests

Vendor Payout Management

Marketplace Orders

Split Vendor Orders

Vendor Reviews

Vendor Store Pages

Vendor Store Ratings

Vendor Subscription Support

Seller Analytics

Seller Performance Reports

Vendor Notifications

Marketplace-Level Coupons

Vendor-Level Coupons

Vendor Approval Workflow

Product Approval Workflow

Vendor Suspension / Activation

2. SaaS Architecture

The platform must support multiple businesses/tenants.

Create a tenant-based architecture.

Every business should have:

tenant_id

company profile

subscription

subscription plan

users

products

customers

orders

payments

categories

reports

settings

Every tenant's data must be isolated using Supabase Row Level Security.

A tenant must never be able to access another tenant's data.

3. Main Database Tables

Create tables similar to:

tenants

id

business_name

slug

logo_url

email

phone

address

gstin

status

created_at

subscription_plans

id

name

monthly_price

product_limit

customer_limit

staff_limit

branch_limit

vendor_limit

features JSONB

is_active

tenant_subscriptions

id

tenant_id

plan_id

status

started_at

expires_at

next_billing_date

auto_renew

payment_provider

payment_reference

created_at

Statuses:

trial

active

past_due

cancelled

expired

suspended

4. Feature-Based Subscription System

Do not hardcode subscription logic throughout the UI.

Create a reusable feature permission system.

Example:

hasFeature("wallet")
hasFeature("multi_vendor")
hasFeature("advanced_reports")
hasFeature("multiple_warehouses")


Create reusable hooks such as:

useSubscription()
useSubscriptionPlan()
useFeatureAccess()
usePlanLimits()


Example:

const { canUseFeature } = useFeatureAccess();

if (!canUseFeature("wallet")) {
  // show upgrade modal
}


5. Plan Limit Validation

Validate limits both:

Frontend

Backend / Supabase

Example:

If Starter plan allows 100 products:

When product count reaches 100:

Disable "Add Product".

Display:

"Your Starter plan supports up to 100 products. Upgrade your subscription to add more products."

Create Upgrade Plan button.

The backend must also reject any attempt to bypass the frontend.

Apply similar validation for:

Products

Customers

Staff

Branches

Warehouses

Vendors

6. Subscription Upgrade Modal

Create a professional pricing/upgrade modal.

Display all plans as cards:

Starter
₹999/month

Business
₹1,999/month

Professional
₹4,999/month

Enterprise
₹9,999+/month

Multi-Vendor Marketplace
₹14,999+/month

Show:

Current Plan badge

Recommended badge

Monthly price

Features

Feature comparison

Upgrade button

Contact Sales button for Enterprise / Marketplace if necessary

When a restricted feature is clicked, automatically open this modal.

Example:

User clicks:

"Vendor Management"

But current plan = Business.

Display:

"Vendor Management is available with the Multi-Vendor Marketplace plan."

[View Marketplace Plan]

7. Customer-Facing E-Commerce Website

Build a complete modern storefront.

Pages:

Home

Shop

Category

Product Details

Search

Cart

Checkout

Login

Register

Forgot Password

Customer Dashboard

Profile

Addresses

My Orders

Order Details

Wishlist

Wallet

Loyalty Points

Coupons

Reviews

Contact

About

Terms & Conditions

Privacy Policy

Refund Policy

Shipping Policy

FAQ

8. Homepage

Create configurable homepage sections:

Hero Banner

Categories

Featured Products

New Arrivals

Best Sellers

Trending Products

Deal of the Day

Flash Sale

Promotional Banners

Recommended Products

Brands

Customer Reviews

Newsletter

Footer

Allow admin to enable/disable/reorder homepage sections.

9. Product Management

Admin must be able to:

Add Product

Edit Product

Delete Product

Duplicate Product

Enable/Disable Product

Manage SKU

Barcode

Categories

Subcategories

Brands

Tags

Product Images

Product Videos

Product Variants

Color

Size

Weight

Stock

Regular Price

Sale Price

Purchase Price

Tax

GST

HSN Code

Dimensions

Shipping Weight

SEO Title

SEO Description

SEO Slug

Related Products

Upsell Products

Cross-Sell Products

10. Inventory Management

Create:

Current Stock

Stock In

Stock Out

Damaged Stock

Returned Stock

Stock Adjustment

Low Stock Threshold

Inventory History

Warehouse Stock

Professional/Enterprise features:

Suppliers

Purchase Orders

Warehouses

Stock Transfer

11. Order Management

Order statuses:

Pending

Confirmed

Processing

Packed

Shipped

Out for Delivery

Delivered

Cancelled

Return Requested

Returned

Refund Pending

Refunded

Admin can:

View Orders

Update Status

Print Invoice

Download Invoice

Add Tracking Number

Assign Courier

Add Notes

Cancel Order

Approve Returns

Issue Refund

12. Checkout

Checkout must include:

Customer Information

Address

Billing Address

Shipping Address

Delivery Method

Coupon

Wallet

Loyalty Points

Order Summary

Tax

Shipping Charge

Discount

Total

Payment Method

Payment methods:

COD

Razorpay

Cashfree

Stripe-ready architecture

Manual Payment

Use Supabase Edge Functions for payment verification.

Never verify payment only from frontend.

13. Customer Management

Admin can see:

Customer Name

Email

Phone

Orders

Total Purchase

Last Order

Wallet Balance

Loyalty Points

Customer Group

Status

Customer segmentation:

New Customers

Returning Customers

VIP

Wholesale

Inactive

14. Coupons & Promotions

Support:

Fixed Discount

Percentage Discount

Free Shipping

Minimum Purchase

Maximum Discount

Category Based

Product Based

Customer Based

First Order Coupon

Usage Limit

Per-Customer Usage Limit

Start Date

Expiry Date

15. Wallet

Professional+ feature.

Tables:

wallets

wallet_transactions

Transaction types:

credit

debit

cashback

refund

referral

adjustment

Maintain immutable wallet transaction history.

16. Loyalty Points

Professional+.

Configure:

Example:

₹100 purchase = 1 Point

100 Points = ₹50 Discount

Admin can configure:

Earn rate

Redeem rate

Minimum redemption

Maximum redemption

Expiry period

17. Referral System

Generate customer referral codes.

Track:

Referrer

Referred Customer

Reward

Status

Order

Rewards can be:

Wallet Cashback

Coupon

Loyalty Points

18. Return & Refund

Customers can request return.

Store:

order

product

reason

images

comments

requested_at

status

Statuses:

Requested

Approved

Rejected

Pickup Scheduled

Received

Refund Processing

Refunded

19. Admin Dashboard

Show:

Today's Sales

Today's Orders

Monthly Revenue

Total Revenue

Total Orders

Customers

Products

Pending Orders

Low Stock Products

Refunds

Returns

Top Products

Top Categories

Recent Orders

Charts:

Revenue

Orders

Customers

Conversion

Average Order Value

Filters:

Today

Yesterday

7 Days

30 Days

This Month

Last Month

Custom Range

20. Reports

Create reports:

Sales

Orders

Products

Inventory

Customers

Tax

GST

Discounts

Coupons

Returns

Refunds

Wallet

Loyalty

Vendor

Commission

Profit

Export:

CSV

Excel

PDF

Respect subscription-level report access.

21. Staff & Roles

Create:

Admin

Store Manager

Order Manager

Inventory Manager

Accountant

Marketing

Customer Support

Custom Role

Granular permissions:

Example:

products.view
products.create
products.edit
products.delete

orders.view
orders.update
orders.cancel
orders.refund

customers.view
customers.edit

reports.sales
reports.profit

settings.manage


22. Branch Management

Enterprise+.

Each branch has:

Name

Address

Phone

Manager

Warehouse

Staff

Orders

Sales

Admin can view branch-wise reports.

23. Multi-Vendor System

Marketplace Plan only.

Tables:

vendors

vendor_users

vendor_documents

vendor_products

vendor_orders

vendor_commissions

vendor_wallets

vendor_wallet_transactions

vendor_withdrawals

vendor_reviews

24. Vendor Registration

Vendor fills:

Business Name

Owner Name

Mobile

Email

Address

GST

PAN

Bank Account

IFSC

Aadhaar / KYC documents

Logo

Store Banner

Status:

Pending

Approved

Rejected

Suspended

25. Vendor Dashboard

Vendor dashboard:

Sales

Orders

Products

Inventory

Earnings

Commission

Wallet

Withdrawals

Customers

Reviews

Reports

Store Settings

Vendor can only access their own data.

26. Commission System

Support:

Global Commission

Vendor Commission

Category Commission

Product Commission

Example:

Product Price = ₹1,000

Commission = 10%

Platform = ₹100

Vendor Earnings = ₹900

Create proper ledger entries instead of recalculating historical commission dynamically.

27. Vendor Withdrawals

Vendor enters:

Amount

Bank Account / UPI

Request

Admin:

Approve

Reject

Mark Paid

Maintain complete withdrawal history.

28. Multi-Vendor Orders

One customer order may contain products from multiple vendors.

Create:

Parent Order

Example:

ORD-10001

Sub-orders:

ORD-10001-V1
ORD-10001-V2
ORD-10001-V3

Each vendor can access only their own sub-order.

Admin sees the complete order.

29. Website Builder Settings

Allow businesses to configure:

Logo

Favicon

Business Name

Primary Color

Secondary Color

Homepage Banner

Social Links

Contact Information

Footer

SEO

Terms

Privacy Policy

Do not make them modify source code.

30. Custom Domain

Enterprise+ architecture.

Support:

store.example.com


and SaaS subdomain:

business.platform.com


Tenant resolution must support domain/subdomain architecture.

31. SEO

Create:

Dynamic Meta Titles

Dynamic Meta Descriptions

Canonical URLs

OpenGraph

Twitter Meta

Product Schema

Organization Schema

Breadcrumb Schema

Sitemap

robots.txt

SEO-Friendly Product URLs

Example:

/product/apple-iphone-17-pro
/category/mobile-phones


32. Notifications

Create notification architecture for:

New Order

Order Confirmed

Order Shipped

Order Delivered

Cancelled Order

Return Request

Refund

Low Stock

Subscription Expiry

Subscription Payment

Vendor Registration

Vendor Withdrawal

Channels:

In-App

Email

WhatsApp-ready

SMS-ready

33. Subscription Expiry Logic

If subscription expires:

Do not delete customer/business data.

Change tenant into restricted/read-only mode.

Allow:

Login

View Data

View Subscription

Renew Plan

Block:

New Products

New Orders Management Actions

New Staff

Premium Features

Show:

"Your subscription expired. Renew your plan to continue using all features."

34. Subscription Reminder

Send reminders:

7 days before expiry

3 days before expiry

1 day before expiry

Expiry date

After expiry

Use Supabase scheduled functions / cron architecture.

35. Admin SaaS Super Admin Panel

Create a separate Super Admin Panel for platform owner.

Pages:

Dashboard

Tenants

Subscription Plans

Subscriptions

Payments

Revenue

Trials

Expired Accounts

Suspended Accounts

Marketplace Vendors

Support Tickets

Feature Management

Usage Statistics

System Settings

Super Admin can:

Create Tenant

Suspend Tenant

Change Subscription

Extend Subscription

Add Trial

Override Limits

Update Plans

Update Feature Access

36. SaaS Revenue Dashboard

Show:

MRR

ARR

Active Subscriptions

Trial Accounts

New Subscriptions

Cancelled Subscriptions

Expired Accounts

Revenue by Plan

Subscription Growth

Churn Rate

37. Database Security

Enable RLS on all tenant-specific tables.

Every business record must include:

tenant_id uuid


Create helper function:

get_current_tenant_id()


and secure policies so that:

Tenant A → Tenant A records only
Tenant B → Tenant B records only
Vendor A → Vendor A records only
Customer → Their own records only


Never rely only on frontend filtering.

38. Audit Logs

Track:

Login

Product Created

Product Updated

Product Deleted

Order Updated

Refund

Stock Adjustment

Subscription Change

Vendor Approval

Staff Permission Change

Store:

user_id

tenant_id

action

entity

entity_id

old_data

new_data

ip

created_at

39. UI Requirements

Use a premium SaaS dashboard design.

Admin layout:

Collapsible Sidebar

Top Header

Search

Notifications

Profile Menu

Subscription Badge

Upgrade Button

Must support:

Desktop

Tablet

Mobile

Use:

Cards

Tables

Drawers

Dialogs

Dropdown Menus

Skeleton Loaders

Toast Notifications

Pagination

Search

Advanced Filters

40. Code Architecture

Use a scalable folder structure:

src/
 ├── components/
 ├── pages/
 ├── layouts/
 ├── modules/
 │   ├── products/
 │   ├── orders/
 │   ├── customers/
 │   ├── inventory/
 │   ├── vendors/
 │   ├── subscriptions/
 │   ├── reports/
 │   └── settings/
 ├── hooks/
 ├── services/
 ├── integrations/
 │   └── supabase/
 ├── types/
 ├── utils/
 ├── contexts/
 └── routes/


Do not create one massive component.

Use reusable components and hooks.

41. Required Supabase Deliverables

Generate:

Complete database SQL

Tables

Foreign Keys

Indexes

Database Functions

Triggers

RLS Policies

Storage Buckets

Storage Policies

Seed Data

Subscription Plan Seed Data

Supabase TypeScript Types

Edge Functions

Payment Webhooks

Subscription Validation Functions

42. Default Seed Plans

Seed:

Starter
₹999/month

Business
₹1,999/month

Professional
₹4,999/month

Enterprise
₹9,999/month

Multi-Vendor Marketplace
₹14,999/month


Allow Super Admin to modify prices later without changing frontend code.

43. Important Development Rules

Use TypeScript strict typing.

Do not use any unnecessarily.

Use proper loading states.

Use error boundaries.

Use React Query for server-state management.

Use reusable Supabase service functions.

Never expose Supabase service-role key in frontend.

Perform payment verification through Edge Functions.

Apply RLS to every sensitive table.

Protect admin routes.

Protect vendor routes.

Protect customer routes.

Validate subscription features server-side.

Validate subscription limits server-side.

Use transactions/RPC functions where financial data is updated.

Wallet and vendor earnings must use immutable transaction ledgers.

Do not trust prices sent from frontend during checkout.

Calculate final order amount securely on the backend.

44. Final Expected Product

The completed product should function as a commercial SaaS platform where a business can:

Register.

Select a subscription.

Create its online store.

Add products.

Receive customer orders.

Accept online/COD payments.

Manage customers.

Manage inventory.

Generate invoices.

View reports.

Add staff.

Upgrade subscriptions.

Configure website branding.

Use premium features according to its plan.

Upgrade to Enterprise for advanced multi-branch functionality.

Upgrade to Multi-Vendor Marketplace for vendor/seller functionality.

The project must be production-ready, modular, scalable and secure.

Build it step-by-step starting with:

Phase 1: Supabase database schema + RLS + SaaS tenant architecture.

Phase 2: Authentication + tenant onboarding + subscription system.

Phase 3: Admin dashboard + product/category/inventory modules.

Phase 4: Customer-facing e-commerce storefront.

Phase 5: Cart + checkout + payment + orders + invoice.

Phase 6: Customers + coupons + reports + staff permissions.

Phase 7: Wallet + loyalty + referral + returns/refunds.

Phase 8: Enterprise branch/warehouse modules.

Phase 9: Complete Multi-Vendor Marketplace.

Phase 10: Super Admin SaaS management panel + analytics + production security review.

Do not skip database security, RLS, subscription feature gating, payment security, tenant isolation, or backend validation.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/72b2cbee-0d19-4b9f-92f4-e4fb7d9ca351).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
