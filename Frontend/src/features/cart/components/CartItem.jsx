import { useState } from "react";
import { Link } from "react-router";
import QuantityStepper from "./QuantityStepper";
import { ui } from "./cartStyles";
import { TrashIcon, BookmarkIcon, HeartIcon, EditIcon, TruckIcon, AlertIcon } from "./icons";
import { formatINR, deliveryDate } from "../utils/cart.utils";
import { PATHS } from "../../../App/paths";

const COLLAPSE_MS = 300;

export const ProductImage = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden rounded-xl bg-sand/40 aspect-[3/4] ${className}`}>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)}
          className="absolute inset-0 w-full h-full object-cover transition duration-300 group-hover:scale-105" />
      ) : (
        <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold text-primary/30">
          {alt?.charAt(0) || "S"}
        </span>
      )}
    </div>
  );
};

const Chip = ({ children }) => (
  <span className="inline-flex items-center h-7 px-2.5 rounded-lg bg-ink/5 border border-ink/12 text-xs text-ink/75">
    {children}
  </span>
);

/**
 * One cart line. Removal collapses the card first, then calls the parent, so the list
 * closes the gap smoothly. `isLast` routes removal through the parent's confirm dialog instead.
 */
const CartItem = ({ line, index = 0, deliveryDays, isLast, onQuantity, onLimit, onRemove, onConfirmRemove, onSaveForLater, onWishlist, onEdit, interactive = true }) => {
  const [leaving, setLeaving] = useState(false);
  const productUrl = line.product._id?.startsWith("demo_") ? null : PATHS.product(line.product._id);
  const hasOptions = (line.product.variants?.length || 0) > 1;

  const collapseThen = (fn) => {
    setLeaving(true);
    setTimeout(fn, COLLAPSE_MS);
  };
  const remove = () => (isLast ? onConfirmRemove(line._id) : collapseThen(() => onRemove(line._id)));

  const ImageWrap = productUrl ? Link : "div";
  const TitleWrap = productUrl ? Link : "span";

  return (
    <li
      className={`grid transition-all duration-300 ease-out ${leaving ? "grid-rows-[0fr] opacity-0 -translate-x-2" : "grid-rows-[1fr] opacity-100"}`}
      aria-hidden={leaving || undefined}
    >
      <div className="overflow-hidden">
        <article
          className={`${ui.card} p-4 sm:p-6 animate-cart-in`}
          style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }}
          aria-label={line.product.title}
        >
          <div className="flex gap-4 sm:gap-5">
            <ImageWrap {...(productUrl ? { to: productUrl } : {})}
              className={`group shrink-0 w-24 sm:w-32 self-start rounded-xl ${ui.focus} ${line.available ? "" : "opacity-50 grayscale"}`}
              aria-label={productUrl ? `View ${line.product.title}` : undefined}>
              <ProductImage src={line.image} alt={line.product.title} />
            </ImageWrap>

            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {/* Title + line total */}
              <div className="flex items-start justify-between gap-3">
                <div className={`min-w-0 ${line.available ? "" : "opacity-60"}`}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/60">{line.product.brand}</p>
                  <TitleWrap {...(productUrl ? { to: productUrl } : {})}
                    className={`mt-1 block text-base font-medium text-ink leading-snug line-clamp-2 transition duration-200 hover:text-primary rounded ${ui.focus}`}>
                    {line.product.title}
                  </TitleWrap>
                  <p className="mt-1 text-sm text-ink/60 truncate">Sold by {line.product.seller}</p>
                </div>
                <div className="hidden sm:block text-right shrink-0">
                  <p className={`text-lg font-semibold tabular-nums ${line.available ? "text-ink" : "text-ink/45 line-through"}`}>
                    {formatINR(line.unitPrice * line.quantity)}
                  </p>
                  {line.quantity > 1 && <p className="text-xs text-ink/60 tabular-nums">{formatINR(line.unitPrice)} each</p>}
                </div>
              </div>

              {/* Variant chips */}
              {(line.chips.length > 0 || hasOptions) && (
                <div className="flex flex-wrap items-center gap-2">
                  {line.chips.map((c) => <Chip key={c.key}>{c.key}: <span className="ml-1 font-medium text-ink">{c.value}</span></Chip>)}
                  {hasOptions && interactive && (
                    <button type="button" onClick={() => onEdit(line)} className={`${ui.textBtn} h-7 px-2 ${ui.focus}`}
                      aria-label={`Edit size or colour for ${line.product.title}`}>
                      <EditIcon className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                </div>
              )}

              {/* Price */}
              <div className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${line.available ? "" : "opacity-60"}`}>
                <span className="text-lg font-semibold text-ink tabular-nums">{formatINR(line.unitPrice)}</span>
                {line.discountPct > 0 && (
                  <>
                    <span className="text-sm text-ink/45 line-through tabular-nums">{formatINR(line.mrp)}</span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-600/10 px-1.5 py-0.5 rounded-md tabular-nums">{line.discountPct}% OFF</span>
                  </>
                )}
                {line.priceChange !== 0 && line.available && (
                  <span className={`text-xs ${line.priceChange < 0 ? "text-emerald-700" : "text-warn"}`}>
                    {line.priceChange < 0 ? "Price dropped" : "Price increased"} by {formatINR(Math.abs(line.priceChange))}
                  </span>
                )}
              </div>

              {/* Stock + delivery */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                {line.available ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true" /> In stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#A8443C]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#A8443C]" aria-hidden="true" /> Out of stock
                  </span>
                )}
                {line.lowStock && (
                  <span className="inline-flex items-center gap-1.5 text-warn font-medium">
                    <AlertIcon className="w-4 h-4" /> Only {line.stock} left
                  </span>
                )}
                {line.available && (
                  <span className="inline-flex items-center gap-1.5 text-ink/60">
                    <TruckIcon className="w-4 h-4" /> Delivery by <span className="text-ink/85">{deliveryDate(deliveryDays)}</span>
                  </span>
                )}
              </div>

              {line.available && line.requestedQuantity > line.quantity && (
                <p className="text-xs text-warn">Stock changed — quantity reduced to {line.quantity}.</p>
              )}
            </div>
          </div>

          {/* Out of stock prompt */}
          {!line.available && interactive && (
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl bg-[#A8443C]/5 border border-[#A8443C]/15 p-3 sm:p-4">
              <p className="flex-1 text-sm text-ink/75 leading-relaxed">
                This item is out of stock and won't be included in your total. Move it to your wishlist and we'll keep it for you.
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => collapseThen(() => onWishlist(line._id))} className={`${ui.primaryBtn} h-10 px-4 text-sm ${ui.focus}`}>
                  <HeartIcon className="w-4 h-4" /> Move to wishlist
                </button>
                <button type="button" onClick={remove} className={`${ui.ghostBtn} h-10 px-3 text-sm ${ui.focus}`} aria-label={`Remove ${line.product.title}`}>
                  <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Controls */}
          {line.available && interactive && (
            <div className="mt-4 pt-4 border-t border-ink/8 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <QuantityStepper
                  value={line.quantity}
                  max={line.stock}
                  label={`Quantity for ${line.product.title}`}
                  onChange={(q) => onQuantity(line._id, q)}
                  onLimit={(max) => onLimit(max, line)}
                />
                <p className="sm:hidden text-base font-semibold text-ink tabular-nums">{formatINR(line.lineTotal)}</p>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 -mr-2">
                <button type="button" onClick={() => collapseThen(() => onSaveForLater(line._id))} className={`${ui.textBtn} h-9 px-2 ${ui.focus}`}
                  aria-label={`Save ${line.product.title} for later`}>
                  <BookmarkIcon className="w-4 h-4" /> <span className="hidden min-[400px]:inline">Save for later</span>
                </button>
                <button type="button" onClick={() => collapseThen(() => onWishlist(line._id))} className={`${ui.textBtn} h-9 px-2 ${ui.focus}`}
                  aria-label={`Move ${line.product.title} to wishlist`}>
                  <HeartIcon className="w-4 h-4" /> <span className="hidden md:inline">Wishlist</span>
                </button>
                <button type="button" onClick={remove} className={`${ui.textBtn} h-9 px-2 hover:text-[#A8443C] ${ui.focus}`}
                  aria-label={`Remove ${line.product.title} from cart`}>
                  <TrashIcon className="w-4 h-4" /> <span className="hidden min-[400px]:inline">Remove</span>
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </li>
  );
};

export default CartItem;
