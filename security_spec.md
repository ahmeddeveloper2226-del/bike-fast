# Bike Fast Security Specification

## 1. Data Invariants
- Only verified admins (`ahmedmmohamed082@gmail.com` or UID in `/admins`) may create, edit, or delete `/products/{productId}`.
- `/products/{productId}` is publicly readable (`get`, `list`) for the showroom catalog.
- Any visitor may submit a new order via `create` on `/orders/{orderId}` ONLY if the payload satisfies `isValidOrder`, forces `status == 'new'`, uses `request.time` for timestamps, and matches `totalPriceEgp == unitPriceEgp * quantity`.
- `/orders/{orderId}` holds private customer PII (`clientName`, `clientPhone`, `clientAddress`, `notes`). Reading, listing, updating, or deleting orders is locked strictly to verified admins.
- `createdAt` is immutable on both `products` and `orders`.
- Non-admin users may never read or write `/admins/{adminId}` or self-assign admin privileges.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated product `create` on `/products/bike-1` -> **DENIED**
2. Authenticated non-admin product `update` or `delete` -> **DENIED**
3. Product `create` with spoofed `email_verified: false` matching admin email -> **DENIED**
4. Product `create` with shadow field `{ ..., isFeaturedAdmin: true }` -> **DENIED**
5. Product `create` with `imageUrl: "javascript:alert(1)"` -> **DENIED**
6. Product `create` with negative price `priceEgp: -100` -> **DENIED**
7. Product `update` modifying immutable `createdAt` -> **DENIED**
8. Order `create` with manipulated status `{ ..., status: "completed" }` -> **DENIED**
9. Order `create` with tampered total `{ unitPriceEgp: 50000, quantity: 2, totalPriceEgp: 100 }` -> **DENIED**
10. Unauthenticated or non-admin `get` / `list` on `/orders` (PII scrape attempt) -> **DENIED**
11. Order `update` by admin changing `clientPhone` or adding ghost field -> **DENIED** (only `status` and `updatedAt` allowed)
12. Non-admin `create` on `/admins/{myUid}` (privilege escalation) -> **DENIED**
