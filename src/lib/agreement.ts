import { formatDate } from "./format";

type AgreementInput = {
  proposerName: string;
  ownerName: string;
  ownerListingTitle: string;
  ownerListingType: string; // HOME | VEHICLE
  ownerListingLocation: string;
  proposerListingTitle?: string | null;
  proposerListingType?: string | null;
  proposerListingLocation?: string | null;
  startDate: Date | string;
  endDate: Date | string;
};

/**
 * Generates a plain-language peer-to-peer exchange agreement. This is a
 * template intended to make expectations explicit between two members; it is
 * not a substitute for jurisdiction-specific legal advice.
 */
export function generateAgreement(input: AgreementInput): string {
  const start = formatDate(input.startDate);
  const end = formatDate(input.endDate);
  const reciprocal = Boolean(input.proposerListingTitle);

  const assetWord = (type: string) =>
    type === "VEHICLE" ? "vehicle" : "home";

  const lines: string[] = [];

  lines.push("PEER-TO-PEER EXCHANGE AGREEMENT");
  lines.push("");
  lines.push(
    `This Exchange Agreement (the "Agreement") is entered into between ` +
      `${input.ownerName} ("Host") and ${input.proposerName} ("Guest"), ` +
      `together the "Members", through the SwapAway platform.`
  );
  lines.push("");

  lines.push("1. THE EXCHANGE");
  lines.push(
    `   The Host grants the Guest use of their ${assetWord(
      input.ownerListingType
    )}, "${input.ownerListingTitle}", located in ${input.ownerListingLocation}, ` +
      `for the period of ${start} through ${end} (the "Exchange Period").`
  );
  if (reciprocal) {
    lines.push(
      `   In exchange, the Guest grants the Host use of their ${assetWord(
        input.proposerListingType || "HOME"
      )}, "${input.proposerListingTitle}", located in ${
        input.proposerListingLocation
      }, for the same Exchange Period.`
    );
  } else {
    lines.push(
      "   This is a one-way hospitality exchange; no reciprocal asset is " +
        "offered for this Exchange Period."
    );
  }
  lines.push("   No money changes hands for the exchange itself.");
  lines.push("");

  lines.push("2. CARE & CONDITION");
  lines.push(
    "   Each Member agrees to return the other's property in the same " +
      "condition it was received, ordinary wear excepted. Members will treat " +
      "the property and its contents with reasonable care."
  );
  lines.push("");

  lines.push("3. RESPONSIBILITIES");
  lines.push(
    "   a. Guests are responsible for utilities consumed beyond ordinary use, " +
      "and for any tolls, fuel, or fines incurred during a vehicle exchange."
  );
  lines.push(
    "   b. Members will disclose any house rules, parking restrictions, alarm " +
      "codes, and operating instructions before the Exchange Period begins."
  );
  lines.push(
    "   c. Each Member confirms they have the legal right to offer the " +
      "property listed and that any required insurance is in force."
  );
  lines.push("");

  lines.push("4. DAMAGE & LIABILITY");
  lines.push(
    "   Members agree to promptly report any damage and to coordinate in good " +
      "faith on repair or replacement. SwapAway facilitates the introduction " +
      "only and is not a party to this Agreement."
  );
  lines.push("");

  lines.push("5. CANCELLATION");
  lines.push(
    "   Either Member may cancel before the Exchange Period begins by giving " +
      "written notice through the SwapAway platform. Members agree to be " +
      "considerate of travel plans already made."
  );
  lines.push("");

  lines.push("6. ACCEPTANCE");
  lines.push(
    "   By signing electronically below, each Member confirms they have read, " +
      "understood, and agreed to the terms of this Agreement."
  );
  lines.push("");
  lines.push(`   Host:  ${input.ownerName}`);
  lines.push(`   Guest: ${input.proposerName}`);

  return lines.join("\n");
}
