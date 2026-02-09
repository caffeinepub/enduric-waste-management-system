# Specification

## Summary
**Goal:** Implement the Admin Households module with full household management (CRUD), list usability features, and a household detail view with QR code download/print.

**Planned changes:**
- Replace the Admin > Households placeholder page with a working households list that loads data from backend.listAllHouseholds().
- Add an “Add Household” flow with a form (householdId, wardNo, ownerName, mobileNo, propertyType, userCategory) that saves via backend.addHousehold().
- Add edit and delete actions for households, using backend.updateHousehold(householdId, household) and backend.deleteHousehold(householdId) with confirmation and list refresh.
- Add ward filtering (dropdown populated from backend.listWards()) and simple text search over householdId and ownerName (client-side filtering acceptable).
- Add navigation from the households list to a household detail route (/admin/households/$householdId).
- Replace the household detail placeholder page to load via backend.getHousehold(householdId), show household fields, handle “not found”, and provide a labeled QR code encoding householdId with browser download (PNG) and print support.
- Ensure all user-facing text is English and errors are shown in a user-friendly way without crashing; keep layouts usable on smaller screens.

**User-visible outcome:** Admin users can manage households from /admin/households (view/search/filter/add/edit/delete) and open /admin/households/<householdId> to see household details plus a scannable QR code they can download or print.
