# Zongo marketplace conversion

This ZIP converts the supplied AdReach advertising marketplace into Zongo, retaining the original shared stylesheet and existing authentication/Firebase setup where practical.

## Implemented
- Product marketplace homepage: up to 100 published and visible products, shuffled on each page load; search and category browsing.
- Product upload page with multi-image Cloudinary uploads, full description, category, brand, condition, seller price, stock, tags, shipping and returns, and variation rows with optional individual images/SKUs/prices/stock.
- Store price calculation: seller-entered base price × 1.25. Optional discount percentage appears on cards and product pages.
- Seller dashboard: product count, visible count, views, sales, product list and visibility toggle.
- Affiliate dashboard: referral-link builder, referred-order view, 15% commission display for verified orders.
- Product detail pages and direct order request creation.
- Admin sales verification page: commission is calculated when an administrator verifies an order, not trusted from the browser.
- Forty additional named marketplace/support pages.
- Legacy advertiser/publisher dashboard URLs redirect to seller/affiliate dashboards.
- `firestore.rules` starter rules for ownership and order verification.

## Existing project settings reused
- Firebase project: `neostore-81b57`
- Cloudinary cloud: `diqrjgobk`
- Cloudinary unsigned upload preset: `starcode`

## Important deployment steps
1. Publish `firestore.rules` in Firebase Console > Firestore Database > Rules and review them against your full admin workflow before going live.
2. The Cloudinary preset is unsigned. Restrict allowed formats, upload size, and folders in Cloudinary settings. For stronger control, use signed uploads from a trusted backend.
3. Direct purchase currently creates an order in `pending_verification`. There is no payment gateway configured in the supplied ZIP, so this build does not collect card/bank payments. Connect Paystack/Flutterwave/Stripe and verify payment with a trusted webhook before marking orders verified.
4. For production, move commission calculation and order verification to a trusted Cloud Function/backend. The included admin verification page is a starter workflow; secure admin access with Firebase custom claims (`admin`) and deploy matching Firestore rules.
5. Seller price is the base amount. The customer-facing pre-discount price is 125% of that amount. Discount is applied after the 25% uplift. Affiliate commission is 15% of the seller base price × verified quantity.
6. Affiliate commissions are displayed only for verified orders. No automated payouts are included because no payout provider or seller/affiliate payout details were present in the source project.


## Paystack + PayPal and updated marketplace workflow
See PAYMENTS-AND-ADMIN-SETUP.md and functions/ for trusted backend integration. Approved affiliate status is required to buy. Admin sales verification now uses Firebase Auth custom claim `admin:true`; it approves affiliate applications and confirms payment-confirmed orders. Commission and seller/affiliate notification records are created by the backend after admin confirmation. Configure secrets, webhook, Hosting rewrite and deploy Functions before testing live payments. Automated money payouts are not enabled until beneficiary and payout-provider setup is completed.
