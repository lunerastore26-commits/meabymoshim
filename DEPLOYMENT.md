# MEA deployment and account migration

This is a static GitHub Pages storefront using the existing MEA Firebase project.

## Before publishing under a different GitHub account

1. Download the repository ZIP from `https://github.com/lunerastore26-commits/meabymoshim/archive/refs/heads/main.zip`.
2. Create a new repository in the destination GitHub account and upload the ZIP contents (upload the files/folders themselves, not the ZIP file).
3. Keep the site files at the repository root so `index.html` is at the root.
4. In repository Settings → Pages, deploy from the `main` branch and `/(root)`.
5. Keep the `CNAME` file only if the domain is still `meabymoshim.in`. If using another domain, replace its contents with that exact domain.
6. Configure the domain's DNS as GitHub Pages instructs for the new repository owner. Enable Enforce HTTPS after DNS verification.

## Firebase remains MEA's existing project

The storefront is configured for Firebase project `mea-store-bymoshim`; moving the website source does not move or copy Firebase data.

In Firebase Console → Authentication → Settings → Authorized domains, add:
- the final custom domain (for example, `meabymoshim.in`)
- the new GitHub Pages hostname used during setup, if it will be used for testing

Confirm Email/Password sign-in is enabled and the owner account `meabymoshim@gmail.com` is verified.

## Firestore

The repository includes `firestore.rules`. Publish those rules in Firebase Console → Firestore Database → Rules. GitHub Pages does not publish Firestore rules automatically.

Test the complete flow with a test customer account:
1. Create/sign in to a customer account.
2. Add a product and select its size/colour.
3. Place a Cash on Delivery test order.
4. Confirm it appears in that customer's My Account page.
5. Sign in as the verified MEA owner and confirm the order appears in Manage → Orders.

## Important launch checks

- Checkout currently accepts Cash on Delivery only. No card or online payment data is collected.
- The order record is written to Firestore. Automatic Gmail order notifications are not configured by this static checkout.
- Product/media uploads currently use a Cloudinary account/preset configured in the management script. Before launch, replace it with a MEA-owned Cloudinary account and upload preset so MEA media is not stored in another brand's account.
- Never publish Firebase service-account private keys, passwords, OTPs, or secret API keys in this repository.
