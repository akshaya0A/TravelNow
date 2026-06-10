import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateAgreement } from "../src/lib/agreement";

const prisma = new PrismaClient();

function daysFromNow(d: number) {
  const date = new Date();
  date.setDate(date.getDate() + d);
  date.setHours(12, 0, 0, 0);
  return date;
}

async function main() {
  // Reset (order matters for FKs)
  await prisma.agreement.deleteMany();
  await prisma.message.deleteMany();
  await prisma.swapProposal.deleteMany();
  await prisma.listing.deleteMany();
  await prisma.user.deleteMany();

  const pw = await bcrypt.hash("password123", 10);

  const maya = await prisma.user.create({
    data: {
      name: "Maya Okonkwo",
      email: "maya@example.com",
      passwordHash: pw,
      avatarColor: "#ff5a36",
      location: "Lisbon, Portugal",
      bio: "Architect who loves slow travel and trading my sunny loft for new cities.",
    },
  });

  const diego = await prisma.user.create({
    data: {
      name: "Diego Marín",
      email: "diego@example.com",
      passwordHash: pw,
      avatarColor: "#1f9d76",
      location: "Mexico City, Mexico",
      bio: "Chef and road-trip addict. My camper van has seen 14 countries.",
    },
  });

  const aiko = await prisma.user.create({
    data: {
      name: "Aiko Tanaka",
      email: "aiko@example.com",
      passwordHash: pw,
      avatarColor: "#9c7c4e",
      location: "Kyoto, Japan",
      bio: "Ceramicist. Happy to swap my machiya townhouse for a coastal escape.",
    },
  });

  const lofts = await prisma.listing.create({
    data: {
      ownerId: maya.id,
      type: "HOME",
      title: "Sunlit loft above the old town",
      description:
        "Top-floor loft with a private terrace overlooking the river. Five minutes from the tram, bakeries, and the castle. Quiet building, fast wifi, espresso machine included.",
      city: "Lisbon",
      country: "Portugal",
      photos: JSON.stringify([]),
      amenities: JSON.stringify(["Wifi", "Terrace", "Espresso machine", "Washer", "Pet friendly"]),
      bedrooms: 2,
      beds: 3,
      guests: 4,
      availableFrom: daysFromNow(10),
      availableTo: daysFromNow(90),
    },
  });

  await prisma.listing.create({
    data: {
      ownerId: diego.id,
      type: "VEHICLE",
      title: "Off-grid camper van, sleeps two",
      description:
        "Fully kitted 4x4 camper with a solar setup, fridge, and pop-top bed. Perfect for coast-to-mountain road trips. Automatic, easy to drive, insured for cross-border travel.",
      city: "Mexico City",
      country: "Mexico",
      photos: JSON.stringify([]),
      amenities: JSON.stringify(["Automatic", "Solar power", "Fridge", "GPS", "Insurance included"]),
      vehicleKind: "4x4 Camper van",
      seats: 2,
      availableFrom: daysFromNow(5),
      availableTo: daysFromNow(60),
    },
  });

  const machiya = await prisma.listing.create({
    data: {
      ownerId: aiko.id,
      type: "HOME",
      title: "Traditional machiya with a tea garden",
      description:
        "A restored wooden townhouse in a quiet Kyoto lane. Tatami rooms, a tiny inner garden, and a cypress bath. Walkable to temples and the morning market.",
      city: "Kyoto",
      country: "Japan",
      photos: JSON.stringify([]),
      amenities: JSON.stringify(["Tea garden", "Cypress bath", "Wifi", "Bicycles", "Air conditioning"]),
      bedrooms: 3,
      beds: 4,
      guests: 5,
      availableFrom: daysFromNow(20),
      availableTo: daysFromNow(120),
    },
  });

  await prisma.listing.create({
    data: {
      ownerId: maya.id,
      type: "VEHICLE",
      title: "Vintage convertible for coastal drives",
      description:
        "A cherished 1970s convertible, freshly serviced. Best enjoyed along the Atlantic coast at sunset. Manual transmission, two seats.",
      city: "Lisbon",
      country: "Portugal",
      photos: JSON.stringify([]),
      amenities: JSON.stringify(["Convertible", "Manual", "Bluetooth", "Insurance included"]),
      vehicleKind: "Classic convertible",
      seats: 2,
      availableFrom: daysFromNow(10),
      availableTo: daysFromNow(75),
    },
  });

  // A swap in progress: Diego wants Maya's loft, offering his camper.
  const swap = await prisma.swapProposal.create({
    data: {
      proposerId: diego.id,
      ownerId: maya.id,
      ownerListingId: lofts.id,
      proposerListingId: null,
      startDate: daysFromNow(25),
      endDate: daysFromNow(32),
      message: "Hola Maya! Your loft looks perfect for a writing week. Would you swap?",
      status: "ACCEPTED",
      messages: {
        create: [
          {
            senderId: diego.id,
            body: "Hola Maya! Your loft looks perfect for a writing week. Would you swap?",
          },
          {
            senderId: maya.id,
            body: "Hi Diego! Those dates work for me. Accepting now — let's sign the agreement.",
          },
        ],
      },
    },
  });

  await prisma.agreement.create({
    data: {
      swapId: swap.id,
      terms: generateAgreement({
        proposerName: diego.name,
        ownerName: maya.name,
        ownerListingTitle: lofts.title,
        ownerListingType: lofts.type,
        ownerListingLocation: `${lofts.city}, ${lofts.country}`,
        startDate: daysFromNow(25),
        endDate: daysFromNow(32),
      }),
      ownerSigned: true,
      ownerSignedAt: new Date(),
    },
  });

  // A second pending proposal: Aiko wants Maya's loft, offering her machiya.
  await prisma.swapProposal.create({
    data: {
      proposerId: aiko.id,
      ownerId: maya.id,
      ownerListingId: lofts.id,
      proposerListingId: machiya.id,
      startDate: daysFromNow(40),
      endDate: daysFromNow(54),
      message: "Hello Maya — I'd love to trade my Kyoto machiya for your loft in spring!",
      status: "PENDING",
      messages: {
        create: [
          {
            senderId: aiko.id,
            body: "Hello Maya — I'd love to trade my Kyoto machiya for your loft in spring!",
          },
        ],
      },
    },
  });

  console.log("Seeded demo data.");
  console.log("Login with any of: maya@example.com / diego@example.com / aiko@example.com");
  console.log("Password for all: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
