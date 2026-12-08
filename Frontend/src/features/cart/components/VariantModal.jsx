import { useMemo, useState } from "react";
import Dialog from "./Dialog";
import { ui } from "./cartStyles";
import { Spinner } from "./icons";
import { attributesOf, optionGroups } from "../../products/utils/variants";
import { formatINR, unitPriceOf, LOW_STOCK_THRESHOLD } from "../utils/cart.utils";

const matches = (variant, selection) => {
  const attrs = attributesOf(variant);
  return Object.entries(selection).every(([k, v]) => attrs[k] === v);
};

/**
 * Pick size/colour for a cart line (mode "edit") or before a quick add (mode "add").
 * Mount it with a `key` per product so the selection resets for each one.
 */
const VariantModal = ({ product, current, mode = "edit", onClose, onConfirm }) => {
  const variants = useMemo(() => product?.variants || [], [product]);
  const groups = useMemo(() => optionGroups(variants), [variants]);
  const [selection, setSelection] = useState(() => {
    const start = current || variants.find((v) => Number(v.stock) > 0) || variants[0];
    return { ...attributesOf(start) };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const matched = variants.find((v) => groups.every((g) => attributesOf(v)[g.key] === selection[g.key]));
  const stock = Number(matched?.stock) || 0;
  const unchanged = mode === "edit" && matched && current && String(matched._id) === String(current._id);

  // An option value is "available" if some in-stock variant has it alongside the other current choices
  const available = (key, value) =>
    variants.some((v) => Number(v.stock) > 0 && matches(v, { ...selection, [key]: value }));

  const confirm = async () => {
    if (!matched) return;
    setBusy(true);
    setError("");
    const result = await onConfirm(matched);
    setBusy(false);
    if (result?.ok === false) setError(result.message);
    else onClose();
  };

  return (
    <Dialog
      open={Boolean(product)}
      onClose={onClose}
      title={mode === "edit" ? "Edit options" : "Choose options"}
      description={product?.title}
      footer={
        <>
          <button type="button" onClick={onClose} className={`${ui.ghostBtn} h-11 px-5 text-sm ${ui.focus}`}>Cancel</button>
          <button type="button" onClick={unchanged ? onClose : confirm} disabled={!matched || !stock || busy}
            className={`${ui.primaryBtn} h-11 px-5 text-sm ${ui.focus}`}>
            {busy ? <Spinner /> : unchanged ? "Done" : mode === "edit" ? "Update item" : "Add to cart"}
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {groups.map((g) => (
          <fieldset key={g.key}>
            <legend className="mb-2.5 text-sm text-ink/60">
              {g.key}: <span className="font-medium text-ink">{selection[g.key] || "—"}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {g.values.map((value) => {
                const active = selection[g.key] === value;
                const ok = available(g.key, value);
                return (
                  <button key={value} type="button" aria-pressed={active}
                    onClick={() => setSelection((s) => ({ ...s, [g.key]: value }))}
                    className={`min-w-11 h-10 px-3.5 rounded-xl border text-sm font-medium transition duration-200 ${ui.focus} ${
                      active ? "border-primary bg-primary/10 text-ink" : "border-ink/12 text-ink/75 hover:border-primary/50"
                    } ${ok ? "" : "line-through opacity-50"}`}>
                    {value}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="rounded-xl bg-cream border border-ink/8 px-4 py-3 flex items-center justify-between text-sm" aria-live="polite">
          <span className="font-semibold text-ink tabular-nums">{matched ? formatINR(unitPriceOf(product, matched)) : "—"}</span>
          <span className={!matched || !stock ? "text-[#A8443C]" : stock <= LOW_STOCK_THRESHOLD ? "text-warn" : "text-emerald-700"}>
            {!matched ? "Unavailable combination" : !stock ? "Out of stock" : stock <= LOW_STOCK_THRESHOLD ? `Only ${stock} left` : "In stock"}
          </span>
        </div>
        {error && <p role="alert" className="text-sm text-[#A8443C]">{error}</p>}
      </div>
    </Dialog>
  );
};

export default VariantModal;
