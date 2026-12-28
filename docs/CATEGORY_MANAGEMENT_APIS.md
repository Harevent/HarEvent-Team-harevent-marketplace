# Category Management APIs

## 1. Overview

Category Management APIs support administration of:

- Vendor Categories (main categories)
- Subcategories / Services (child categories)
- Event Categories (Event Types)

All admin endpoints require Firebase authentication and the `category_manager` department.

## 2. Authentication and Authorization

Admin endpoints require:

- A valid Firebase ID token.
- An authenticated user account.
- An admin account with the `category_manager` department.

Pass the token using:

`Authorization: Bearer <Firebase_ID_Token>`

Unauthenticated requests return `401`. Users without the required admin permissions return `403`.

## 3. Vendor Categories and Subcategories

### Create a Vendor Category

`POST /api/categories`

Example request:

```json
{
  "name": "Photography",
  "slug": "photography",
  "description": "Photography services",
  "parentId": null,
  "sortOrder": 1
}
```

### Create a Subcategory / Service

`POST /api/categories`

Example request:

```json
{
  "name": "Candid Photography",
  "slug": "candid-photography",
  "description": "Candid event photography",
  "parentId": "<parent-category-id>",
  "sortOrder": 1
}
```

The parent must be an existing active main category.

Successful creation returns `201`.

### Update a Vendor Category or Subcategory

`PUT /api/categories/:id`

Supported fields:

- `name`
- `slug`
- `description`
- `sortOrder`
- `isActive`

At least one supported field must be provided.

### Update a Subcategory / Service

`PUT /api/services/:id`

Uses the same supported update fields. The target must be a child category.

### Delete a Vendor Category

`DELETE /api/categories/:id`

Deletion is rejected with `409` when:

- The category has child services.
- A vendor references the category.
- A vendor has selected the category or one of its services.
- An event type references the category.

### Delete a Subcategory / Service

`DELETE /api/services/:id`

Deletion is rejected with `409` when the service has child records or is selected by a vendor.

### Public Vendor Category APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Retrieve active main vendor categories |
| GET | `/api/categories/:id` | Retrieve one active category |
| GET | `/api/categories/:id/services` | Retrieve active services under a category |

Public listing endpoints return active records only.

## 4. Event Categories (Event Types)

### Create an Event Type

`POST /api/event-types`

Example request:

```json
{
  "name": "Wedding",
  "slug": "wedding",
  "description": "Wedding events",
  "vendorCategoryIds": ["<vendor-category-id>"],
  "isActive": true
}
```

Mapped vendor categories must be valid, active main categories. Duplicate category IDs are rejected.

Successful creation returns `201`.

### Update or Deactivate an Event Type

`PUT /api/event-types/:eventTypeId`

Supported fields:

- `name`
- `slug`
- `description`
- `vendorCategoryIds`
- `isActive`

At least one valid field must be supplied.

### Delete an Event Type

`DELETE /api/event-types/:eventTypeId`

An event type can be deleted only when it is not referenced by:

- Enquiries
- Bookings
- Vendor event type selections

If any reference exists, the API returns `409 Conflict`. Deactivate the event type instead when it is already in use.

### Public Event Type APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/event-types` | Retrieve active event types |
| GET | `/api/event-types/:eventTypeId/vendor-categories` | Retrieve active vendor categories mapped to an event type |

## 5. Common Response Formats

Successful response:

```json
{
  "success": true,
  "message": "Operation completed successfully.",
  "data": {}
}
```

Error response:

```json
{
  "success": false,
  "message": "Description of the error."
}
```

## 6. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid ID, invalid input, or validation failure |
| 401 | Authentication required |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Duplicate record or deletion blocked by existing references |
| 500 | Unexpected server error |

## 7. Image and Icon Support

Image/icon upload support for Vendor Categories and Event Types is pending confirmation of the shared Cloudinary integration and the agreed model/API field contract.

No separate category upload implementation is introduced by these APIs.

## 8. Data Integrity

- Existing vendor, enquiry, booking, and event type references are protected from deletion.
- Deactivation preserves existing references.
- Public listing endpoints expose active records only.
- Subcategories must belong to a valid main category.
- Event types can map only to active main vendor categories.
