# Security Specification — Pustaka Cendekia (Member & Admin RBAC)

## 1. Data Invariants

1. **Master Role Source of Truth**: Admin privileges are verified strictly via `/admins/{uid}` document existence OR the verified bootstrap admin email (`mibnufebrian16@gmail.com` with `email_verified == true`). Client-supplied role fields are forbidden.
2. **PII Isolation**: `/users/{userId}` contains email and member details; `get` is strictly restricted to the owning user or an admin, and `list` is strictly restricted to admins.
3. **Master Gate on Subcollections**: `/users/{userId}/savedBooks/{bookId}` and `/users/{userId}/eventRegistrations/{eventId}` require the parent `/users/{userId}` document to exist.
4. **Catalog Integrity**: `/catalogBooks/{bookId}` holds strictly public bibliographic metadata with zero PII. Only verified admins may create, update, or delete records.
5. **Reservation State Integrity**:
   - Creating a reservation requires an existing `/users/{uid}` profile, `userId == request.auth.uid`, `status == 'Menunggu'`, `adminNote == ''`, and server timestamps (`request.time`).
   - Members can only cancel their own `'Menunggu'` reservations (`affectedKeys().hasOnly(['status', 'updatedAt'])`).
   - Terminal states (`Dikembalikan`, `Dibatalkan`) are locked against non-admin updates.
   - Only admins can transition reservations to `Disetujui`, `Diambil`, `Dikembalikan`, or write `adminNote`.
6. **Service Request & Contact Integrity**:
   - Members can only create with initial status (`Menunggu` / `Baru`), empty admin notes/replies, and `userId == request.auth.uid`.
   - Members can only read/list their own records (`resource.data.userId == request.auth.uid`); admins can read/list and update status/responses.
7. **Strict Validation & Temporal Integrity**: Every write calls its `isValid[Entity](incoming())` helper first, validates key sets (`hasAll`/`hasOnly`), bounds all string/list lengths, validates IDs with `isValidId()`, preserves immutable fields (`uid`, `userId`, `createdAt`), and enforces server timestamps (`request.time`).

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Payload Summary | Expected Result |
|---|---------------|-------------|-----------------|-----------------|
| 1 | Self-Promotion to Admin | `/admins/{attackerUid}` | `{ uid: attackerUid, email: "a@b.com", grantedBy: attackerUid, createdAt: serverTime }` | `PERMISSION_DENIED` |
| 2 | Shadow Field Injection on Profile | `/users/{uid}` | Valid profile + `{ isAdmin: true, role: "admin" }` | `PERMISSION_DENIED` |
| 3 | PII Cross-Read | `/users/{victimUid}` | `get` by another authenticated non-admin user | `PERMISSION_DENIED` |
| 4 | Unscoped Member List Scraping | `/reservations` | `list` without `where('userId', '==', uid)` by non-admin | `PERMISSION_DENIED` |
| 5 | Identity Spoofing on Reservation | `/reservations/rsv-1` | `{ userId: victimUid, status: "Menunggu", ... }` | `PERMISSION_DENIED` |
| 6 | State Shortcutting on Reservation Create | `/reservations/rsv-2` | `{ userId: uid, status: "Disetujui", ... }` | `PERMISSION_DENIED` |
| 7 | Member Self-Approval Update | `/reservations/rsv-3` | Update `status` from `"Menunggu"` to `"Disetujui"` by owner | `PERMISSION_DENIED` |
| 8 | Terminal State Reopening | `/reservations/rsv-done` | Owner updates `"Dikembalikan"` reservation to `"Dibatalkan"` | `PERMISSION_DENIED` |
| 9 | Unverified Admin Email Spoof | `/catalogBooks/bk-evil` | Request with `email == bootstrapAdmin` and `email_verified == false` | `PERMISSION_DENIED` |
| 10 | Resource Poisoning (Oversized ID / String) | `/reservations/{150-char-id}` | Valid keys with `bookTitle` > 200 chars or invalid ID chars | `PERMISSION_DENIED` |
| 11 | Client-Forged Timestamp | `/serviceRequests/sr-1` | `createdAt` set to past client timestamp instead of `request.time` | `PERMISSION_DENIED` |
| 12 | Value Poisoning on Allowed Update Key | `/users/{uid}` | Update `displayName` to integer `12345` or 500-char string | `PERMISSION_DENIED` |
