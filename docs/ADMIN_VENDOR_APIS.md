# Admin Vendor Management APIs

## 1. Overview

**Base URL:** `/api/admin/vendors`

All endpoints require Firebase authentication and an authenticated application user with the `admin` or `super_admin` role.

### Authentication

Include the Firebase ID token:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

The router applies:

1. `verifyFirebaseToken`
2. `requireAuth`
3. `requireRole("admin", "super_admin")`

---

## 2. List Vendor Applications

**Method:** `GET`
**Endpoint:** `/api/admin/vendors`

Returns a paginated list of vendor applications.

### Query parameters

| Parameter | Default | Description |
|---|---|---|
| `status` | `pending` | `pending`, `approved`, `rejected`, `all` |
| `search` | — | Searches business name or public Vendor ID |
| `city` | — | Case-insensitive city filter |
| `state` | — | Case-insensitive state filter |
| `categoryId` | — | Valid MongoDB ObjectId |
| `eventTypeId` | — | Valid MongoDB ObjectId |
| `isActive` | — | `true` or `false` |
| `isSuspended` | — | `true` or `false` |
| `page` | `1` | Positive integer |
| `limit` | `10` | Integer between 1 and 50 |

### Example

```http
GET /api/admin/vendors?status=pending&city=Mumbai&page=1&limit=10
```

### Success response — 200

```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "data": [
    {
      "_id": "VENDOR_OBJECT_ID",
      "businessName": "Example Events",
      "approvalStatus": "pending",
      "isActive": false,
      "isSuspended": false,
      "userId": {
        "fullName": "Example User",
        "phoneNumber": "9999999999",
        "email": "example@example.com"
      }
    }
  ]
}
```

### Behavior

- Excludes soft-deleted vendors.
- Sorts results by creation date, newest first.
- Supports business name and public Vendor ID search.
- Supports location, category, event type, active-status and suspension filters.
- Returns pagination metadata.

---

## 3. Export Vendors as CSV

**Method:** `GET`
**Endpoint:** `/api/admin/vendors/export`

Downloads matching vendor records as a CSV file.

Uses the vendor-list filters, except pagination.

### Example

```http
GET /api/admin/vendors/export?status=approved&state=Maharashtra
```

### CSV columns

1. Vendor ID
2. Business Name
3. Contact Name
4. Phone Number
5. Email
6. City
7. State
8. Approval Status
9. Active
10. Registration Date

The response includes a UTF-8 BOM and protects against spreadsheet formula injection.

### Download headers

```http
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="vendors-export.csv"
```

---

## 4. Get Vendor Application Details

**Method:** `GET`
**Endpoint:** `/api/admin/vendors/:id`

Returns vendor details, populated references and the associated onboarding record, including submitted KYC document metadata.

### Example

```http
GET /api/admin/vendors/VENDOR_OBJECT_ID
```

### Success response — 200

```json
{
  "success": true,
  "data": {
    "_id": "VENDOR_OBJECT_ID",
    "businessName": "Example Events",
    "approvalStatus": "pending",
    "isActive": false,
    "isSuspended": false,
    "userId": {
      "fullName": "Example User",
      "phoneNumber": "9999999999",
      "email": "example@example.com"
    },
    "categoryIds": [],
    "eventTypeIds": [],
    "reviewedBy": null,
    "onboarding": {
      "businessName": "Example Events",
      "status": "pending",
      "documents": {
        "pan": {
          "secureUrl": "DOCUMENT_SECURE_URL",
          "originalName": "pan-document.pdf",
          "status": "pending",
          "rejectionReason": "",
          "uploadedAt": "2026-12-22T10:00:00.000Z",
          "reviewedAt": null
        },
        "gst": {
          "secureUrl": "",
          "originalName": "",
          "status": "not_submitted"
        },
        "businessLicense": {
          "secureUrl": "",
          "originalName": "",
          "status": "not_submitted"
        }
      }
    }
  }
}
```

The response is illustrative. Document fields depend on the stored onboarding record.

### Populated fields

- `userId`: `fullName`, `phoneNumber`, `email`
- `categoryIds`: `name`, `slug`
- `eventTypeIds`: `name`, `slug`
- `reviewedBy`, `suspendedBy`, `reactivatedBy`: `fullName`
- `onboarding`: associated vendor onboarding record, when available

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor application not found |

Soft-deleted vendors are excluded.

---

## 5. Approve Vendor Application

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/approve`

Approves a pending vendor and activates the configured free Basic subscription.

### Example

```http
PATCH /api/admin/vendors/VENDOR_OBJECT_ID/approve
```

No request body required.

### Behavior

- Only pending, non-deleted vendors can be approved.
- Requires an active subscription plan named `BASIC`.
- Checks for an existing active subscription.
- Sets vendor approval status to `approved`.
- Activates the vendor.
- Records the reviewing admin and review timestamp.
- Activates or creates the Basic subscription.
- Sets the subscription amount to zero and expiry to one year after approval.
- Vendor and subscription updates use a MongoDB transaction.

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor application not found |
| 409 | Application already reviewed |
| 409 | Active Basic plan not configured |
| 409 | Vendor already has an active subscription |

---

## 6. Reject Vendor Application

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/reject`

Rejects a pending vendor application.

### Request body

```json
{
  "rejectionReason": "Required reason for rejecting the application"
}
```

`rejectionReason` must be a non-empty string. Leading and trailing whitespace is removed.

### Behavior

- Only pending, non-deleted vendors can be rejected.
- Sets `approvalStatus` to `rejected`.
- Sets `isActive` to `false`.
- Saves the rejection reason.
- Records the reviewing admin and review timestamp.

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID or rejection reason |
| 404 | Vendor application not found |
| 409 | Application already reviewed |

---

## 7. Activate or Deactivate Vendor

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/activation`

Changes the activation status of an approved vendor.

### Request body

Activate:

```json
{
  "isActive": true
}
```

Deactivate:

```json
{
  "isActive": false
}
```

The body must contain exactly one property, `isActive`, with a Boolean value.

### Behavior

- Only approved, non-deleted vendors can be activated or deactivated.
- Changes `isActive` only.
- Does not change approval status or subscription.

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID or request body |
| 404 | Vendor not found |
| 409 | Vendor is not approved |

---

## 8. Suspend Vendor

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/suspend`

Suspends a vendor account.

### Behavior

- Records the suspension state and suspension metadata.
- Suspended vendors are excluded from customer-facing vendor listings and customer vendor-detail access.
- New customer enquiries cannot be created for suspended vendors.
- Suspended vendors cannot receive new lead assignments.
- Vendor login remains accessible.
- Existing vendor account access is not replaced with a new authentication flow.

Suspension fields:

| Field | Description |
|---|---|
| `isSuspended` | Whether the vendor is suspended |
| `suspensionReason` | Stored suspension reason |
| `suspendedAt` | Suspension timestamp |
| `suspendedBy` | Admin who performed the suspension |

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor not found |
| 409 | Vendor cannot be suspended in its current state |

---

## 9. Reactivate Vendor

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/reactivate`

Reactivates a previously suspended vendor.

### Behavior

- Removes the suspended state.
- Records the reactivation timestamp and admin.
- Restores eligibility for customer-facing listings, enquiries and lead assignment, subject to the vendor's other account conditions.

Reactivation fields:

| Field | Description |
|---|---|
| `isSuspended` | Set to `false` |
| `reactivatedAt` | Reactivation timestamp |
| `reactivatedBy` | Admin who performed the reactivation |

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor not found |
| 409 | Vendor is not eligible for reactivation |

---

## 10. Review Vendor KYC Document

**Method:** `PATCH`
**Endpoint:** `/api/admin/vendors/:id/documents/:documentType/review`

Allows an admin to approve or reject a submitted vendor KYC document.

### Supported document types

| Document type | Description |
|---|---|
| `pan` | PAN document |
| `gst` | GST document |
| `businessLicense` | Business license document |

### Approve a document

```http
PATCH /api/admin/vendors/VENDOR_OBJECT_ID/documents/pan/review
Content-Type: application/json
```

```json
{
  "status": "approved"
}
```

### Reject a document

```http
PATCH /api/admin/vendors/VENDOR_OBJECT_ID/documents/pan/review
Content-Type: application/json
```

```json
{
  "status": "rejected",
  "rejectionReason": "The uploaded document is unclear."
}
```

### Validation rules

- Vendor ID must be a valid MongoDB ObjectId.
- Document type must be `pan`, `gst` or `businessLicense`.
- Status must be `approved` or `rejected`.
- A rejection reason is required when rejecting a document.
- Rejection reason cannot exceed 500 characters.
- The document must have a stored Cloudinary public ID.
- Only documents with status `pending` can be reviewed.

### Success response — 200

```json
{
  "success": true,
  "message": "Vendor pan document approved successfully.",
  "data": {
    "status": "approved",
    "rejectionReason": "",
    "reviewedAt": "2026-12-22T10:00:00.000Z"
  }
}
```

### Error responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID, document type or status |
| 400 | Missing rejection reason or reason exceeds 500 characters |
| 404 | Vendor not found |
| 409 | Document not found or not awaiting review |
---

---

##  View Vendor KYC Document

**Method:** `GET`

**Endpoint:** `/api/admin/vendors/:id/documents/:documentType/view`

Allows an authorized admin or super_admin to view a vendor's submitted KYC document.

### Supported document types

- `pan`
- `gst`
- `businessLicense`

### Example

```http
GET /api/admin/vendors/VENDOR_OBJECT_ID/documents/pan/view

## 11. Get Vendor Dashboard Statistics

**Method:** `GET`
**Endpoint:** `/api/admin/vendors/dashboard/stats`

No query parameters or request body required.

### Success response — 200

```json
{
  "success": true,
  "message": "Vendor dashboard statistics fetched successfully.",
  "data": {
    "totalVendors": 100,
    "pendingVendors": 20,
    "approvedVendors": 60,
    "rejectedVendors": 20,
    "activeVendors": 45,
    "inactiveVendors": 35,
    "suspendedVendors": 12,
    "newVendors": 12,
    "newVendorsPeriod": "Last 30 days"
    "freeVendors": 55,
"paidVendors": null,
"paidVendorCountAvailable": false
  }
}
```

The values are illustrative.

| Field | Description |
|---|---|
| `totalVendors` | All non-deleted vendors |
| `pendingVendors` | Pending vendors |
| `approvedVendors` | Approved vendors |
| `rejectedVendors` | Rejected vendors |
| `activeVendors` | Approved, active, non-suspended vendors |
| `inactiveVendors` | Approved, inactive, non-suspended vendors |
| `suspendedVendors` | Suspended approved vendors |
| `newVendors` | Vendors registered within the last 30 days |
| `newVendorsPeriod` | Fixed label: `Last 30 days` |

Suspended vendors are counted separately from active and inactive vendors.

---

## 12. Get Vendor Location Statistics

**Method:** `GET`
**Endpoint:** `/api/admin/vendors/location-stats`

No query parameters or request body required.

### Success response — 200

```json
{
  "success": true,
  "message": "Vendor location statistics fetched successfully.",
  "data": {
    "totalVendors": 2,
    "totalLocations": 1,
    "locations": [
      {
        "city": "Mumbai",
        "state": "Maharashtra",
        "totalVendors": 2,
        "pendingVendors": 1,
        "approvedVendors": 1,
        "rejectedVendors": 0,
        "activeVendors": 0,
        "inactiveVendors": 0,
        "suspendedVendors": 1
      }
    ]
  }
}
```

The values are illustrative.

### Location fields

| Field | Description |
|---|---|
| `city` | Vendor city |
| `state` | Vendor state |
| `totalVendors` | Total vendors in the location |
| `pendingVendors` | Pending vendors |
| `approvedVendors` | Approved vendors |
| `rejectedVendors` | Rejected vendors |
| `activeVendors` | Active, non-suspended vendors |
| `inactiveVendors` | Inactive, non-suspended vendors |
| `suspendedVendors` | Suspended vendors |

### Behavior

- Excludes soft-deleted vendors.
- Groups by city and state.
- Missing or blank city/state values become `Unknown`.
- Sorts by state, then city.
- Reports location-wise vendor distribution, not revenue or performance analytics.

---

## 13. Common Notes

1. All endpoints require an authenticated admin or super admin.
2. Vendor queries exclude soft-deleted records where applicable.
3. IDs must be valid MongoDB ObjectIds where specified.
4. Unexpected errors are passed to the centralized error handler.
5. Response examples are illustrative; actual document fields depend on stored data.
6. KYC document review and KYC document upload are separate operations. Upload integration is not covered by these endpoints.

---

## 14. Endpoint Summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/vendors` | List and filter vendor applications |
| GET | `/api/admin/vendors/export` | Export vendor records as CSV |
| GET | `/api/admin/vendors/:id` | Get vendor details and onboarding documents |
| PATCH | `/api/admin/vendors/:id/approve` | Approve vendor application |
| PATCH | `/api/admin/vendors/:id/reject` | Reject vendor application |
| PATCH | `/api/admin/vendors/:id/activation` | Activate or deactivate vendor |
| PATCH | `/api/admin/vendors/:id/suspend` | Suspend vendor |
| PATCH | `/api/admin/vendors/:id/reactivate` | Reactivate vendor |
| PATCH | `/api/admin/vendors/:id/documents/:documentType/review` | Review a KYC document |
| GET | `/api/admin/vendors/dashboard/stats` | Get vendor dashboard statistics |
| GET | `/api/admin/vendors/location-stats` | Get city/state vendor distribution |
