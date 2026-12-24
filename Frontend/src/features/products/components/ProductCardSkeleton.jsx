const Line = ({ width }) => <div className="mt-0.5 flex h-5 items-center"><div className={`h-3 bg-porcelain-shade ${width}`} /></div>

// Stands in for a ProductCard while it loads. It has the same height, so nothing moves when the card arrives
const ProductCardSkeleton = () => (
    <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="aspect-[2/3] bg-porcelain-shade" />
        <div className="pt-2.5">
            <Line width="w-3/4" />
            <Line width="w-1/3" />
            <Line width="w-1/4" />
        </div>
        <div className="mt-0.5 flex h-7 items-center gap-1.5">
            <div className="h-2 w-5 bg-porcelain-shade" />
            <div className="h-2 w-5 bg-porcelain-shade" />
        </div>
    </div>
)

export default ProductCardSkeleton
