
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });

const CATEGORY_IDS = [
  '6af81107853bb4f9f1491224',
  '6af81107853bb4f9f1491284',
  '6af81107853bb4f9f1491418',
  '6af81107853bb4f9f1491420',
  '6af81107853bb4f9f14912d4',
  '6af81107853bb4f9f1491422',
  '6af81107853bb4f9f149141a',
  '6af81107853bb4f9f149141c',
  '6af81107853bb4f9f149141e',
  '6af81107853bb4f9f1491444',
  '6af81107853bb4f9f149127e',
  '6af81107853bb4f9f14912dc',
  '6af81107853bb4f9f1491262',
];

const VENDOR_SERVICE_IDS = [
  '6b1b2f46592d00ef188ef41a',
  '6b1b2f46592d00ef188ef41b',
  '6b1b2f46592d00ef188ef41c',
  '6b1b2f46592d00ef188ef41d',
  '6b1b2f46592d00ef188ef41e',
  '6b1b2f46592d00ef188ef41f',
];

const asId = (value) =>
  value == null ? null : String(value);

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing from backend .env');
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 10000,
  });

  const db = mongoose.connection.db;

  const categorySet = new Set(CATEGORY_IDS);

  const categoryRefs = new Map(
    CATEGORY_IDS.map((id) => [
      id,
      {
        vendors: 0,
        eventtypes: 0,
        vendorservices: 0,
        childCategories: 0,
      },
    ])
  );

  const [
    vendors,
    events,
    vendorServices,
    categories,
    staleVendorServices,
  ] = await Promise.all([
    db.collection('vendors')
      .find({}, {
        projection: {
          categoryIds: 1,
          selectedCategories: 1,
        },
      })
      .toArray(),

    db.collection('eventtypes')
      .find({}, {
        projection: { vendorCategoryIds: 1 },
      })
      .toArray(),

    db.collection('vendorservices')
      .find({}, {
        projection: { categoryId: 1 },
      })
      .toArray(),

    db.collection('categories')
      .find({}, {
        projection: { parentId: 1 },
      })
      .toArray(),

    db.collection('vendorservices')
      .find(
        {
          _id: {
            $in: VENDOR_SERVICE_IDS.map(
              (id) => new mongoose.Types.ObjectId(id)
            ),
          },
        },
        {
          projection: {
            _id: 1,
            name: 1,
            slug: 1,
            categoryId: 1,
            isActive: 1,
          },
        }
      )
      .toArray(),
  ]);

  // Check vendor references
  for (const vendor of vendors) {
    const refs = [
      ...(vendor.categoryIds || []),
      ...(vendor.selectedCategories || []).flatMap(
        (s) => [
          s.categoryId,
          ...(s.serviceIds || []),
        ]
      ),
    ];

    for (const ref of refs) {
      const key = asId(ref);

      if (categorySet.has(key)) {
        categoryRefs.get(key).vendors += 1;
      }
    }
  }

  // Check EventType references
  for (const event of events) {
    for (const ref of event.vendorCategoryIds || []) {
      const key = asId(ref);

      if (categorySet.has(key)) {
        categoryRefs.get(key).eventtypes += 1;
      }
    }
  }

  // Check VendorService parent category references
  for (const service of vendorServices) {
    const key = asId(service.categoryId);

    if (categorySet.has(key)) {
      categoryRefs.get(key).vendorservices += 1;
    }
  }

  // Check child categories
  for (const category of categories) {
    const key = asId(category.parentId);

    if (categorySet.has(key)) {
      categoryRefs.get(key).childCategories += 1;
    }
  }

  console.log(
    '\nCATEGORY AUDIT (counts of documents referencing each ID)'
  );

  for (const [id, counts] of categoryRefs) {
    const total = Object.values(counts).reduce(
      (sum, n) => sum + n,
      0
    );

    console.log(JSON.stringify({
      id,
      ...counts,
      totalReferences: total,
      safeFromTheseReferences: total === 0,
    }));
  }

  console.log('\nVENDOR SERVICE RECORDS');

  for (const id of VENDOR_SERVICE_IDS) {
    const doc = staleVendorServices.find(
      (item) => asId(item._id) === id
    );

    console.log(JSON.stringify(
      doc
        ? {
            id,
            name: doc.name,
            slug: doc.slug,
            categoryId: asId(doc.categoryId),
            isActive: doc.isActive !== false,
          }
        : {
            id,
            found: false,
          }
    ));
  }

  console.log(
    '\nNOTE: Vendor.selectedCategories.serviceIds reference Category documents, not VendorService documents.'
  );
}

main()
  .catch((error) => {
    console.error('Audit failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
