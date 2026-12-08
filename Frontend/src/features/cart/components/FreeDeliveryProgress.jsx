import { TruckIcon, CheckIcon } from "./icons";
import { formatINR } from "../utils/cart.utils";

const FreeDeliveryProgress = ({ remaining, progress }) => {
  const done = remaining <= 0;
  return (
    <div className="rounded-xl bg-cream border border-ink/8 p-3.5">
      <p className="flex items-center gap-2 text-sm text-ink/75">
        {done ? <CheckIcon className="w-4 h-4 text-emerald-700" /> : <TruckIcon className="w-4 h-4 text-primary" />}
        {done ? (
          <span>You've unlocked <span className="font-semibold text-emerald-700">FREE delivery</span></span>
        ) : (
          <span>Add <span className="font-semibold text-ink tabular-nums">{formatINR(remaining)}</span> more for free delivery</span>
        )}
      </p>
      <div className="mt-2.5 h-1.5 rounded-full bg-ink/5 overflow-hidden"
        role="progressbar" aria-label="Progress to free delivery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-out ${done ? "bg-emerald-600" : "bg-gradient-to-r from-accent to-accent-strong"}`}
          style={{ width: `${Math.max(progress * 100, 4)}%` }}
        />
      </div>
    </div>
  );
};

export default FreeDeliveryProgress;
