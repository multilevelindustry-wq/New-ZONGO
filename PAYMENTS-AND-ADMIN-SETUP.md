# Zongo Paystack + PayPal production setup

## Included
- Server-side checkout initialization for Paystack and PayPal.
- Paystack signed webhook verification; PayPal server-side order capture.
- Purchases restricted to accounts whose `affiliateStatus` is `approved`.
- Admin-only affiliate approval and paid-order confirmation endpoints.
- Commission calculation occurs in a Firestore transaction only after admin confirms a payment-confirmed order.
- Seller and affiliate in-app notification documents are created after confirmation.

## Required deployment (not completed by editing this ZIP)
1. Install Firebase CLI and run `firebase init functions` in the project root, selecting JavaScript and Node 20; merge the supplied `functions` folder.
2. Set secrets: `firebase functions:secrets:set PAYSTACK_SECRET_KEY`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `PAYPAL_WEBHOOK_ID`. Use Paystack live keys and PayPal live app credentials only when ready.
3. Deploy `firebase deploy --only functions:api`.
4. Configure Paystack webhook to `https://REGION-PROJECT.cloudfunctions.net/api/paystack-webhook` and subscribe to charge.success.
5. Configure Firebase Hosting rewrite `/api/**` to the `api` function. The front-end uses `/api/create-payment`, `/api/capture-paypal`, `/api/admin/approve-affiliate`, and `/api/admin/confirm-sale`.
6. Set `YOUR_DOMAIN` fallback in functions/index.js to your HTTPS production domain. Configure PayPal return URLs and register the PayPal webhook in PayPal Developer Dashboard. The supplied code currently uses PayPal live API; switch both PayPal API hostnames to `https://api-m.sandbox.paypal.com` for sandbox testing.
7. Assign Firebase Auth custom claim `{admin:true}` to each trusted administrator using Firebase Admin SDK from a secure local environment. Never grant this claim from browser code.
8. Deploy reviewed Firestore rules. At minimum: clients must not create or update order payment/status/commission fields; only the trusted backend writes order status and commission. The existing starter rules need tightening before launch.

## Important limits
- Payment gateway credentials, PayPal webhook registration, Firebase Hosting rewrites, Firebase custom claims, domain, and production deployment are account-owner actions and cannot be completed from this ZIP.
- Paystack currency support and PayPal merchant-country/currency availability depend on your live merchant accounts.
- Payouts are not auto-transferred in this build. Commission balances are recorded after admin confirmation; actual Paystack Transfers or PayPal Payouts require beneficiary onboarding, payout approvals, transfer secrets, and reconciliation. Do not treat a displayed commission as cash paid out.
- Review tax, refund, dispute, stock-reservation and notification delivery policies before launch.
