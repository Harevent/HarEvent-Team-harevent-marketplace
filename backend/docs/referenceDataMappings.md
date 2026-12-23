# Taxonomy and Seed Implementation Review

The seed defines 19 main vendor categories, 288 services/subcategories, and 29 event types. All event types have category mappings. The 19 pending event types are retained with proposed mappings and inactive seed defaults until review and verification are complete.

## Requested Category Groupings

| Main category | Subcategories/services |
| --- | --- |
| Rangoli Artists | Separate main category with traditional, floral, wedding, festival, and corporate rangoli services |
| Event Planners | Corporate Event Planners and Conference Event Planners, plus event planning specialties listed below |
| Photographers | Separate Photographers and Videographers child records; existing photography/video specialty service records are retained |
| Production & Technical Setup | Stage Setup; Sound & Lighting; LED Wall & Screen Rentals |

Corporate Event Vendors is a generic label and is not assigned to Event Planners. Classify the actual service: for example, Corporate Caterers belongs to Caterers, a hotel or conference hall belongs to Venues, and Stage Setup belongs to Production & Technical Setup. Only actual planning services belong to Event Planners.

Existing DJs, entertainment, venue, and decorative service categories remain part of the taxonomy. Stage Decorators and Lighting Decorators are decorative services; production equipment and technical setup have a separate main category.

## Complete Vendor Taxonomy

Services and subcategories use the existing two-level Category model. A main Category has `parentId: null`; every service/subcategory has `parentId` pointing directly to its main Category. Photographers and Videographers are separate child records under Photographers. Existing specialty services remain alongside them so their IDs and vendor selections do not require reparenting.

| Main vendor category | Child records | Services/subcategories |
| --- | --- | --- |
| Venues | 14 | Banquet Halls; Birthday Hall; Community Halls; Conference & Meeting Halls; Destination Wedding; Farmhouses & Villas; Function & Party Halls; Hotels; Kalyan Mandaps; Palace & Heritage Venues; Resorts; Restraurant & Cafe; Rooftop Venues; Wedding Hall |

| Decorators | 21 | Balloon Decorators; Car Decorators; Ceiling Decorators; Corporate Decorators; Entrance & Welcome Gate Decorators; Event Concept & Design; Floral Decorators; Funny Signages; Gruh pravesh; Home Decorators; Lighting Decorators; Luxury Decorators; Mandap Decorators; Modern & Minimalist Decorators; Outdoor Event Decorators; Photo Booth & Backdrop Decorators; Stage Decorators; Tent & Canopy Decorators; Theme Decorators; Traditional Decorators; Wedding Decorators |

| Caterers | 18 | Bengali Caterers; Birthday Party Caterers; Chaat & Food Stalls; Continental(Thai & Italian & Chinese); Corporate Caterers; Gujarati Caterers; Indoor Catering; Italian Food Caterers; Jain Food Caterers; Maharashtrian Caterers; Non-Vegetarian Caterers; North Indian & Mughlai; Outdoor Catering; Punjabi Caterers; Rajasthani Caterers; South Indian; Vegetarian Caterers; Wedding Cateres |

| Makeup Artists | 17 | Baby Shower Makeup Artists; Bridal Makeup Artists; Celebrity Makeup Artists; Engagement Makeup; Family Makeup; Fashion & Editorial Makeup; Fashion & Editorial Makeup Artists; Groom Makeup Artists; Hairstylists; Haldi Makeup Artists; HD Makeup Artists; Maternity Makeup; Party Makeup; Photoshoot Makeup; Pre-Wedding Makeup; Traditional Makeup Artists; Wedz Makeup |

| Photographers | 17 | Albums; Baby Shower Photography; Birthday Photography; Candid Photography; Cinematic Video; Corporate Event Photography; Couple Photoshoot; Drone Photography; Fashion Photography; Housewarming Photography; Maternity Photoshoot; Newborn Photography; Post wedding shoot; Pre-Wedding Shoot; Traditional Photography; Traditional Video; Wedding Photography |

| Mehndi Artists | 15 | Arabic; Baby Shower Mehndi; Back Hands Mehndi; Bridal Mehndi; Dulha-Dulhan Mehndi; Engagement Mehndi; Festival Mehndi; Full Hands Mehndi; Groom Mehndi; Marwari Mehndi; Maternity Mehndi; Portrait Mehndi; Rajasthani Mehndi; Sider mehndi; Traditional Mehndi |

| DJs | 16 | Banjo; Brass Orchestra; Club DJ; Dhol Pathak; Dhol Tasha Pathak; Djs; Ghodi & Band Services; Karaoke DJs; Lezim Pathak; Live Instrumental Groups; Live Percussionists; Mini Djs; Nashik Dhol; Punjabi Dhol; Traditional Dhol; Traditional Music Groups |

| Jewellery on Rent | 14 | Bridal Jewellery; Couple Jewellery Sets; Engagement Jewellery; Festival Jewellery; Floral Jewellery; Groom Jewellery; Haldi Jewellery Sets; Maharashtrian Jewellery; Maternity Jewellery; Punjabi Jewellery; Rajasthani Jewellery; Reception Jewellery; Traditional Jewellery; Wedding Jewellery |

| Invitation Cards / Designers | 22 | Animated Video Invitations; Anniversary Invitation Cards; Baby Shower Invitations; Birthday Invitation Cards; Corporate Event Invitations; Digital Wedding Invitations; E-Invitations; Engagement Invitation Cards; Haldi Invitation Cards; Luxury Wedding Invitations; Mehndi Invitation Cards; Modern Invitation Cards; Naming Ceremony Invitations; Party Invitations; Personalized Invitation Cards; Photo Invitation Cards; Premium Invitation Cards; Reception Invitation Cards; Sangeet Invitation Cards; Traditional Invitation Cards; Video Invitations; Wedding Invitation Cards |

| Choreographers | 22 | Birthday Party Choreographers; Bollywood Dance Choreographers; Bride & Groom Couple Dance; Bride Solo Dance; Celebrity Dance Trainers; Classical Dance Choreographers; Couple Dance Choreographers; Engagement Dance Choreographers; Family Dance Choreographers; Friends Group Dance; Garba Groups; Groom Solo Dance; Haldi Dance Choreographers; Hip-Hop Dance Choreographers; Home Dance Training; Kids Dance Choreographers; Mehndi Dance Choreographers; Professional Dance Groups; Reception Dance Choreographers; Sangeet Choreographers; Wedding Choreographers; Wedding Entry Dance |

| Groom Wear | 8 | Custom-Tailored Groom Wear; Designer Turbans & Safas; Groom Accessories; Groom Wear on Rent; Haldi & Mehndi Outfits; Indo-Western Outfits; Wedding Sherwani; Wedding Suits & Tuxedos |

| Bridal Wear | 21 | Bridal Dupatta; Bridal Gowns; Bridal Lehenga; Cocktail Party Dresses; Designer Lehenga; Designer Sarees; Engagement Outfits; Haldi Outfits; Jain Bridal Wear; Maharashtrian Bridal Wear; Mehndi Outfits; Muslim Bridal Wear; Pre-Wedding Outfit; Rajasthani Bridal Wear; Reception Gowns; Royal Bridal Wear; Sangeet Outfits; South Indian Bridal Wear; Traditional Bridal Wear; Wedding Dresses; Wedding Sarees |

| Honeymoon | 21 | Domestic Honeymoon Packages; Anniversary Travel Packages; International Honeymoon Packages; Luxury Honeymoon Packages; Budget Honeymoon Packages; Weekend Getaway Packages; Romantic Honeymoon Packages; Cultural Honeymoon Tours; Adventure Honeymoon Packages; Wildlife & Nature Honeymoon; Beach Honeymoon Packages; Cruise Honeymoon Packages; Hill Station Honeymoon Packages; Destination Wedding & Honeymoon; Island Honeymoon Packages; Road Trip Honeymoon; Private Villa Honeymoon; Couple Tour Packages; Resort Honeymoon Packages; Customized Honeymoon Packages; All-Inclusive Honeymoon Packages |

| Gifts | 26 | Reception Gifts; Wedding Gifts; Anniversary Gifts; Bridal Gifts; Birthday Gifts; Groom Gifts; Flower & Bouquet Gifts; Couple Gifts; Return Gift Suppliers; Personalized Gifts; Wellness & Spa Hampers; Customized Gifts; Luxury Gifts; Engagement Gifts; Premium Gift Hampers; Corporate Gifts; Wedding Return Gifts; Family Gifts; Guest Welcome Hampers; Chocolates & Sweet Boxes; Bridesmaid Gifts; Groomsmen Gifts; Newborn Baby Gifts; Festival Gifts; Handmade Gifts; Photo Frames & Albums |

| Entertainment | 6 | Anchor; SingersDancers; Artist; Garba & Dandiya Groups; Special Shows & Attractions; Bhajan & Kirtan Groups |

| Pandits | 9 | Ganesh Puja Pandits; Griha Pravesh Pandits; Lakshmi Puja Pandits; Wedding Pandits; Navgraha Puja Pandits; Vastu Shanti Pandits; Havan & Yagya Specialists; Office Opening Puja Pandits; Pitra Dosh Puja Specialists |

| Rangoli Artists | 5 | Wedding Rangoli; Traditional Rangoli; Floral Rangoli; Festival Rangoli; Decorative Rangoli |

| Event Planners | 2 | Corporate Event Planners; Conference Event Planners |

| Production & Technical Setup | 3 | Stage Setup; Sound & Lighting; LED Wall & Screen Rentals |

## Event Type Mappings

The status below is the seed default for a new record. Pending mappings are proposed for review; populating mappings or passing structural validation does not activate an event. Normal re-seeding preserves each existing record's saved activation status.

| Event type | Seed default | Mapped main vendor categories |
| --- | --- | --- |
| Wedding | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Jewellery on Rent; Invitation Cards / Designers; Choreographers; Groom Wear; Bridal Wear; Honeymoon; Gifts; Pandits; Rangoli Artists; Entertainment; Event Planners; Production & Technical Setup |
| Reception | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Jewellery on Rent; Invitation Cards / Designers; Choreographers; Groom Wear; Bridal Wear; Gifts; Rangoli Artists; Entertainment; Event Planners; Production & Technical Setup |
| Engagement | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Jewellery on Rent; Invitation Cards / Designers; Choreographers; Gifts; Pandits; Entertainment; Rangoli Artists; Event Planners; Production & Technical Setup |
| Anniversary | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Gifts; Invitation Cards / Designers; Choreographers; Rangoli Artists; Entertainment; Event Planners; Production & Technical Setup |
| Sangeet Ceremony | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Jewellery on Rent; Invitation Cards / Designers; Choreographers; Groom Wear; Bridal Wear; Entertainment; Event Planners; Production & Technical Setup |
| Naming Ceremony / Baby Shower | Active | Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; Rangoli Artists; Jewellery on Rent; Invitation Cards / Designers; Entertainment; Gifts; Pandits; Event Planners |
| Birthday | Active | Venues; Decorators; Caterers; DJs; Photographers; Invitation Cards / Designers; Choreographers; Gifts; Entertainment; Makeup Artists; Event Planners; Production & Technical Setup |
| Housewarming / Griha Pravesh | Active | Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; Invitation Cards / Designers; Gifts; Pandits; Rangoli Artists; Entertainment; Event Planners |
| Corporate Events | Active | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Conferences & Seminars | Active | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Award Ceremonies | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| College Festivals | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| School Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Farewell Party | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Graduation Ceremony | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Bachelor Party | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers |
| Reunion Party | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Cocktail Party | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers |
| Private Parties | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Family Get-Together | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Rangoli Artists; Invitation Cards / Designers; Gifts |
| Festival Celebrations | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; Mehndi Artists; DJs; Jewellery on Rent; Entertainment; Choreographers; Pandits; Rangoli Artists; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Religious Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; Entertainment; Pandits; Rangoli Artists; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Cultural Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Rangoli Artists; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Concerts & Live Shows | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers |
| Fashion Shows | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Makeup Artists; Photographers; DJs; Entertainment; Choreographers; Production & Technical Setup; Invitation Cards / Designers |
| Charity & Fundraising Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Sports Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; PPhotographers; Entertainment; Production & Technical Setup; Invitation Cards / Designers; Gifts |
| Political Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; Entertainment; Production & Technical Setup; Invitation Cards / Designers |
| Community Events | Inactive, pending verification | Event Planners; Venues; Decorators; Caterers; Photographers; DJs; Entertainment; Rangoli Artists; Production & Technical Setup; Invitation Cards / Designers; Gifts |

## Stored Relationships

```mermaid
flowchart LR
  Event[EventType] -->|vendorCategoryIds|Main[Main Category]
  Service[Service / Subcategory] -->|parentId|Main
  Vendor[Vendor] -->|eventTypeIds|Event
  Vendor -->|categoryIds|Main
  Vendor -->|selectedCategories.categoryId|Main
  Vendor -->|selectedCategories.serviceIds|Service
```

Before writing, the seed validates that services have existing main-category parents, event mappings reference existing main categories, active events reference active main categories, and vendor category/service/event references resolve. A vendor's selected service must belong to that selection's main category. Historical references to inactive records remain valid and are retained.

## Seed Implementation

- [seedReferenceData.js](../scripts/seedReferenceData.js) defines the taxonomy, event mappings, pending activation defaults, name normalization, and static validation.
- [referenceDataSeed.js](../scripts/referenceDataSeed.js) builds and validates the database proposal, reuses IDs, applies changes inside a transaction, and records backups and verification results.
- [referenceDataSeed.test.js](../test/referenceDataSeed.test.js) checks mapping integrity, service parents, ID preservation, inactive settings, idempotence, and failure/recovery behavior.

Main categories are matched by their root slug. Child services are matched by `(parentId, slug)`, keeping IDs stable within each parent. Event types are matched by their slug. Existing names and seed sort order are synchronized; descriptions, unknown historical fields, and saved activation settings are preserved. Missing records are inserted and approved category mappings are added without removing existing mapping entries.

The declared legacy main slug `photographers` is renamed to `photography-and-videography` when the canonical main category is absent. The existing main ID is reused, so child service IDs, their parent IDs, vendor selections, and event references stay intact. If both main categories exist, the legacy record is reported for explicit reconciliation instead of an automatic merge.

The normal seed writes only `categories` and `eventtypes`. It does not delete records, remove mapping entries, rewrite vendor documents, or move services to another parent. Stale records require the existing explicit reconciliation process; referenced records cannot be deactivated. Existing technical services under another parent must be reviewed separately rather than silently moved along with vendor selections.

Existing inactive categories, services, and events stay inactive. If an active event references an inactive main category, validation stops the apply before writes rather than reactivating that category. After a pending event is reviewed and verified, update its seed default and make an explicit activation update to the existing EventType; changing the seed default alone does not change saved activation settings.

## Review and Validation

Review the category/service names and each pending event's proposed mappings above. Run static validation without a database connection:

```bash
npm run seed:reference -- --dry-run
npm test
```

To review changes against the intended database, use the existing read-only comparison mode:

```bash
npm run seed:reference -- --compare
```

The existing development-only `--apply --confirm-dev` process requires ready unique indexes and transaction support. It validates the entire proposal, saves and verifies a local backup, and verifies before and after commit. See the [README](../README.md#reference-data-seed) for apply and reconciliation details. Tests use a driver double; server-side transaction/index behavior needs an isolated development MongoDB deployment.
