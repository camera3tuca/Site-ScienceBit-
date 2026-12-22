# Security Specification — ScienceBit Content Hub

## 1. Data Invariants
1. **Default Deny**: All paths not explicitly matched are denied for read and write.
2. **Public vs. Draft Isolation**: Only documents in `/articles/{articleId}` with `status == 'published'` are readable (`get` and `list`) by unauthenticated or non-admin users. Draft articles (`status == 'draft'`) are strictly readable only by verified admins.
3. **Verified Admin Writes Only**: Creating, updating, or deleting `/articles/{articleId}` or `/admins/{adminId}` requires `request.auth != null`, `request.auth.token.email_verified == true`, and membership in the verified admin gate (`camera3.tuca@gmail.com` or `/admins/{uid}`).
4. **Schema & Volumetric Integrity**: Every string field has strict `.size()` bounds, `slug` matches `^[a-z0-9-]+$`, `appPlayUrl` matches `^https://play\.google\.com/store/apps/.*$`, `tags` has `<= 8` items, and shadow/unknown keys are rejected via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.
5. **Immutable & Server-Enforced Timestamps**: `createdAt` and `authorId` are immutable after create; `createdAt == request.time` on create and `updatedAt == request.time` on create/update.
6. **Path ID Hardening**: All single-document operations enforce `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous visitor tries `setDoc(/articles/hack-1, validPayload)`.
2. **Non-Admin Authenticated Create**: Signed-in user `random@gmail.com` (verified) tries creating an article.
3. **Email Spoofing (Unverified Admin)**: Token has `email: "camera3.tuca@gmail.com"` with `email_verified: false`.
4. **Draft Leak via Get**: Unauthenticated user tries `getDoc(/articles/draft-1)` where `status == 'draft'`.
5. **Draft Leak via Unfiltered List**: Unauthenticated user queries `collection('articles')` without `where('status', '==', 'published')`.
6. **Shadow Field Injection on Create**: Admin creates an article including extra field `isFeaturedSuper: true`.
7. **Shadow Field Injection on Update**: Admin updates an article adding an unlisted field `views: 999999`.
8. **Author Spoofing**: Admin creates an article setting `authorId` to another UID (`"someone-else-uid"`).
9. **Immutable Field Tampering**: Admin updates an existing article attempting to alter `createdAt` or `authorId`.
10. **Client Timestamp Forgery**: Admin creates an article passing a backdated `createdAt` instead of `serverTimestamp()`.
11. **Value & Size Poisoning**: Admin creates/updates an article with a `title` > 160 chars, invalid `appPlayUrl` (`javascript:alert(1)`), or `tags` array with 20 elements.
12. **Privilege Escalation on `/admins`**: Non-admin signed-in user tries creating `/admins/{theirUid}` with `{ role: "admin" }`.
