import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router';
import { useProduct } from '../hooks/useProduct';
import { useCart } from '../../cart/hook/useCart';
import { formatPrice } from '../../Shared/formatPrice';

const ProductDetail = () => {
    const { productId } = useParams();
    const [ searchParams ] = useSearchParams();
    const [ product, setProduct ] = useState(null);
    const [ selectedImage, setSelectedImage ] = useState(0);
    const [ selectedAttributes, setSelectedAttributes ] = useState({});
    const navigate = useNavigate();
    const { handleGetProductById } = useProduct();
    const { handleAddItem } = useCart()




    async function fetchProductDetails() {
        try {
            const data = await handleGetProductById(productId);
            // Handle both cases depending on how API is structured
            setProduct(data?.product || data);
        } catch (error) {
            console.error("Failed to fetch product details", error);
        }
    }

    useEffect(() => {
        fetchProductDetails();
    }, [ productId ]);

    useEffect(() => {
        if (product?.variants?.length > 0) {
            // Start on the colour picked on the product card, if there was one
            const pickedColor = searchParams.get('color');
            const startVariant = product.variants.find(variant => variant.attributes?.Color === pickedColor) || product.variants[ 0 ];
            setSelectedAttributes(startVariant.attributes || {});
        }
    }, [ product ]);

    const activeVariant = useMemo(() => {
        if (!product?.variants || product.variants.length === 0) return null;
        return product.variants.find(v => {
            if (!v.attributes) return false;
            const vKeys = Object.keys(v.attributes);
            const sKeys = Object.keys(selectedAttributes);
            const isMatch = vKeys.every(k => v.attributes[ k ] === selectedAttributes[ k ]);
            // If they don't have exactly the same keys, they shouldn't perfectly match, 
            // but we might only care about matching what's available.
            return vKeys.length === sKeys.length && isMatch;
        });
    }, [ product, selectedAttributes ]);


    console.log({ product, activeVariant })

    const availableAttributes = useMemo(() => {
        if (!product?.variants) return {};
        const attrs = {};
        product.variants.forEach(variant => {
            if (variant.attributes) {
                Object.entries(variant.attributes).forEach(([ key, value ]) => {
                    if (!attrs[ key ]) attrs[ key ] = new Set();
                    attrs[ key ].add(value);
                });
            }
        });
        Object.keys(attrs).forEach(key => {
            attrs[ key ] = Array.from(attrs[ key ]);
        });
        return attrs;
    }, [ product ]);

    useEffect(() => {
        setSelectedImage(0);
    }, [ activeVariant ]);

    const handleAttributeChange = (attrName, value) => {
        const newAttrs = { ...selectedAttributes, [ attrName ]: value };

        // Find if an exact match exists for this combination
        const exactMatch = product.variants.find(v => {
            const vAttrs = v.attributes || {};
            return Object.keys(newAttrs).every(k => newAttrs[ k ] === vAttrs[ k ]) &&
                Object.keys(vAttrs).every(k => newAttrs[ k ] === vAttrs[ k ]);
        });

        if (exactMatch) {
            setSelectedAttributes(exactMatch.attributes);
        } else {
            // Find any variant that has this newly selected attribute to fallback nicely
            const fallbackVariant = product.variants.find(v => v.attributes && v.attributes[ attrName ] === value);
            if (fallbackVariant) {
                setSelectedAttributes(fallbackVariant.attributes);
            } else {
                setSelectedAttributes(newAttrs);
            }
        }
    };

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center selection:bg-obsidian/20" style={{ backgroundColor: 'var(--color-porcelain)' }}>
                <p style={{ fontFamily: 'var(--font-sans)', color: 'var(--color-ash)' }} className="text-[13px] font-medium animate-pulse">
                    Retrieving piece...
                </p>
            </div>
        );
    }

    console.log(product)

    // Fallbacks
    const displayImages = (activeVariant?.images && activeVariant.images.length > 0)
        ? activeVariant.images
        : (product.images && product.images.length > 0 ? product.images : [ { url: '/editorial_warm.png' } ]);

    const displayPrice = activeVariant?.price?.amount
        ? activeVariant.price
        : product.price;

    return (
        <>

            <div
                className="min-h-screen selection:bg-obsidian/20 pb-24"
                style={{ backgroundColor: 'var(--color-porcelain)', fontFamily: 'var(--font-sans)' }}
            >

                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24 pt-12 lg:pt-20">
                    <div className="flex flex-col lg:flex-row gap-12 lg:gap-24 items-start">

                        {/* ── LEFT: Image Gallery ── */}
                        <div className="w-full lg:w-[70%] flex flex-col-reverse md:flex-row gap-4 lg:gap-6">

                            {/* Thumbnails (Vertical on Desktop, Horizontal on Mobile) */}
                            {displayImages.length > 1 && (
                                <div className="flex flex-row md:flex-col gap-4 overflow-x-auto md:overflow-y-auto pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden w-full md:w-20 lg:w-24 flex-shrink-0 md:max-h-[calc(100vh-200px)]">
                                    {displayImages.map((img, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedImage(idx)}
                                            className={`flex-shrink-0 w-20 md:w-full aspect-[4/5] overflow-hidden transition-all duration-300 ${selectedImage === idx ? 'opacity-100 ring-1 ring-obsidian ring-offset-2' : 'opacity-50 hover:opacity-100'}`}
                                            style={{ backgroundColor: 'var(--color-porcelain-shade)', '--tw-ring-offset-color': 'var(--color-porcelain)' }}
                                        >
                                            <img

                                                src={img.url} alt={`View ${idx + 1}`} className="w-full h-full object-cover mix-blend-multiply" />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Main Image */}
                            <div className="relative w-full aspect-4/5 overflow-hidden isolate group" style={{ backgroundColor: 'var(--color-porcelain-shade)' }}>
                                <img
                                    src={displayImages[ selectedImage ]?.url || displayImages[ 0 ].url}
                                    alt={product.title}
                                    className="w-full h-full object-cover mix-blend-multiply transition-opacity duration-500"

                                />
                                {displayImages.length > 1 && (
                                    <>
                                        <button
                                            onClick={() => setSelectedImage(prev => prev === 0 ? displayImages.length - 1 : prev - 1)}
                                            className="absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border"
                                            style={{ backgroundColor: 'rgb(241 237 225 / 0.8)', borderColor: 'var(--color-porcelain-dark)', color: 'var(--color-obsidian)' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-porcelain)'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgb(241 237 225 / 0.8)'}
                                            aria-label="Previous image"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M15 19l-7-7 7-7" /></svg>
                                        </button>
                                        <button
                                            onClick={() => setSelectedImage(prev => prev === displayImages.length - 1 ? 0 : prev + 1)}
                                            className="absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 border"
                                            style={{ backgroundColor: 'rgb(241 237 225 / 0.8)', borderColor: 'var(--color-porcelain-dark)', color: 'var(--color-obsidian)' }}
                                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-porcelain)'}
                                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgb(241 237 225 / 0.8)'}
                                            aria-label="Next image"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.2" d="M9 5l7 7-7 7" /></svg>
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* ── RIGHT: Product Details ── */}
                        <div className="w-full lg:w-[30%] lg:sticky lg:top-24 flex flex-col pt-4">

                            <h1
                                className="text-3xl font-normal leading-tight tracking-[-0.01em] lg:text-[2rem] mb-3"
                                style={{ fontFamily: 'var(--font-display)', color: 'var(--color-obsidian)' }}
                            >
                                {product.title}
                            </h1>

                            <div className="mb-8">
                                <span
                                    className="text-base"
                                    style={{ color: 'var(--color-obsidian)' }}
                                >
                                    {displayPrice?.amount != null && formatPrice(displayPrice.amount, displayPrice.currency)}
                                </span>
                            </div>

                            <div className="h-px w-full mb-8" style={{ backgroundColor: 'var(--color-porcelain-dark)' }} />

                            {/* Options/Variants */}
                            {Object.entries(availableAttributes).map(([ attrName, values ]) => (
                                <div key={attrName} className="mb-6">
                                    <h3 className="text-[13px] font-medium mb-3" style={{ color: 'var(--color-obsidian)' }}>
                                        {attrName}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {values.map(val => {
                                            const isSelected = selectedAttributes[ attrName ] === val;
                                            return (
                                                <button
                                                    key={val}
                                                    onClick={() => handleAttributeChange(attrName, val)}
                                                    className={`px-4 py-2 text-[13px] font-medium transition-all duration-300 border ${isSelected ? 'border-obsidian bg-obsidian text-porcelain' : 'border-porcelain-dark text-obsidian hover:border-obsidian'}`}
                                                    style={isSelected ? {} : { backgroundColor: 'transparent' }}
                                                >
                                                    {val}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            {/* Stock Information */}
                            {activeVariant && activeVariant.stock !== undefined && (
                                <div className="mb-6">
                                    <span className={`text-[13px] font-medium ${activeVariant.stock > 0 ? 'text-green-900' : 'text-burgundy'}`}>
                                        {activeVariant.stock > 0 ? `${activeVariant.stock} in stock` : 'Out of stock'}
                                    </span>
                                </div>
                            )}

                            <div className="mb-12">
                                <h3 className="text-[13px] font-medium mb-4" style={{ color: 'var(--color-obsidian)' }}>
                                    The Details
                                </h3>
                                <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ash)' }}>
                                    {product.description}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-4 mt-auto">
                                <button
                                    className="w-full py-4 text-[13px] font-medium transition-all duration-300"
                                    style={{
                                        backgroundColor: 'var(--color-obsidian)',
                                        color: 'var(--color-porcelain)',
                                        fontFamily: 'var(--font-sans)'
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.backgroundColor = 'var(--color-porcelain-dark)';
                                        e.currentTarget.style.color = 'var(--color-obsidian)';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.backgroundColor = 'var(--color-obsidian)';
                                        e.currentTarget.style.color = 'var(--color-porcelain)';
                                    }}
                                    onClick={() => {
                                        handleAddItem({
                                            productId: product._id,
                                            variantId: activeVariant._id
                                        })
                                    }}
                                >
                                    Add to Cart
                                </button>

                                <button
                                    className="w-full py-4 text-[13px] font-medium transition-all duration-300 border"
                                    style={{
                                        backgroundColor: 'transparent',
                                        borderColor: 'var(--color-porcelain-dark)',
                                        color: 'var(--color-obsidian)',
                                        fontFamily: 'var(--font-sans)'
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.borderColor = 'var(--color-obsidian)';
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.borderColor = 'var(--color-porcelain-dark)';
                                    }}
                                >
                                    Buy Now
                                </button>
                            </div>

                            {/* Extra elegant details */}
                            <div className="mt-14 space-y-4 text-[13px]" style={{ color: 'var(--color-ash)' }}>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: 'var(--color-porcelain-dark)' }}>
                                    <span>Shipping</span>
                                    <span>Complimentary over ₹15,000</span>
                                </div>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: 'var(--color-porcelain-dark)' }}>
                                    <span>Returns</span>
                                    <span>Within 14 days of delivery</span>
                                </div>
                                <div className="flex justify-between border-b pb-3" style={{ borderColor: 'var(--color-porcelain-dark)' }}>
                                    <span>Authenticity</span>
                                    <span>100% Guaranteed</span>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductDetail;
