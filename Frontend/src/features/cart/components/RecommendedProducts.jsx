import { useRef, useState } from "react";
import { Link } from "react-router";
import { ui } from "./cartStyles";
import { ProductImage } from "./CartItem";
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, CheckIcon, Spinner } from "./icons";
import { formatINR } from "../utils/cart.utils";
import { PATHS } from "../../../App/paths";

const priceOf = (p) => {
  const prices = [p.price?.amount, ...(p.variants || []).map((v) => v.price?.amount)].filter((n) => n > 0);
  return prices.length ? Math.min(...prices) : 0;
};

// Horizontal, swipeable carousel with snap points; arrows appear on larger screens
const RecommendedProducts = ({ products, onAdd, title = "You may also like" }) => {
  const trackRef = useRef(null);
  const [pending, setPending] = useState({}); // productId → "busy" | "done"

  if (!products.length) return null;

  const scroll = (dir) => trackRef.current?.scrollBy({ left: dir * trackRef.current.clientWidth * 0.8, behavior: "smooth" });

  const add = async (product) => {
    setPending((p) => ({ ...p, [product._id]: "busy" }));
    const ok = await onAdd(product);
    setPending((p) => ({ ...p, [product._id]: ok ? "done" : undefined }));
    if (ok) setTimeout(() => setPending((p) => ({ ...p, [product._id]: undefined })), 1600);
  };

  const arrow = `hidden sm:grid place-items-center w-9 h-9 rounded-full border border-ink/12 text-ink/75 hover:text-primary hover:border-primary/50 transition duration-200 ${ui.focus}`;

  return (
    <section aria-labelledby="rec-title" className="flex flex-col gap-4 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <h2 id="rec-title" className="font-display text-lg font-semibold tracking-tight text-ink">{title}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => scroll(-1)} className={arrow} aria-label="Scroll recommendations left"><ChevronLeftIcon className="w-4 h-4" /></button>
          <button type="button" onClick={() => scroll(1)} className={arrow} aria-label="Scroll recommendations right"><ChevronRightIcon className="w-4 h-4" /></button>
        </div>
      </div>
      <ul ref={trackRef} className="no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1">
        {products.map((p) => {
          const state = pending[p._id];
          const real = !String(p._id).startsWith("rec_");
          const Wrap = real ? Link : "div";
          return (
            <li key={p._id} className={`${ui.card} snap-start shrink-0 w-[44%] min-[480px]:w-[30%] md:w-[23%] lg:w-[19%] p-3 flex flex-col`}>
              <Wrap {...(real ? { to: PATHS.product(p._id) } : {})} className={`group rounded-xl ${ui.focus}`}>
                <ProductImage src={p.images?.find((i) => i?.url)?.url} alt={p.title} />
                <p className="mt-2.5 text-sm font-medium text-ink line-clamp-1 group-hover:text-primary transition duration-200">{p.title}</p>
              </Wrap>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink/85 tabular-nums">
                  {p.variants?.length > 1 && <span className="text-xs font-normal text-ink/60">From </span>}
                  {formatINR(priceOf(p))}
                </span>
                <button type="button" onClick={() => add(p)} disabled={state === "busy"} aria-label={`Add ${p.title} to cart`}
                  className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-semibold transition duration-200 ${state === "done" ? "bg-emerald-600/12 text-emerald-800" : "bg-primary/10 text-primary hover:bg-primary hover:text-cream"} ${ui.focus}`}>
                  {state === "busy" ? <Spinner className="w-3.5 h-3.5" /> : state === "done" ? <CheckIcon className="w-3.5 h-3.5" /> : <PlusIcon className="w-3.5 h-3.5" />}
                  {state === "done" ? "Added" : "Add"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default RecommendedProducts;
