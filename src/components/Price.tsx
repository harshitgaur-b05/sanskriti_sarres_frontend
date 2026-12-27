const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Selling price, struck-through MRP and a highlighted discount. The discount needs an MRP above the price. */
export default function Price({ price, mrp, large = false }: { price: number; mrp?: number; large?: boolean }) {
  if (!(price > 0)) {
    return <span className={`font-body-md font-bold text-on-surface ${large ? "text-xl" : "text-sm"}`}>Price on request</span>;
  }
  const original = Number(mrp) > price ? Number(mrp) : null;

  return (
    <span className="font-body-md flex flex-wrap items-center gap-x-2 gap-y-1">
      <span className={`font-bold text-on-surface ${large ? "text-2xl" : "text-sm"}`}>{rupees(price)}</span>
      {original && (
        <>
          <span className={`text-on-surface-variant ${large ? "text-base" : "text-[11px]"}`}>
            MRP <s>{rupees(original)}</s>
          </span>
          <span className={`rounded-sm bg-[#8B1A1A] text-white font-bold ${large ? "text-sm px-2 py-0.5" : "text-[10px] px-1.5 py-0.5"}`}>
            {Math.round(((original - price) / original) * 100)}% OFF
          </span>
          {large && <span className="w-full text-sm font-semibold text-emerald-700">You save {rupees(original - price)}</span>}
        </>
      )}
    </span>
  );
}
