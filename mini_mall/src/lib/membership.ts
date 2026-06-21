export const MEMBERSHIP_TIERS = [
  { level: 0, name: "普通会员", minSpent: 0, discount: 1.0 },
  { level: 1, name: "心悦1级", minSpent: 2000, discount: 0.95 },
  { level: 2, name: "心悦2级", minSpent: 5000, discount: 0.92 },
  { level: 3, name: "心悦3级", minSpent: 8000, discount: 0.9 },
] as const;

export type MembershipTier = (typeof MEMBERSHIP_TIERS)[number];

export function getMembershipTier(totalSpent: number): MembershipTier {
  for (let i = MEMBERSHIP_TIERS.length - 1; i >= 0; i--) {
    if (totalSpent >= MEMBERSHIP_TIERS[i].minSpent) {
      return MEMBERSHIP_TIERS[i];
    }
  }
  return MEMBERSHIP_TIERS[0];
}

export function getDiscountRate(membershipLevel: number): number {
  const tier = MEMBERSHIP_TIERS.find((t) => t.level === membershipLevel);
  return tier?.discount ?? 1.0;
}
