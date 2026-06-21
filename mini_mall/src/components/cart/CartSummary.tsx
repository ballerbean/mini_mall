import { formatCurrency } from "@/lib/utils";
import { getDiscountRate } from "@/lib/membership";

interface CartSummaryProps {
  subtotal: number;
  membershipLevel: number;
}

const TIER_NAMES: Record<number, string> = {
  1: "心悦1级",
  2: "心悦2级",
  3: "心悦3级",
};

export default function CartSummary({
  subtotal,
  membershipLevel,
}: CartSummaryProps) {
  const discountRate = getDiscountRate(membershipLevel);
  const discountAmount = subtotal - subtotal * discountRate;
  const total = subtotal * discountRate;

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">商品小计</span>
        <span className="tabular-nums">{formatCurrency(subtotal)}</span>
      </div>

      {membershipLevel > 0 && (
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-gray-600">
            {TIER_NAMES[membershipLevel] || `会员等级${membershipLevel}`} 折扣
            <span className="ml-1 text-xs">
              ({(discountRate * 10).toFixed(1)}折)
            </span>
          </span>
          <span className="tabular-nums text-green-600">
            -{formatCurrency(discountAmount)}
          </span>
        </div>
      )}

      <div className="mt-3 flex justify-between border-t border-gray-200 pt-3">
        <span className="text-base font-medium">应付</span>
        <span className="text-lg font-bold text-primary tabular-nums">
          {formatCurrency(total)}
        </span>
      </div>
    </div>
  );
}
