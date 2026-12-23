import React, { useEffect } from 'react';
import { useProduct } from '../hooks/useProduct';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { formatPrice } from '../../Shared/formatPrice';

const Dashboard = () => {
    const { handleGetSellerProduct } = useProduct();
    const sellerProducts = useSelector(state => state.product.sellerProducts);
    const navigate = useNavigate();

    useEffect(() => {
        handleGetSellerProduct();
    }, []);

    return (
        <>

            <div
                className="min-h-screen selection:bg-obsidian/20"
                style={{ backgroundColor: 'var(--color-porcelain)', fontFamily: 'var(--font-sans)' }}
            >
                <div className="max-w-7xl mx-auto px-8 lg:px-16 xl:px-24">

                    {/* ── Top Bar ── */}
                    <div className="pt-10 pb-0 flex items-center gap-5">
                        <button
                            onClick={() => navigate(-1)}
                            className="text-lg transition-colors duration-200 leading-none"
                            style={{ color: 'var(--color-ash)' }}
                            aria-label="Go back"
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-burgundy)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-ash)'}
                        >
                            ←
                        </button>
                    </div>

                    {/* ── Page Header ── */}
                    <div className="pt-10 pb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 overflow-hidden">
                        <div>
                            <h1
                                className="text-3xl font-normal leading-tight tracking-[-0.01em] lg:text-[2rem]"
                                style={{ fontFamily: 'var(--font-display)', color: 'var(--color-obsidian)' }}
                            >
                                Your Vault
                            </h1>
                        </div>

                        <button
                            onClick={() => navigate('/seller/create-product')}
                            className="py-4 px-8 text-[13px] font-medium transition-all duration-300 w-full md:w-auto text-center"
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
                        >
                            New Listing
                        </button>
                    </div>

                    {/* ── Product Grid ── */}
                    {sellerProducts && sellerProducts.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 gap-y-10 pb-24">
                            {sellerProducts.map(product => {
                                const imageUrl = product.images && product.images.length > 0
                                    ? product.images[ 0 ].url
                                    : '/editorial_warm.png'; // Fallback to our warm editorial

                                return (
                                    <div
                                        onClick={() => { navigate(`/seller/product/${product._id}`) }}
                                        key={product._id} className="group cursor-pointer flex flex-col">
                                        {/* Image Container */}
                                        <div className="aspect-[2/3] overflow-hidden isolate mb-3" style={{ backgroundColor: 'var(--color-porcelain-shade)' }}>
                                            <img
                                                src={imageUrl}
                                                alt={product.title}
                                                className="w-full h-full object-cover mix-blend-multiply"
                                            />
                                        </div>

                                        {/* Product Details */}
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-start justify-between gap-4">
                                                <h3
                                                    className="text-sm transition-colors duration-300 group-hover:text-burgundy"
                                                    style={{ color: 'var(--color-obsidian)' }}
                                                >
                                                    {product.title}
                                                </h3>
                                            </div>

                                            <p
                                                className="text-[13px] line-clamp-1 leading-relaxed"
                                                style={{ color: 'var(--color-ash)' }}
                                            >
                                                {product.description}
                                            </p>

                                            <div>
                                                <span
                                                    className="text-sm"
                                                    style={{ color: 'var(--color-obsidian)' }}
                                                >
                                                    {product.price && formatPrice(product.price.amount, product.price.currency)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-24 text-center flex flex-col items-center">
                            <span className="text-[13px] font-medium mb-4" style={{ color: 'var(--color-obsidian)' }}>Empty Vault</span>
                            <p className="max-w-md mx-auto text-sm leading-relaxed" style={{ color: 'var(--color-ash)' }}>
                                You haven't added any curated pieces to your archive yet. Begin by creating a new listing.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Dashboard;
