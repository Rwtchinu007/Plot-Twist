import { MinusIcon, PlusIcon } from "./icons";
import { ui } from "./cartStyles";

/**
 * − / value / + with keyboard support (↑ ↓ Home End on the value).
 * At the max, + stays clickable (aria-disabled) so onLimit can explain why it won't go higher.
 */
const QuantityStepper = ({ value, min = 1, max, onChange, onLimit, label = "Quantity", disabled = false }) => {
  const atMin = value <= min;
  const atMax = value >= max;

  const set = (next) => {
    if (disabled) return;
    if (next > max) return onLimit?.(max);
    if (next < min) return;
    onChange(next);
  };

  const onKeyDown = (e) => {
    const map = { ArrowUp: value + 1, ArrowRight: value + 1, ArrowDown: value - 1, ArrowLeft: value - 1, Home: min, End: max };
    if (e.key in map) {
      e.preventDefault();
      set(map[e.key]);
    }
  };

  const btn = `grid place-items-center w-9 h-9 rounded-lg text-ink/85 transition duration-200 hover:bg-primary/8 hover:text-primary ${ui.focus}`;

  return (
    <div className={`inline-flex items-center gap-0.5 rounded-xl bg-cream border border-ink/12 p-0.5 ${disabled ? "opacity-50" : ""}`}>
      <button type="button" onClick={() => set(value - 1)} disabled={disabled || atMin}
        aria-label={`Decrease ${label.toLowerCase()}`} className={`${btn} disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink/85`}>
        <MinusIcon className="w-4 h-4" />
      </button>
      <span
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={onKeyDown}
        className={`w-8 h-9 grid place-items-center overflow-hidden rounded-lg text-sm font-semibold text-ink tabular-nums select-none ${ui.focus}`}
      >
        <span key={value} className="animate-qty">{value}</span>
      </span>
      <button type="button" onClick={() => set(value + 1)} disabled={disabled}
        aria-disabled={atMax} aria-label={`Increase ${label.toLowerCase()}`}
        className={`${btn} ${atMax ? "opacity-30 cursor-not-allowed hover:bg-transparent hover:text-ink/85" : ""}`}>
        <PlusIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

export default QuantityStepper;
