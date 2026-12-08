import { useId, useState } from "react";
import { ui } from "./cartStyles";
import { PinIcon, Spinner } from "./icons";
import { estimateDelivery } from "../utils/cart.utils";

const PincodeCheck = ({ pincode, onChange }) => {
  const [value, setValue] = useState(pincode);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(() => (pincode ? estimateDelivery(pincode) : null));
  const id = useId();

  const check = async (e) => {
    e.preventDefault();
    setBusy(true);
    // API: GET /api/delivery/estimate?pincode=… → { serviceable, days, cod }
    await new Promise((r) => setTimeout(r, 400));
    const r = estimateDelivery(value.trim());
    setBusy(false);
    setResult(r);
    if (r.ok) onChange(value.trim(), r.days);
  };

  return (
    <form onSubmit={check} className={`${ui.card} p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center gap-3`}>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-ink shrink-0">
        <PinIcon className="w-4 h-4 text-primary" /> Check delivery
      </label>
      <div className="flex gap-2 flex-1">
        <input id={id} value={value} inputMode="numeric" maxLength={6} placeholder="Enter pincode"
          onChange={(e) => { setValue(e.target.value.replace(/\D/g, "")); setResult(null); }}
          aria-describedby={`${id}-msg`} className={`${ui.input} h-10 tabular-nums sm:max-w-44`} />
        <button type="submit" disabled={busy || value.length !== 6} className={`${ui.ghostBtn} h-10 px-4 text-sm shrink-0 ${ui.focus}`}>
          {busy ? <Spinner /> : "Check"}
        </button>
      </div>
      <p id={`${id}-msg`} role="status" className={`text-sm ${result ? "" : "sr-only"} ${result?.ok ? "text-emerald-700" : "text-[#A8443C]"}`}>
        {result?.message}
      </p>
    </form>
  );
};

export default PincodeCheck;
