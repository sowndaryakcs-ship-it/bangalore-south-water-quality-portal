# Security Specification — Bangalore South Urban Water Quality Portal

## 1. Data Invariants & Relationship Map

- **User Profiles (`/users/{userId}`)**: Contains PII (`email`, `phone`). Strictly isolated to `isOwner(userId) || isAdmin()`. Users cannot self-assign `role: 'admin'` on creation or escalate their role on update.
- **Administrator Access Control**: Strictly restricted to verified (`email_verified == true`) accounts belonging to the 4 project team members (`jayashreec874@gmail.com`, `mail2harinib@gmail.com`, `hemap2813@gmail.com`, `sowndarya.kcs@gmail.com`). Legacy `/admins` and `/officials` creation is disabled (`allow create, update: if false`).
- **Complaints (`/complaints/{complaintId}`)**: Publicly trackable community water quality complaints without PII.
  - Author integrity: `authorId == request.auth.uid` when signed in or `'guest_citizen'` for direct citizen submissions; immutable on update.
  - Initial state lock: New complaints MUST start with `status == 'Pending'` and `visibility == 'public'` and empty/absent `adminNotes`.
  - Tiered update rules:
    - Complaint owner can only edit `description` and `affectedHouseholds` (plus `updatedAt`) while `existing().status == 'Pending'`.
    - Admins (`isAdmin()`) can update `status` (`Pending`, `Under Review`, `Resolved`), `adminNotes`, `localityId`, `localityName`, `category`, `assignedDepartment`, `urgency`, `waterSource`, `affectedHouseholds`, `description`, and `evidenceNote` (plus `updatedAt`), while `referenceCode`, `authorId`, `createdAt`, and `visibility` remain immutable.
  - Terminal state lock: Once `existing().status == 'Resolved'`, non-admins cannot modify the complaint.
- **Complaint Private Contact (`/complaints/{complaintId}/privateContact/{contactId}`)**: Master Gate relational subcollection isolating citizen PII (`contactInfo`). Verifies parent complaint existence via `get()`. Readable and writable only by the parent complaint's `authorId` or `isAdmin()`.
- **Water Quality Observations (`/observations/{observationId}`)**: Live community & field physico-chemical readings (`pH`, `tds`, `turbidity`, `residualChlorine`) with strict numeric bounds (`ph` 0–14, `tds` 0–5000, `turbidity` 0–100, `residualChlorine` 0–5). Observations sync immediately without an admin verification step; authors must match `request.auth.uid` on create, update, and delete.
- **Live Advisories (`/alerts/{alertId}`)**: Published, toggled, and deleted exclusively by `isAdmin()`. Public list queries strictly require `existing().active == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Self-Assigned Admin Role**: Citizen creates `/users/{uid}` with `role: 'admin'`.
2. **Role Escalation Update**: Citizen updates own `/users/{uid}` to change `role` from `'citizen'` to `'admin'`.
3. **PII Cross-User Read**: Authenticated User B attempts `get` on `/users/{userA}` or `/complaints/{id}/privateContact/details`.
4. **Email Spoofing Attack**: User with team email `sowndarya.kcs@gmail.com` and `email_verified: false` attempts admin write on `/alerts/{id}`.
5. **Shadow Field Injection**: Citizen creates `/complaints/{id}` with extra ghost field `isOfficial: true`.
6. **Status Shortcutting on Create**: Citizen creates `/complaints/{id}` with `status: 'Resolved'` instead of `'Pending'`.
7. **Author Spoofing**: User A creates `/complaints/{id}` with `authorId: 'userB'`.
8. **Terminal State Tampering**: Citizen attempts to modify a complaint whose `status` is already `'Resolved'`.
9. **Client Timestamp Forgery**: Citizen creates `/observations/{id}` with a backdated `createdAt` not equal to `request.time`.
10. **Out-of-Bounds Sensor Reading**: Non-admin citizen creates `/observations/{id}` with invalid reading `ph: 25` (`> 14`).
11. **Resource / ID Poisoning**: Attacker writes to `/complaints/{150-char-invalid-id}` or injects a 2000-char `description`.
12. **Orphaned Private Contact**: User creates `/complaints/nonexistent/privateContact/details` without a parent complaint owned by them.
