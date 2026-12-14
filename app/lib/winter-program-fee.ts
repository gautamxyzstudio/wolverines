export interface WinterChildInput {
  childName: string;
  dateOfBirth: string;
  gender: string;
}

export type WinterAgeTierId = "under5" | "ages5to7" | "ages8Plus";

export interface WinterAgeTier {
  id: WinterAgeTierId;
  label: string;
  shortLabel: string;
  price: number;
}

export const WINTER_PROGRAM_CONFIG = {
  programName: "Wolverines Winter Development Program 2026–2027",
  shortName: "Winter Development Program 2026–2027",
  currency: "CAD",
  defaultProcessingFeePercent: 3,
  tiers: {
    under5: {
      id: "under5" as WinterAgeTierId,
      label: "Under 5",
      shortLabel: "Under 5",
      price: 195,
    },
    ages5to7: {
      id: "ages5to7" as WinterAgeTierId,
      label: "Ages 5–7",
      shortLabel: "Ages 5–7",
      price: 220,
    },
    ages8Plus: {
      id: "ages8Plus" as WinterAgeTierId,
      label: "Ages 8 and above",
      shortLabel: "Ages 8+",
      price: 260,
    },
  },
  siblingDiscounts: {
    firstChildPercent: 0,
    secondChildPercent: 10,
    thirdPlusChildPercent: 15,
  },
} as const;

/**
 * Calculates age in whole years from YYYY-MM-DD relative to today (local/UTC safe).
 * Returns null if the DOB is empty, malformed, or in the future.
 */
export function calculateWinterChildAge(
  dateOfBirth: string,
  referenceDate = new Date(),
): number | null {
  if (!dateOfBirth) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirth.trim());
  if (!match) return null;

  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const birthDate = new Date(y, m, d);

  if (
    Number.isNaN(birthDate.getTime()) ||
    birthDate.getFullYear() !== y ||
    birthDate.getMonth() !== m ||
    birthDate.getDate() !== d
  ) {
    return null;
  }

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );
  if (birthDate > today) return null;

  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age >= 0 ? age : null;
}

export function getWinterAgeTier(age: number): WinterAgeTier {
  if (age < 5) return WINTER_PROGRAM_CONFIG.tiers.under5;
  if (age <= 7) return WINTER_PROGRAM_CONFIG.tiers.ages5to7;
  return WINTER_PROGRAM_CONFIG.tiers.ages8Plus;
}

export interface WinterChildFeeDetail extends WinterChildInput {
  originalIndex: number;
  age: number | null;
  tierId: WinterAgeTierId | null;
  tierLabel: string;
  baseFee: number;
  siblingRank: number | null; // 1 = highest-priced (Full Fee), 2 = 10% off, 3+ = 15% off
  discountPercent: number;
  discountLabel: string;
  discountAmount: number;
  finalFee: number;
  fee?: number; // Compatibility alias for Admin Registration Detail modal
}

export interface WinterFeeCalculationResult {
  subtotal: number;
  siblingDiscount: number;
  discountedSubtotal: number;
  processingFeePercent: number;
  processingFee: number;
  totalAmount: number;
  validChildrenCount: number;
  tierCounts: {
    under5: number;
    ages5to7: number;
    ages8Plus: number;
  };
  childrenWithFees: WinterChildFeeDetail[];
}

function roundCurrency(value: number): number {
  return Number(value.toFixed(2));
}

/**
 * Calculates Wolverines Winter Development Program 2026-2027 fees:
 * - Under 5: $195 | Ages 5-7: $220 | Ages 8+: $260
 * - Sibling Discounts (ordered highest-priced registration first):
 *   - 1st child (highest-priced): Full fee (0% discount)
 *   - 2nd child: 10% discount
 *   - 3rd child onward: 15% discount
 * - Plus 3% Stripe processing fee on the discounted subtotal
 */
export function calculateWinterProgramFee(
  children: WinterChildInput[],
  options: { processingFeePercent?: number; strict?: boolean } = {},
): WinterFeeCalculationResult {
  const processingFeePercent =
    options.processingFeePercent !== undefined
      ? options.processingFeePercent
      : WINTER_PROGRAM_CONFIG.defaultProcessingFeePercent;
  const strict = options.strict === true;

  const evaluated: WinterChildFeeDetail[] = children.map((child, idx) => {
    const age = calculateWinterChildAge(child.dateOfBirth);
    if (age === null) {
      if (strict) {
        throw new Error(
          `Please provide a valid date of birth (not in the future) for ${child.childName || `Child ${idx + 1}`}.`,
        );
      }
      return {
        ...child,
        originalIndex: idx,
        age: null,
        tierId: null,
        tierLabel: "",
        baseFee: 0,
        siblingRank: null,
        discountPercent: 0,
        discountLabel: "",
        discountAmount: 0,
        finalFee: 0,
      } satisfies WinterChildFeeDetail;
    }

    const tier = getWinterAgeTier(age);
    return {
      ...child,
      originalIndex: idx,
      age,
      tierId: tier.id,
      tierLabel: tier.label,
      baseFee: tier.price,
      siblingRank: null,
      discountPercent: 0,
      discountLabel: "",
      discountAmount: 0,
      finalFee: tier.price,
    } satisfies WinterChildFeeDetail;
  });

  // Sort valid children by highest-priced registration first (stable tie-breaker by form order)
  const validIndices = evaluated
    .filter((item) => item.age !== null)
    .sort((a, b) => {
      if (b.baseFee !== a.baseFee) return b.baseFee - a.baseFee;
      return a.originalIndex - b.originalIndex;
    });

  const tierCounts = { under5: 0, ages5to7: 0, ages8Plus: 0 };

  validIndices.forEach((item, rankIndex) => {
    const rank = rankIndex + 1;
    let discountPercent: number = WINTER_PROGRAM_CONFIG.siblingDiscounts.firstChildPercent;
    let discountLabel = "Full Fee";

    if (rank === 1 && validIndices.length > 1) {
      discountLabel = "1st Child (Full Fee)";
    } else if (rank === 2) {
      discountPercent = WINTER_PROGRAM_CONFIG.siblingDiscounts.secondChildPercent;
      discountLabel = "2nd Child (10% Off)";
    } else if (rank >= 3) {
      discountPercent = WINTER_PROGRAM_CONFIG.siblingDiscounts.thirdPlusChildPercent;
      discountLabel = rank === 3 ? "3rd Child (15% Off)" : `${rank}th Child (15% Off)`;
    }

    const discountAmount = roundCurrency((item.baseFee * discountPercent) / 100);
    const finalFee = roundCurrency(item.baseFee - discountAmount);

    const target = evaluated[item.originalIndex];
    target.siblingRank = rank;
    target.discountPercent = discountPercent;
    target.discountLabel = discountLabel;
    target.discountAmount = discountAmount;
    target.finalFee = finalFee;
    target.fee = finalFee;

    if (target.tierId === "under5") tierCounts.under5 += 1;
    else if (target.tierId === "ages5to7") tierCounts.ages5to7 += 1;
    else if (target.tierId === "ages8Plus") tierCounts.ages8Plus += 1;
  });

  const subtotal = roundCurrency(
    validIndices.reduce((sum, c) => sum + evaluated[c.originalIndex].baseFee, 0),
  );
  const siblingDiscount = roundCurrency(
    validIndices.reduce((sum, c) => sum + evaluated[c.originalIndex].discountAmount, 0),
  );
  const discountedSubtotal = roundCurrency(Math.max(0, subtotal - siblingDiscount));
  const processingFee = roundCurrency(
    discountedSubtotal * (processingFeePercent / 100),
  );
  const totalAmount = roundCurrency(discountedSubtotal + processingFee);

  return {
    subtotal,
    siblingDiscount,
    discountedSubtotal,
    processingFeePercent,
    processingFee,
    totalAmount,
    validChildrenCount: validIndices.length,
    tierCounts,
    childrenWithFees: evaluated,
  };
}
