import { ui } from "./cartStyles";
import { ProductImage } from "./CartItem";
import { BagIcon, HeartIcon, TrashIcon } from "./icons";
import { formatINR } from "../utils/cart.utils";

const SavedForLater = ({ lines, onMoveToCart, onWishlist, onRemove }) => {
  if (!lines.length) return null;
  return (
    <section aria-labelledby="saved-title" className="flex flex-col gap-4">
      <h2 id="saved-title" className="font-display text-lg font-semibold tracking-tight text-ink">
        Saved for later <span className="ml-1 text-sm font-medium text-ink/60 tabular-nums">({lines.length})</span>
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {lines.map((line, i) => (
          <li key={line._id} className={`${ui.card} p-4 flex gap-4 animate-cart-in`} style={{ animationDelay: `${i * 50}ms` }}>
            <ProductImage src={line.image} alt={line.product.title} className={`w-20 shrink-0 ${line.available ? "" : "opacity-50 grayscale"}`} />
            <div className="flex-1 min-w-0 flex flex-col">
              <p className="text-sm font-medium text-ink line-clamp-2">{line.product.title}</p>
              {line.chips.length > 0 && <p className="mt-0.5 text-xs text-ink/60 truncate">{line.chips.map((c) => c.value).join(" · ")}</p>}
              <p className="mt-1.5 text-sm font-semibold text-ink tabular-nums">
                {formatINR(line.unitPrice)}
                {line.discountPct > 0 && <span className="ml-2 text-xs font-normal text-ink/45 line-through">{formatINR(line.mrp)}</span>}
              </p>
              {!line.available && <p className="mt-1 text-xs text-[#A8443C]">Out of stock</p>}
              <div className="mt-auto pt-3 flex items-center gap-1">
                <button type="button" onClick={() => onMoveToCart(line._id)} disabled={!line.available}
                  className={`${ui.ghostBtn} h-9 px-3 text-xs ${ui.focus}`}>
                  <BagIcon className="w-4 h-4" /> Move to cart
                </button>
                <button type="button" onClick={() => onWishlist(line._id)} aria-label={`Move ${line.product.title} to wishlist`}
                  className={`${ui.textBtn} h-9 w-9 justify-center ${ui.focus}`}>
                  <HeartIcon className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => onRemove(line._id)} aria-label={`Remove ${line.product.title} from saved items`}
                  className={`${ui.textBtn} h-9 w-9 justify-center hover:text-[#A8443C] ${ui.focus}`}>
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default SavedForLater;
