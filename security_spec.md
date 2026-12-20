# Security Specification — Islam Channel Member Profiles & Donation Pledges

## 1. Data Invariants
- Every `/users/{userId}` document and `/users/{userId}/pledges/{pledgeId}` subcollection document belongs exclusively to the verified Firebase Auth user whose `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
- Listing `/users` is strictly forbidden (`allow list: if false`) to prevent user enumeration and PII scraping.
- Listing `/users/{userId}/pledges` enforces `isVerifiedOwner(userId) && resource.data.uid == request.auth.uid` so cross-user queries are always denied at the rules layer.
- `UserProfile`: `uid`, `email`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`; all strings and allowed keys are strictly bounded in `isValidUserProfile()`.
- `DonationPledge`: `id` must match `{pledgeId}` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), `uid` must match `{userId}` (`request.auth.uid`), `amount` is bounded (`>= 1 && <= 100000`), `giftAidBonus` is strictly `0` unless `giftAid == true && currency == 'GBP'`, `note` is `<= 280` chars, `createdAt` equals `request.time`, and updates are completely disabled (`allow update: if false`) to keep pledge receipts immutable.

## 2. Red Team Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `get` or `list` on `/users/u1` or `/users/u1/pledges`
2. Authenticated user `u2` attempting `get`, `list`, `create`, or `delete` on `/users/u1/pledges/p1`
3. Unverified email user `u1` (`email_verified: false`) attempting `create` on `/users/u1` or `/users/u1/pledges/p1`
4. Authenticated user `u1` attempting `list` on `/users`
5. Identity spoofing: `u1` creating `/users/u1/pledges/p1` with `uid: "u2"` or mismatched `id: "p2"`
6. Shadow field injection: `u1` creating a profile or pledge with extra ghost field `isAdmin: true` or `verifiedPayment: true`
7. Oversized `note` (> 280 chars) or `displayName` (> 80 chars)
8. Invalid enum values (`currency: "BTC"`, `frequency: "weekly"`, `status: "refunded"`, `provider: "github"`)
9. Numeric tampering: `amount: -50` or `amount: 0` or `amount: 999999`, or non-zero `giftAidBonus` on a USD/EUR or non-Gift-Aid pledge
10. Client-forged `createdAt` not matching `request.time`
11. Attempting `update` on `/users/u1/pledges/p1` to alter `amount` or `referenceCode` after creation
12. Path variable poisoning: `{userId}` or `{pledgeId}` containing slashes/symbols or exceeding 128 chars
