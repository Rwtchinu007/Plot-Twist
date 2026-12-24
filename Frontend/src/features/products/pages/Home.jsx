import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import Hero from '../components/Hero';
import ProductCarousel from '../components/ProductCarousel';
import CollectionBanners from '../components/CollectionBanners';
import RulesBanner from '../components/RulesBanner';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';
import LoadFailed from '../components/LoadFailed';
import ShopHeader from '../components/ShopHeader';
import Pagination from '../components/Pagination';
import { useProduct } from '../hooks/useProduct';
import { getCardId, getColorCards } from '../colorCards';
import { collections } from '../collections';
import { getFeaturedRow, getHomePicks } from '../homePicks';
import { useSearchParams } from 'react-router';

// The heading of each shop page. The last word of the title is shown in burgundy italics.
const headers = {
    all: { label: 'Shop all', title: 'The full story', text: 'Every piece, in every colour.' },
    new: { label: 'New arrivals', title: 'The next chapter', text: 'The latest pieces, newest first.' },
    bestsellers: { label: 'Bestsellers', title: 'The page turners' },
    Women: { label: 'Women', title: 'Her side of the story', text: 'Wide denim, sharp layers and tees that speak first.' },
    Men: { label: 'Men', title: 'His side of the story', text: 'Heavy hoodies, loose denim and prints worth a second look.' },
};

// Divides evenly into rows of 2, 3 and 4
const cardsPerPage = 24;

// "gender" is set on the Women and Men pages and limits the shop to those products
const Home = ({ view = 'all', gender = '' }) => {
    const { products: allProducts, productsStatus } = useSelector(state => state.product);
    const isLoading = productsStatus === 'loading';
    const [ searchParams ] = useSearchParams();
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const collection = collections.find(item => item.slug === searchParams.get('collection'));
    const { handleGetAllProducts } = useProduct();

    const load = () => { handleGetAllProducts().catch(console.error); }; // the page shows "productsStatus"

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(load, []);

    if (view === 'home') {
        const menPicks = getHomePicks(allProducts, 'Men');
        const womenPicks = getHomePicks(allProducts, 'Women');
        const featured = getFeaturedRow(allProducts, [ ...menPicks, ...womenPicks ]);

        return (
            <>
                <Hero />
                {productsStatus === 'failed' && <LoadFailed onRetry={load} className="px-6 py-14" />}
                <ProductCarousel {...featured} isLoading={isLoading} priority className="pb-8 pt-14 lg:pb-10 lg:pt-20" />
                <CollectionBanners />
                <ProductCarousel title="His side of the story" products={menPicks} isLoading={isLoading} viewAllTo="/men" className="pb-10 pt-10 lg:pb-14 lg:pt-12" />
                <RulesBanner />
                <ProductCarousel title="Her side of the story" products={womenPicks} isLoading={isLoading} viewAllTo="/women" className="pb-14 pt-10 lg:pb-20 lg:pt-14" />
            </>
        );
    }

    let products = allProducts || [];
    if (search) {
        products = products.filter(product => product.title.toLowerCase().includes(search.toLowerCase()));
    }
    if (gender) {
        products = products.filter(product => product.gender === gender);
    }
    if (category) {
        products = products.filter(product => product.category === category);
    }
    if (view === 'new') {
        // MongoDB ids start with the creation time, so the biggest id is the newest product
        products = [ ...products ].sort((a, b) => b._id.localeCompare(a._id));
    }
    if (view === 'bestsellers') {
        products = []; // needs sales data from the backend
    }

    // One card per colour
    let cards = getColorCards(products);
    if (collection) {
        // Only the hand-picked pieces, each in its chosen colour
        cards = collection.products.flatMap(({ title, color }) => {
            const product = products.find(item => item.title === title);
            return product ? [ { id: getCardId(product._id, color), product, color } ] : [];
        });
    }

    const pageCount = Math.ceil(cards.length / cardsPerPage);
    const page = Math.min(Math.max(Number.parseInt(searchParams.get('page')) || 1, 1), pageCount || 1);
    const visibleCards = cards.slice((page - 1) * cardsPerPage, page * cardsPerPage);

    let emptyMessage = 'We are currently preparing our next collection. Please check back later.';
    if (search) emptyMessage = `Nothing matches “${search}”. Try another word.`;
    if (view === 'bestsellers') emptyMessage = 'Our bestsellers are on the way. Browse the shop in the meantime.';

    let header = headers[ gender || view ];
    if (category) header = { label: gender || 'Shop', title: category };
    if (collection) header = { label: 'Collection', title: collection.title, text: collection.text };
    if (search) header = { label: 'Search', title: `Results for “${search}”` };

    return (
        <main className="bg-porcelain px-4 py-14 font-sans text-obsidian sm:px-6 lg:py-20">
            <ShopHeader {...header} count={cards.length} />

            {productsStatus === 'failed' ? <LoadFailed onRetry={load} /> : isLoading ? (
                <div aria-busy="true" className="grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                    {[ 1, 2, 3, 4, 5, 6, 7, 8 ].map(number => <ProductCardSkeleton key={number} />)}
                </div>
            ) : cards.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-2 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
                    {visibleCards.map(({ id, product, color }, index) => <ProductCard key={id} product={product} color={color} priority={index < 4} />)}
                </div>
            ) : (
                <p className="py-24 text-center text-sm text-ash">{emptyMessage}</p>
            )}

            <Pagination page={page} pageCount={pageCount} />
        </main>
    );
};

export default Home;
