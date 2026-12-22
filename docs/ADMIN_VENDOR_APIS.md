# Admin Vendor Management APIs

## Overview

**Base URL:** `/api/admin/vendors`

All endpoints require Firebase authentication and an authenticated application user with the `admin` or `super_admin` role.

### Authentication

Include the Firebase ID token in the request header:

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
```

The router applies:
1. `verifyFirebaseToken`
2. `requireAuth`
3. `requireRole("admin", "super_admin")`

---

## 1. List Vendor Applications

**Method:** GET  
**Endpoint:** `/api/admin/vendors`

Returns a paginated list of vendor applications.

### Query Parameters

| Parameter | Default | Description |
|---|---|---|
| `status` | `pending` | `pending`, `approved`, `rejected`, `all` |
| `search` | — | Searches business name or public Vendor ID |
| `city` | — | Case-insensitive city filter |
| `state` | — | Case-insensitive state filter |
| `categoryId` | — | Valid MongoDB ObjectId |
| `eventTypeId` | — | Valid MongoDB ObjectId |
| `isActive` | — | `true` or `false` |
| `page` | `1` | Positive integer |
| `limit` | `10` | Integer between 1 and 50 |

### Example Request

```http
GET /api/admin/vendors?status=pending&city=Mumbai&page=1&limit=10
```

### Success Response — 200

```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1,
  "filters": {
    "status": "pending",
    "search": null,
    "city": "Mumbai",
    "state": null,
    "categoryId": null,
    "eventTypeId": null,
    "isActive": null
  },
  "data": [
    {
      "_id": "VENDOR_OBJECT_ID",
      "businessName": "Example Events",
      "approvalStatus": "pending",
      "isActive": false,
      "userId": {
        "fullName": "Example User",
        "phoneNumber": "9999999999",
        "email": "example@example.com"
      }
    }
  ]
}
```

The vendor object contains the vendor document fields, excluding `__v`. `userId` is populated with `fullName`, `phoneNumber`, and `email`.

### Behavior
- Excludes soft-deleted vendors.
- Sorts results by `createdAt` descending.
- Supports search by business name or public Vendor ID.
- Supports city, state, category, event type, and active-status filters.
- Returns pagination metadata.

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid status or pagination |
| 400 | Invalid category or event type ID |
| 400 | Invalid `isActive` value |

---

## 2. Export Vendors as CSV

**Method:** GET  
**Endpoint:** `/api/admin/vendors/export`

Downloads matching vendor records as a CSV file.

### Query Parameters

Uses the same filters as the vendor listing API, except pagination is not supported.

- `status`
- `search`
- `city`
- `state`
- `categoryId`
- `eventTypeId`
- `isActive`

Default status is `pending`.

### Example Request

```http
GET /api/admin/vendors/export?status=approved&state=Maharashtra
```

### CSV Columns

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

### Download Headers

```http
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="vendors-export.csv"
```

The CSV includes a UTF-8 BOM and protects against spreadsheet formula injection.

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor status |
| 400 | Invalid category or event type ID |
| 400 | Invalid `isActive` value |

---

## 3. Get Vendor Application Details

**Method:** GET  
**Endpoint:** `/api/admin/vendors/:id`

Returns details for one vendor application.

### Path Parameter

`id` — Vendor MongoDB ObjectId.

### Example Request

```http
GET /api/admin/vendors/VENDOR_OBJECT_ID
```

### Success Response — 200

```json
{
  "success": true,
  "data": {
    "_id": "VENDOR_OBJECT_ID",
    "businessName": "Example Events",
    "approvalStatus": "pending",
    "isActive": false,
    "userId": {
      "fullName": "Example User",
      "phoneNumber": "9999999999",
      "email": "example@example.com"
    },
    "categoryIds": [
      {
        "_id": "CATEGORY_OBJECT_ID",
        "name": "Photography",
        "slug": "photography"
      }
    ],
    "eventTypeIds": [
      {
        "_id": "EVENT_TYPE_OBJECT_ID",
        "name": "Wedding",
        "slug": "wedding"
      }
    ],
    "reviewedBy": null
  }
}
```

Populated fields:
- `userId`: `fullName`, `phoneNumber`, `email`
- `categoryIds`: `name`, `slug`
- `eventTypeIds`: `name`, `slug`
- `reviewedBy`: `fullName`

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor application not found |

Soft-deleted vendors are excluded.

---

## 4. Approve Vendor Application

**Method:** PATCH  
**Endpoint:** `/api/admin/vendors/:id/approve`

Approves a pending vendor and activates the free Basic subscription.

### Request Body

No request body required.

### Example Request

```http
PATCH /api/admin/vendors/VENDOR_OBJECT_ID/approve
```

### Approval Behavior

1. Validates vendor ID.
2. Only pending, non-deleted vendors can be approved.
3. Finds an active subscription plan named `BASIC`.
4. Checks that no active subscription already exists.
5. Updates vendor:
   - `approvalStatus`: `approved`
   - `isActive`: `true`
   - `rejectionReason`: `null`
   - `reviewedBy`: authenticated admin user ID
   - `reviewedAt`: current date/time
6. Activates an existing pending Basic subscription or creates one.
7. Sets subscription amount to zero.
8. Sets subscription expiry to one year after approval.

Vendor approval and subscription updates use a MongoDB transaction.

### Success Response — 200

```json
{
  "success": true,
  "message": "Vendor approved and Basic subscription activated successfully.",
  "data": {
    "vendor": {},
    "subscription": {}
  }
}
```

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 404 | Vendor application not found |
| 409 | Vendor application already reviewed |
| 409 | Active Basic plan not configured |
| 409 | Vendor already has an active subscription |

---

## 5. Reject Vendor Application

**Method:** PATCH  
**Endpoint:** `/api/admin/vendors/:id/reject`

Rejects a pending vendor application.

### Request Body

```json
{
  "rejectionReason": "Required reason for rejecting the application"
}
```

`rejectionReason` must be a non-empty string. Leading and trailing whitespace is removed.

### Example Request

```http
PATCH /api/admin/vendors/VENDOR_OBJECT_ID/reject
Content-Type: application/json
```

### Behavior

Only pending, non-deleted vendors can be rejected.

Updates:
- `approvalStatus`: `rejected`
- `isActive`: `false`
- `rejectionReason`: supplied reason
- `reviewedBy`: authenticated admin user ID
- `reviewedAt`: current date/time

### Success Response — 200

```json
{
  "success": true,
  "message": "Vendor rejected successfully.",
  "data": {
    "_id": "VENDOR_OBJECT_ID",
    "approvalStatus": "rejected",
    "isActive": false,
    "rejectionReason": "Required reason for rejecting the application"
  }
}
```

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 400 | Missing, blank, or non-string rejection reason |
| 404 | Vendor application not found |
| 409 | Vendor application already reviewed |

---

## 6. Activate or Deactivate Vendor

**Method:** PATCH  
**Endpoint:** `/api/admin/vendors/:id/activation`

Changes the activation status of an approved vendor.

### Request Body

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

The body must contain exactly one property, `isActive`, with a Boolean value. Additional properties are rejected.

### Behavior

- Only approved, non-deleted vendors can be activated or deactivated.
- Changes `isActive` only.
- Does not change approval status or subscription.

### Success Response — 200

```json
{
  "success": true,
  "message": "Vendor activated successfully.",
  "data": {
    "_id": "VENDOR_OBJECT_ID",
    "approvalStatus": "approved",
    "isActive": true
  }
}
```

For deactivation, the message is `Vendor deactivated successfully.`

### Error Responses

| HTTP | Condition |
|---|---|
| 400 | Invalid vendor ID |
| 400 | Invalid body or additional properties |
| 404 | Vendor not found |
| 409 | Only approved vendors can be activated or deactivated |

---

## 7. Get Vendor Dashboard Statistics

**Method:** GET  
**Endpoint:** `/api/admin/vendors/dashboard/stats`

No query parameters or request body required.

### Success Response — 200

```json
{
  "success": true,
  "message": "Vendor dashboard statistics fetched successfully.",
  "data": {
    "totalVendors": 100,
    "pendingVendors": 20,
    "approvedVendors": 60,
    "rejectedVendors": 20,
    "activeVendors": 55,
    "inactiveVendors": 45,
    "newVendors": 12,
    "newVendorsPeriod": "Last 30 days"
  }
}
```

The numbers are illustrative.

| Field | Description |
|---|---|
| `totalVendors` | All non-deleted vendors |
| `pendingVendors` | Pending vendors |
| `approvedVendors` | Approved vendors |
| `rejectedVendors` | Rejected vendors |
| `activeVendors` | Vendors with `isActive: true` |
| `inactiveVendors` | Vendors with `isActive: false` |
| `newVendors` | Vendors registered within the last 30 days |
| `newVendorsPeriod` | Fixed label: `Last 30 days` |

Active and inactive counts are based on `isActive`, independently of approval status. Soft-deleted vendors are excluded.

---

## 8. Get Vendor Location Statistics

**Method:** GET  
**Endpoint:** `/api/admin/vendors/location-stats`

No query parameters or request body required.

### Success Response — 200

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
        "activeVendors": 1,
        "inactiveVendors": 1
      }
    ]
  }
}
```

The values are illustrative.

### Location Fields

| Field | Description |
|---|---|
| `city` | Vendor city |
| `state` | Vendor state |
| `totalVendors` | Total vendors in the location |
| `pendingVendors` | Pending vendors |
| `approvedVendors` | Approved vendors |
| `rejectedVendors` | Rejected vendors |
| `activeVendors` | Vendors with `isActive: true` |
| `inactiveVendors` | Vendors with `isActive: false` |

### Behavior

- Excludes soft-deleted vendors.
- Groups by city and state.
- Missing or blank city/state values become `Unknown`.
- Sorts by state, then city.
- `totalVendors` is the sum of location counts.
- `totalLocations` is the number of distinct city/state groups.

This endpoint provides location-wise distribution counts, not revenue or vendor performance analytics.

---

## Common Notes

1. All endpoints require an authenticated admin or super admin.
2. Vendor queries exclude soft-deleted records where applicable.
3. IDs must be valid MongoDB ObjectIds where specified.
4. Unexpected errors are passed to the centralized error handler.
5. Response examples are illustrative; actual document fields depend on stored data.

## Endpoint Summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/admin/vendors` | List and filter vendor applications |
| GET | `/api/admin/vendors/export` | Download filtered vendors as CSV |
| GET | `/api/admin/vendors/:id` | Get vendor application details |
| PATCH | `/api/admin/vendors/:id/approve` | Approve vendor and activate Basic subscription |
| PATCH | `/api/admin/vendors/:id/reject` | Reject vendor application |
| PATCH | `/api/admin/vendors/:id/activation` | Activate or deactivate approved vendor |
| GET | `/api/admin/vendors/dashboard/stats` | Get vendor dashboard statistics |
| GET | `/api/admin/vendors/location-stats` | Get city/state vendor distribution |
