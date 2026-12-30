const mongoose = require("mongoose");
const Category = require("../models/Category");
const EventType = require("../models/EventType");
const VendorService = require("../models/VendorService");
const { parseArguments, runSeed } = require("./referenceDataSeed");

function list(value) {
  return value
    .split("|")
    .map((item) => item.trim())
    .filter(Boolean);
}

const CATEGORY_DATA = [
  {
    name: "Venues",
    services: list(
      "Banquet Halls|Birthday Hall|Community Halls|Conference & Meeting Halls|Destination Wedding|Farmhouses & Villas|Function & Party Halls|Hotels|Kalyan Mandaps|Palace & Heritage Venues|Resorts|Restaurant & Cafe|Rooftop Venues|Wedding Hall",
    ),
  },
  {
    name: "Decorators",
    services: list(
      "Balloon Decorators|Car Decorators|Ceiling Decorators|Corporate Decorators|Entrance & Welcome Gate Decorators|Event Concept & Design|Floral Decorators|Funny Signages|Gruh pravesh|Home Decorators|Lighting Decorators|Luxury Decorators|Mandap Decorators|Modern & Minimalist Decorators|Outdoor Event Decorators|Photo Booth & Backdrop Decorators|Stage Decorators|Tent & Canopy Decorators|Theme Decorators|Traditional Decorators|Wedding Decorators",
    ),
  },
  {
    name: "Caterers",
    services: list(
      "Bengali Caterers|Birthday Party Caterers|Chaat & Food Stalls|Continental, Thai, Italian & Chinese|Corporate Caterers|Gujarati Caterers|Indoor Catering|Italian Food Caterers|Jain Food Caterers|Maharashtrian Caterers|Non-Vegetarian Caterers|North Indian & Mughlai|Outdoor Catering|Punjabi Caterers|Rajasthani Caterers|South Indian|Vegetarian Caterers|Wedding Caterers",
    ),
  },
  {
    name: "Makeup Artists",
    services: list(
      "Baby Shower Makeup Artists|Bridal Makeup Artists|Celebrity Makeup Artists|Engagement Makeup|Family Makeup|Fashion & Editorial Makeup|Fashion & Editorial Makeup Artists|Groom Makeup Artists|Hairstylists|Haldi Makeup Artists|HD Makeup Artists|Maternity Makeup|Party Makeup|Photoshoot Makeup|Pre-Wedding Makeup|Traditional Makeup Artists|Wedz Makeup",
    ),
  },
  {
    name: "Photographers",
    services: list(
      "Albums|Baby Shower Photography|Birthday Photography|Candid Photography|Cinematic Video|Corporate Event Photography|Couple Photoshoot|Drone Photography|Fashion Photography|Housewarming Photography|Maternity Photoshoot|Newborn Photography|Post wedding shoot|Pre-Wedding Shoot|Traditional Photography|Traditional Video|Wedding Photography",
    ),
  },
  {
    name: "Mehndi Artists",
    services: list(
      "Arabic|Baby Shower Mehndi|Back Hands Mehndi|Bridal Mehndi|Dulha-Dulhan Mehndi|Engagement Mehndi|Festival Mehndi|Full Hands Mehndi|Groom Mehndi|Marwari Mehndi|Maternity Mehndi|Portrait Mehndi|Rajasthani Mehndi|Side Mehndi|Traditional Mehndi",
    ),
  },
  {
    name: "DJs",
    services: list(
      "Banjo|Brass Orchestra|Club DJ|Dhol Pathak|Dhol Tasha Pathak|Djs|Ghodi & Band Services|Karaoke DJs|Lezim Pathak|Live Instrumental Groups|Live Percussionists|Mini Djs|Nashik Dhol|Punjabi Dhol|Traditional Dhol|Traditional Music Groups",
    ),
  },
  {
    name: "Jewellery on Rent",
    services: list(
      "Bridal Jewellery|Couple Jewellery Sets|Engagement Jewellery|Festival Jewellery|Floral Jewellery|Groom Jewellery|Haldi Jewellery Sets|Maharashtrian Jewellery|Maternity Jewellery|Punjabi Jewellery|Rajasthani Jewellery|Reception Jewellery|Traditional Jewellery|Wedding Jewellery",
    ),
  },
  {
    name: "Invitation Cards / Designers",
    services: list(
      "Animated Video Invitations|Anniversary Invitation Cards|Baby Shower Invitations|Birthday Invitation Cards|Corporate Event Invitations|Digital Wedding Invitations|E-Invitations|Engagement Invitation Cards|Haldi Invitation Cards|Luxury Wedding Invitations|Mehndi Invitation Cards|Modern Invitation Cards|Naming Ceremony Invitations|Party Invitations|Personalized Invitation Cards|Photo Invitation Cards|Premium Invitation Cards|Reception Invitation Cards|Sangeet Invitation Cards|Traditional Invitation Cards|Video Invitations|Wedding Invitation Cards",
    ),
  },
  {
    name: "Choreographers",
    services: list(
      "Birthday Party Choreographers|Bollywood Dance Choreographers|Bride & Groom Couple Dance|Bride Solo Dance|Celebrity Dance Trainers|Classical Dance Choreographers|Couple Dance Choreographers|Engagement Dance Choreographers|Family Dance Choreographers|Friends Group Dance|Garba Groups|Groom Solo Dance|Haldi Dance Choreographers|Hip-Hop Dance Choreographers|Home Dance Training|Kids Dance Choreographers|Mehndi Dance Choreographers|Professional Dance Groups|Reception Dance Choreographers|Sangeet Choreographers|Wedding Choreographers|Wedding Entry Dance",
    ),
  },
  {
    name: "Groom Wear",
    services: list(
      "Custom-Tailored Groom Wear|Designer Turbans & Safas|Groom Accessories|Groom Wear on Rent|Haldi & Mehndi Outfits|Indo-Western Outfits|Wedding Sherwani|Wedding Suits & Tuxedos",
    ),
  },
  {
    name: "Bridal Wear",
    services: list(
      "Bridal Dupatta|Bridal Gowns|Bridal Lehenga|Cocktail Party Dresses|Designer Lehenga|Designer Sarees|Engagement Outfits|Haldi Outfits|Jain Bridal Wear|Maharashtrian Bridal Wear|Mehndi Outfits|Muslim Bridal Wear|Pre-Wedding Outfit|Rajasthani Bridal Wear|Reception Gowns|Royal Bridal Wear|Sangeet Outfits|South Indian Bridal Wear|Traditional Bridal Wear|Wedding Dresses|Wedding Sarees",
    ),
  },
  {
    name: "Honeymoon",
    services: list(
      "Domestic Honeymoon Packages|Anniversary Travel Packages|International Honeymoon Packages|Luxury Honeymoon Packages|Budget Honeymoon Packages|Weekend Getaway Packages|Romantic Honeymoon Packages|Cultural Honeymoon Tours|Adventure Honeymoon Packages|Wildlife & Nature Honeymoon|Beach Honeymoon Packages|Cruise Honeymoon Packages|Hill Station Honeymoon Packages|Destination Wedding & Honeymoon|Island Honeymoon Packages|Road Trip Honeymoon|Private Villa Honeymoon|Couple Tour Packages|Resort Honeymoon Packages|Customized Honeymoon Packages|All-Inclusive Honeymoon Packages",
    ),
  },
  {
    name: "Gifts",
    services: list(
      "Reception Gifts|Wedding Gifts|Anniversary Gifts|Bridal Gifts|Birthday Gifts|Groom Gifts|Flower & Bouquet Gifts|Couple Gifts|Return Gift Suppliers|Personalized Gifts|Wellness & Spa Hampers|Customized Gifts|Luxury Gifts|Engagement Gifts|Premium Gift Hampers|Corporate Gifts|Wedding Return Gifts|Family Gifts|Guest Welcome Hampers|Chocolates & Sweet Boxes|Bridesmaid Gifts|Groomsmen Gifts|Newborn Baby Gifts|Festival Gifts|Handmade Gifts|Photo Frames & Albums",
    ),
  },
  
{
  name: "Entertainment",
  services: list(
    "Anchors & Emcees|Professional Singers|Live Bands|Dancers & Dance Troupes|Celebrity Artists|Stand-up Comedians|Magicians|Mimicry Artists|Live Music Performers|Folk & Cultural Artists|Fire & Special Effects Shows|Puppet Shows|Celebrity Appearances",
  ),
},

  {
    name: "Pandits",
    services: list(
      "Ganesh Puja Pandits|Griha Pravesh Pandits|Lakshmi Puja Pandits|Wedding Pandits|Navgraha Puja Pandits|Vastu Shanti Pandits|Havan & Yagya Specialists|Office Opening Puja Pandits|Pitra Dosh Puja Specialists",
    ),
  },
 
{
  name: "Rangoli Artists",
  services: list(
    "Traditional Rangoli|Wedding Rangoli|Floral Rangoli|3D Rangoli|Sanskar Bharti Rangoli|Freehand Rangoli|Mandala Rangoli|Theme-Based Rangoli|Festival Rangoli|Customized Rangoli",
  ),
  isActive: true,
},


  {
    name: "Event Planners",
    services: list("Corporate Event Planners|Conference Event Planners"),
    isActive: false,
  },
{
  name: "Production & Technical Setup",
  slug: "production-technical-setup",
  services: list("Stage Setup|Sound & Lighting|LED Wall & Screen Rentals"),
  isActive: false,
},
];
const VENDOR_SERVICE_DATA = [
  {
    categoryName: "Venues",
    services: list(
      "Banquet Hall|Wedding Lawn|Guest Rooms|AC Rooms|Bridal Room|Groom Room|Parking Available|Indoor Hall|Outdoor Lawn|Terrace / Rooftop|In-house Catering|Outside Catering Allowed|Rooftop Venue|Poolside Venue",
    ),
  },
  {
    categoryName: "Decorators",
    services: list(
      "Wedding Decoration|Stage Decoration|Mandap Decoration|Floral Decoration|Entrance Decoration|Theme Decoration",
    ),
  },
  {
    categoryName: "Caterers",
    services: list(
      "Veg Catering|Non-Veg Catering|Jain Catering|Live Counters|Buffet|Corporate Catering",
    ),
  },
  {
    categoryName: "Makeup Artists",
    services: list(
      "Bridal Makeup|HD Makeup|Airbrush Makeup|Party Makeup|Engagement Makeup|Hairstyling",
    ),
  },
  {
    categoryName: "Photographers",
    services: list(
      "Wedding Photography|Pre-Wedding Shoot|Candid Photography|Traditional Photography|Videography|Cinematic Films",
    ),
  },
  {
    categoryName: "Mehndi Artists",
    services: list(
      "Bridal Mehndi|Arabic Mehndi|Rajasthani Mehndi|Portrait Mehndi|Guest Mehndi",
    ),
  },
  {
    categoryName: "DJs",
    services: list(
      "Wedding DJ|Party DJ|Corporate DJ|Sound System|DJ with Lights|Live Music",
    ),
  },
  {
    categoryName: "Jewellery on Rent",
    services: list(
      "Bridal Jewellery|Complete Bridal Sets|Haldi jewellery|Gold-Plated Jewellery",
    ),
  },
  {
    categoryName: "Invitation Cards / Designers",
    services: list(
      "Wedding Invitations|Digital Invitations|E-Cards|Luxury Invitations|Save the Date|Customized Invitations",
    ),
  },
  {
    categoryName: "Choreographers",
    services: list(
      "Wedding Choreography|Sangeet Choreography|Couple Dance|Family Dance|Group Dance",
    ),
  },
  {
    categoryName: "Groom Wear",
    services: list(
      "Wedding Sherwani|Indo-Western Outfits|Wedding Suits & Tuxedos|Groom Wear on Rent|Haldi & Mehndi Outfits|Designer Turbans & Safas|Custom-Tailored Groom Wear|Groom Accessories",
    ),
  },
  {
    categoryName: "Bridal Wear",
    services: list(
      "Bridal Lehenga|Traditional Bridal Wear|Designer Lehenga|Royal Bridal Wear|Wedding Sarees|Maharashtrian Bridal Wear|Designer Sarees|Haldi Outfits|Mehndi Outfits|Sangeet Outfits|Cocktail Party Dresses|Pre-Wedding Outfit",
    ),
  },
  {
    categoryName: "Honeymoon",
    services: list(
      "Domestic Honeymoon Packages|Anniversary Travel Packages|International Honeymoon Packages|Luxury Honeymoon Packages|Budget Honeymoon Packages|Weekend Getaway Packages|Romantic Honeymoon Packages|Cultural Honeymoon Tours|Adventure Honeymoon Packages|Wildlife & Nature Honeymoon|Beach Honeymoon Packages|Cruise Honeymoon Packages|Hill Station Honeymoon Packages",
    ),
  },
  {
    categoryName: "Gifts",
    services: list(
      "Reception Gifts|Wedding Gifts|Anniversary Gifts|Bridal Gifts|Birthday Gifts|Groom Gifts|Flower & Bouquet Gifts|Couple Gifts|Return Gift Suppliers|Personalized Gifts|Wellness & Spa Hampers|Customized Gifts|Luxury Gifts|Engagement Gifts",
    ),
  },

{
  categoryName: "Rangoli Artists",
  services: list(
    "Traditional Floor Rangoli|Wedding Entrance Rangoli|Fresh Flower Rangoli|3D Floor Designs|Sanskar Bharti Designs|Freehand Floor Designs|Mandala Floor Designs|Customized Theme Designs|Diwali & Festival Designs|Personalized Rangoli Designs",
  ),
},


{
  categoryName: "Entertainment",
  services: list(
    "Wedding, Corporate, Party|Solo, Duet, Group|Bollywood, Rock, Acoustic|Solo, Group, Couple|Celebrity Performances|Stage, Close-up Magic|Celebrity Mimicry|Classical, Instrumental|Fire, LED Shows",
  ),
},
  {
    categoryName: "Pandits",
    services: list(
      "Ganesh Puja Pandits|Griha Pravesh Pandits|Lakshmi Puja Pandits|Wedding Pandits|Navgraha Puja Pandits|Vastu Shanti Pandits|Havan & Yagya Specialists|Office Opening Puja Pandits|Pitra Dosh Puja Specialists",
    ),
  },
];
function eventType(name, categoryNames, { isActive = true } = {}) {
  return {
    name,
    categoryNames: list(categoryNames),
    isActive,
  };
}

const EVENT_TYPE_DATA = [
  eventType(
    "Wedding",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Jewellery on Rent|Invitation Cards / Designers|Choreographers|Groom Wear|Bridal Wear|Honeymoon|Gifts|Pandits|Entertainment",
  ),
  eventType(
    "Reception",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Jewellery on Rent|Invitation Cards / Designers|Choreographers|Groom Wear|Bridal Wear|Gifts|Entertainment",
  ),
  eventType(
    "Engagement",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Jewellery on Rent|Invitation Cards / Designers|Choreographers|Gifts|Pandits|Entertainment",
  ),
  eventType(
    "Anniversary",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Gifts|Invitation Cards / Designers|Choreographers|Entertainment",
  ),
  eventType(
    "Sangeet Ceremony",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Jewellery on Rent|Invitation Cards / Designers|Choreographers|Groom Wear|Bridal Wear|Entertainment",
  ),
  eventType(
    "Naming Ceremony / Baby Shower",
    "Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|Jewellery on Rent|Invitation Cards / Designers|Entertainment|Gifts|Pandits",
  ),
  eventType(
    "Birthday",
    "Venues|Decorators|Caterers|DJs|Photographers|Invitation Cards / Designers|Choreographers|Gifts|Entertainment|Makeup Artists",
  ),
  eventType(
    "Housewarming / Griha Pravesh",
    "Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|Invitation Cards / Designers|Gifts|Pandits|Entertainment",
  ),
  eventType(
    "Corporate Events",
    "Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Invitation Cards / Designers|Gifts",
  ),
  eventType(
    "Conferences & Seminars",
    "Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Invitation Cards / Designers|Gifts",
  ),

  // Proposed mappings remain inactive until reviewed. Populating mappings does
  // not by itself approve an event for customer discovery.
  eventType(
    "Award Ceremonies",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "College Festivals",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "School Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Farewell Party",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Graduation Ceremony",
    "Event Planners|Venues|Decorators|Caterers|Photographers|Entertainment|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Bachelor Party",
    "Event Planners|Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Production & Technical Setup|Invitation Cards / Designers",
    { isActive: false },
  ),
  eventType(
    "Reunion Party",
    "Event Planners|Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Cocktail Party",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Production & Technical Setup|Invitation Cards / Designers",
    { isActive: false },
  ),
  eventType(
    "Private Parties",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Family Get-Together",
    "Event Planners|Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Rangoli Artists|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Festival Celebrations",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|Mehndi Artists|DJs|Jewellery on Rent|Entertainment|Choreographers|Pandits|Rangoli Artists|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Religious Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|Entertainment|Pandits|Rangoli Artists|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Cultural Events",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Rangoli Artists|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Concerts & Live Shows",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers",
    { isActive: false },
  ),
  eventType(
    "Fashion Shows",
    "Event Planners|Venues|Decorators|Caterers|Makeup Artists|Photographers|DJs|Entertainment|Choreographers|Production & Technical Setup|Invitation Cards / Designers",
    { isActive: false },
  ),
  eventType(
    "Charity & Fundraising Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Sports Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|Entertainment|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
  eventType(
    "Political Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|Entertainment|Production & Technical Setup|Invitation Cards / Designers",
    { isActive: false },
  ),
  eventType(
    "Community Events",
    "Event Planners|Venues|Decorators|Caterers|Photographers|DJs|Entertainment|Rangoli Artists|Production & Technical Setup|Invitation Cards / Designers|Gifts",
    { isActive: false },
  ),
];

const SOURCE_REVIEW_NOTES = [
  "Merged duplicate Wedding and Award Ceremonies Event Type rows.",
  "Removed the duplicate Photographers mapping under Conferences & Seminars.",
  "Removed the redundant DJs child record beneath the DJs main category.",
  "Moved the misplaced Luxury Gift Hampers cell into the Gifts service list.",
  "Corrected obvious spelling and spacing issues without using the legacy JSON files.",
  "Rolled event-specific vendor labels up to their main categories for Corporate Events and Conferences & Seminars.",
  "Added services beneath Rangoli Artists and Event Planners; Corporate Event Planners and Conference Event Planners are planner services.",
  "Corporate Event Vendors is a generic label: categorize each vendor by its actual services, with no default Event Planners assignment.",
  "Stage Setup, Sound & Lighting, and LED Wall & Screen Rentals belong to Production & Technical Setup; decorative services remain under Decorators.",
  "Added relevant mappings for all 29 Event Types. The 19 pending events remain inactive until their proposed mappings are reviewed and verified.",
  "Normal re-seeding preserves saved category, service, and event activation settings; activation after review is a separate explicit update.",
  "The seed retains existing mapping IDs and never writes vendor documents or moves services between parents.",
];

function slugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateReferenceData() {
  const categoryBySlug = new Map();
  let serviceCount = 0;

  for (const category of CATEGORY_DATA) {
    const categorySlug = slugify(category.name);

    if (!categorySlug) {
      throw new Error("Category has an invalid name: " + category.name);
    }

    if (categoryBySlug.has(categorySlug)) {
      throw new Error("Duplicate main category slug: " + categorySlug);
    }

    categoryBySlug.set(categorySlug, category);

    if (!category.services.length) {
      throw new Error(
        "Category " + category.name + " must define at least one service",
      );
    }

    const serviceSlugs = new Set();
    for (const serviceName of category.services) {
      const serviceSlug = slugify(serviceName);

      if (!serviceSlug) {
        throw new Error(
          "Category " + category.name + " contains an invalid service name",
        );
      }

      if (serviceSlugs.has(serviceSlug)) {
        throw new Error(
          "Category " +
            category.name +
            " contains duplicate service " +
            serviceName,
        );
      }

      serviceSlugs.add(serviceSlug);
      serviceCount += 1;
    }
  }

  const legacySlugs = new Set();
  for (const category of CATEGORY_DATA) {
    for (const legacySlug of category.legacySlugs || []) {
      if (
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(legacySlug) ||
        categoryBySlug.has(legacySlug) ||
        legacySlugs.has(legacySlug)
      ) {
        throw new Error(
          "Invalid or conflicting legacy category slug: " + legacySlug,
        );
      }
      legacySlugs.add(legacySlug);
    }
  }

  const eventTypeSlugs = new Set();
  let activeEventTypeCount = 0;

  for (const event of EVENT_TYPE_DATA) {
    const eventSlug = slugify(event.name);

    if (!eventSlug) {
      throw new Error("Event Type has an invalid name: " + event.name);
    }

    if (eventTypeSlugs.has(eventSlug)) {
      throw new Error("Duplicate Event Type slug: " + eventSlug);
    }

    eventTypeSlugs.add(eventSlug);

    const mappedCategorySlugs = new Set();
    for (const categoryName of event.categoryNames) {
      const categorySlug = slugify(categoryName);

      if (!categoryBySlug.has(categorySlug)) {
        throw new Error(
          "Event Type " +
            event.name +
            " references unknown main category " +
            categoryName,
        );
      }

      if (mappedCategorySlugs.has(categorySlug)) {
        throw new Error(
          "Event Type " +
            event.name +
            " contains duplicate category mapping " +
            categoryName,
        );
      }

      mappedCategorySlugs.add(categorySlug);
    }

    if (mappedCategorySlugs.size === 0) {
      throw new Error(
        "Event Type " + event.name + " must map to at least one category",
      );
    }

    if (event.isActive) activeEventTypeCount += 1;
  }

  return {
    categoryCount: CATEGORY_DATA.length,
    serviceCount,
    eventTypeCount: EVENT_TYPE_DATA.length,
    activeEventTypeCount,
    inactiveEventTypeCount: EVENT_TYPE_DATA.length - activeEventTypeCount,
  };
}

async function main(argv = process.argv.slice(2)) {
  const options = parseArguments(argv);
  let summary;
  try {
    summary = validateReferenceData();
  } catch (error) {
    error.seedMessage = error.message;
    throw error;
  }

  console.log("Reference-data validation passed.");
  console.log(
    "Prepared " +
      summary.categoryCount +
      " main categories, " +
      summary.serviceCount +
      " services, and " +
      summary.eventTypeCount +
      " Event Types.",
  );
  console.log(
    summary.activeEventTypeCount +
      " Event Types are active; " +
      summary.inactiveEventTypeCount +
      " have proposed mappings and default to inactive pending review (saved activation settings are preserved).",
  );

  if (options.mode === "dry-run") {
    console.log("Spreadsheet review notes:");
    for (const note of SOURCE_REVIEW_NOTES) {
      console.log("- " + note);
    }

    console.log(
      "Dry run complete. No database connection or writes were made.",
    );
    return;
  }

  require("dotenv").config({ quiet: true });
  return runSeed({
    options,
    mongoose,
    Category,
    EventType,
    VendorService,
    categoryData: CATEGORY_DATA,
    eventData: EVENT_TYPE_DATA,
    vendorServiceData: VENDOR_SERVICE_DATA,
    slugify,
    env: process.env,
  });
}

if (require.main === module) {
  main().catch((error) => {
    // Connection errors can include credentials or hosts. Do not echo them.
    console.error(
      "Reference-data seed failed:",
      error.seedMessage || error.message || error,
      "Database operation failed; review the local execution journal if one was created.",
    );
    process.exitCode = 1;
  });
}

module.exports = {
  CATEGORY_DATA,
  EVENT_TYPE_DATA,
  SOURCE_REVIEW_NOTES,
  VENDOR_SERVICE_DATA,
  main,
  slugify,
  validateReferenceData,
};
