export type CleaningServiceId =
  | "regular"
  | "deep"
  | "end_of_tenancy"
  | "office"
  | "move";

export type ExtraId =
  | "oven"
  | "fridge"
  | "windows"
  | "cupboards"
  | "carpet"
  | "balcony";

export const CLEANING_SERVICES: {
  id: CleaningServiceId;
  label: string;
  description: string;
}[] = [
  {
    id: "regular",
    label: "Regular Home Cleaning",
    description: "Recurring or one-off cleans to keep your home spotless.",
  },
  {
    id: "deep",
    label: "Deep Cleaning",
    description: "A thorough top-to-bottom clean for every surface and corner.",
  },
  {
    id: "end_of_tenancy",
    label: "End of Tenancy Cleaning",
    description: "Move-ready cleans designed to help get your deposit back.",
  },
  {
    id: "office",
    label: "Office Cleaning",
    description: "Professional cleans for workplaces and shared spaces.",
  },
  {
    id: "move",
    label: "Move-in / Move-out Cleaning",
    description: "Fresh starts and clean handovers for changing homes.",
  },
];

export const EXTRAS: {
  id: ExtraId;
  label: string;
  pricePence: number;
}[] = [
  { id: "oven", label: "Oven", pricePence: 2500 },
  { id: "fridge", label: "Fridge", pricePence: 2000 },
  { id: "windows", label: "Windows", pricePence: 2500 },
  { id: "cupboards", label: "Kitchen cupboards & drawers", pricePence: 2000 },
  { id: "carpet", label: "Carpet shampoo (per room)", pricePence: 3000 },
  { id: "balcony", label: "Balcony / patio", pricePence: 1500 },
];

const BASE: Record<CleaningServiceId, number> = {
  // Calibrated so deep: 1 bed + 1 bath + oven + fridge + windows + cupboards = £180
  regular: 4500,
  deep: 5500,
  end_of_tenancy: 7500,
  office: 6000,
  move: 7000,
};

const BEDROOM_PENCE: Record<CleaningServiceId, number> = {
  regular: 1500,
  deep: 2000,
  end_of_tenancy: 2500,
  office: 0,
  move: 2200,
};

const BATHROOM_PENCE: Record<CleaningServiceId, number> = {
  regular: 1200,
  deep: 1500,
  end_of_tenancy: 1800,
  office: 1000,
  move: 1600,
};

const SIZE_MULTIPLIER: Record<string, number> = {
  small: 0.9,
  medium: 1,
  large: 1.2,
};

export type PricingInput = {
  service: CleaningServiceId;
  bedrooms: number;
  bathrooms: number;
  propertySize?: string;
  extras?: ExtraId[];
};

export type PricingResult = {
  totalPence: number;
  depositPence: number;
  remainingPence: number;
  breakdown: { label: string; amountPence: number }[];
};

export function calculatePrice(input: PricingInput): PricingResult {
  const bedrooms = Math.max(0, Math.min(10, input.bedrooms || 0));
  const bathrooms = Math.max(0, Math.min(10, input.bathrooms || 0));
  const extras = input.extras ?? [];
  const sizeKey = input.propertySize || "medium";
  const sizeMult = SIZE_MULTIPLIER[sizeKey] ?? 1;

  const breakdown: { label: string; amountPence: number }[] = [];

  const base = BASE[input.service];
  breakdown.push({ label: "Base clean", amountPence: base });

  if (bedrooms > 0 && BEDROOM_PENCE[input.service] > 0) {
    const bedTotal = bedrooms * BEDROOM_PENCE[input.service];
    breakdown.push({
      label: `${bedrooms} bedroom${bedrooms === 1 ? "" : "s"}`,
      amountPence: bedTotal,
    });
  }

  if (bathrooms > 0) {
    const bathTotal = bathrooms * BATHROOM_PENCE[input.service];
    breakdown.push({
      label: `${bathrooms} bathroom${bathrooms === 1 ? "" : "s"}`,
      amountPence: bathTotal,
    });
  }

  let subtotal =
    base +
    bedrooms * BEDROOM_PENCE[input.service] +
    bathrooms * BATHROOM_PENCE[input.service];

  if (sizeMult !== 1) {
    const sizeAdd = Math.round(subtotal * (sizeMult - 1));
    breakdown.push({
      label: `Property size (${sizeKey})`,
      amountPence: sizeAdd,
    });
    subtotal += sizeAdd;
  }

  for (const extraId of extras) {
    const extra = EXTRAS.find((e) => e.id === extraId);
    if (extra) {
      breakdown.push({ label: extra.label, amountPence: extra.pricePence });
      subtotal += extra.pricePence;
    }
  }

  const totalPence = Math.round(subtotal);
  const depositPence = Math.round(totalPence * 0.5);
  const remainingPence = totalPence - depositPence;

  return { totalPence, depositPence, remainingPence, breakdown };
}

export function formatGBP(pence: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(pence / 100);
}

export function getServiceLabel(id: string): string {
  return CLEANING_SERVICES.find((s) => s.id === id)?.label ?? id;
}

export function generateBookingReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `RC-${code}`;
}
