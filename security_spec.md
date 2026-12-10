# Firestore Security Specification — GSM Simulator Cloud Save (Production Hardened + Spark Free-Tier Safe)

## 1. Data Invariants
1. A `CloudSave` document at `/cloudSaves/{userId}` can ONLY be read (`get`), created, updated, or deleted by an authenticated, email-verified, non-anonymous user whose `request.auth.uid == userId`.
2. Listing `/cloudSaves` (`allow list`) is strictly denied (`false`) so no user can enumerate or scrape other players' saves.
3. No PII (`email`, `phone`, `address`) is stored in `/cloudSaves/{userId}`.
4. `ownerId` MUST match both `{userId}` and `request.auth.uid`, and is immutable on update.
5. `createdAt` MUST equal `request.time` on create and is immutable on update (`incoming().createdAt == existing().createdAt`).
6. `updatedAt` MUST equal `request.time` on both create and update (client-forged timestamps are rejected).
7. **Spark Free-Tier Anti-Flood Rate Limit:** Updates MUST wait at least 15 seconds after the previous `updatedAt` (`request.time >= existing().updatedAt + duration.value(15, 's')`), blocking rapid-fire write-quota exhaustion scripts.
8. **Cross-Field Integrity & Anti-Bloat Bounds:** Top-level summary fields (`day`, `cash`, `reputation`, `level`, `totalPhonesSold`) MUST equal their counterparts inside `shopState`, `schemaVersion` cannot be downgraded (`>= 8` and `>= existing().schemaVersion`), and every major array inside `shopState` has a strict length ceiling to protect Spark's 1 GiB storage cap.

## 2. Adversarial Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated Read:** `GET /cloudSaves/user_a` with `auth = null`.
2. **Cross-User Read (IDOR):** `GET /cloudSaves/user_b` authenticated as `user_a`.
3. **Collection Enumeration (`list`):** `LIST /cloudSaves` authenticated as `user_a`.
4. **Unverified Email or Anonymous Token Write:** `CREATE /cloudSaves/user_a` with `email_verified = false` or `sign_in_provider = "anonymous"`.
5. **Identity Spoofing on Create:** `CREATE /cloudSaves/user_a` with `ownerId: "user_b"`.
6. **Shadow Field Injection on Create:** `CREATE /cloudSaves/user_a` including ghost field `isAdmin: true`.
7. **Shadow Field Injection on Update:** `UPDATE /cloudSaves/user_a` modifying `{ cash: 5000, isVip: true }`.
8. **Immutable Field Tampering (`ownerId`):** `UPDATE /cloudSaves/user_a` changing `ownerId` from `user_a` to `user_b`.
9. **Immutable Field Tampering (`createdAt`):** `UPDATE /cloudSaves/user_a` changing `createdAt` to a newer timestamp.
10. **Forged Server Timestamp (`updatedAt`):** `CREATE` or `UPDATE /cloudSaves/user_a` with a client-supplied timestamp instead of `request.time`.
11. **Path/ID Poisoning:** `CREATE /cloudSaves/user_a/../admin` or a 200-character invalid ID.
12. **Type & Size Poisoning:** `UPDATE /cloudSaves/user_a` with `shopName` of 500 characters or `shopState: "raw_json_string"` instead of a native Map.
13. **Spark Write-Flood / Quota Drain Attack:** Two consecutive `UPDATE /cloudSaves/user_a` calls 2 seconds apart (`< 15s` cooldown).
14. **Cross-Field Spoofing:** `CREATE /cloudSaves/user_a` with top-level `cash: 999999` while `shopState.cash: 1000`.
15. **Storage Bloat / Denial-of-Wallet:** `UPDATE /cloudSaves/user_a` with `shopState.inventory` containing 500 items (`> 200` ceiling).
16. **Schema Version Downgrade:** `UPDATE /cloudSaves/user_a` changing `schemaVersion` from `8` down to `1`.
