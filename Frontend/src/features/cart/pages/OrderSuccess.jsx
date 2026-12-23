import React from 'react'
import { useLocation, Link } from 'react-router'

const tokens = {
    surface: 'var(--color-porcelain)',
    surfaceLow: 'var(--color-porcelain-light)',
    surfaceLowest: 'var(--color-porcelain-light)',
    surfaceHigh: 'var(--color-porcelain-light)',
    surfaceHighest: 'var(--color-porcelain-dark)',
    onSurface: 'var(--color-obsidian)',
    onSurfaceVariant: 'var(--color-ash)',
    secondary: 'var(--color-ash)',
    muted: 'var(--color-ash)',
    primary: 'var(--color-obsidian)',
    primaryDark: 'var(--color-obsidian)',
    outlineVariant: 'var(--color-porcelain-dark)',
    outline: 'var(--color-ash)',
}

const OrderSuccess = () => {
    const location = useLocation()

    const queryParams = new URLSearchParams(location.search)
    const orderId = queryParams.get("order_id") || "SN-00000"

    return (
        <>
            <div 
                className="min-h-screen pb-24 selection:bg-obsidian/20"
                style={{ backgroundColor: tokens.surface, fontFamily: 'var(--font-sans)' }}
            >
                <main className="pt-12 lg:pt-20 px-6 md:px-12 lg:px-24 max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                        
                        {/* Left Column: Success Message & Summary */}
                        <div className="lg:col-span-7 space-y-12">
                            <section className="space-y-6">
                                <span 
                                    className=" text-[10px]"
                                    style={{ color: tokens.secondary }}
                                >
                                    TRANSACTION COMPLETE
                                </span>
                                <h1 
                                    className="text-4xl md:text-5xl leading-tight tracking-[-0.01em]"
                                    style={{ fontFamily: 'var(--font-display)', color: tokens.onSurface }}
                                >
                                    A piece of our <br/>
                                    <i className="italic">Atelier</i> is yours.
                                </h1>
                                <div className="space-y-2 mt-6">
                                    <p 
                                        className="text-sm tracking-widest"
                                        style={{ color: tokens.outline }}
                                    >
                                        Order Reference
                                    </p>
                                    <p 
                                        className="text-2xl"
                                        style={{ fontFamily: 'var(--font-display)', color: tokens.primaryDark }}
                                    >
                                        #{orderId}
                                    </p>
                                </div>
                            </section>
                            
                            <section 
                                className="p-8 md:p-12 space-y-8"
                                style={{ backgroundColor: tokens.surfaceLow }}
                            >
                                <h3 
                                    className="text-xl pb-4"
                                    style={{ fontFamily: 'var(--font-display)', borderBottom: `1px solid ${tokens.outlineVariant}` }}
                                >
                                    Order Summary
                                </h3>
                                
                                <div className="flex gap-6 items-center">
                                    <div 
                                        className="w-24 h-32 flex-shrink-0 overflow-hidden"
                                        style={{ backgroundColor: tokens.surfaceHigh }}
                                    >
                                        <img 
                                            className="w-full h-full object-cover grayscale-[20%]" 
                                            alt="Close-up of a high-end luxury wool coat" 
                                            src="https://lh3.googleusercontent.com/aida-public/AB6AXuD2RecxLWsxoaJynjbfvLhuprDTMGsixBfioU4mbbHAwGqbpMf6F_huInjecTUxna_Zu_L7Gi4m-t0JDR9fsydoDl1zu3a-c0YusFQtRSFCdag1T6MBqd8acu7PunJfNXzTc5uK4eBNrw1lh0lgL_9CbR2AZs24nUxgGwKlUYjOEqEof9FSZrlOpzDmxlNMsvGmGAEPWFT42HixJtHAGEYo2R4TR2b-IV0kxjCslE4okGTbl-Ikc7WyUMQtSnfcurwHAc1qshFN3Ho"
                                        />
                                    </div>
                                    <div className="flex-grow space-y-1">
                                        <h4 
                                            className="text-lg"
                                            style={{ fontFamily: 'var(--font-display)' }}
                                        >
                                            Architectural Wool Overcoat
                                        </h4>
                                        <p 
                                            className="text-sm tracking-tighter"
                                            style={{ color: tokens.outline }}
                                        >
                                            Camel / Large
                                        </p>
                                        <p className="font-semibold mt-2">$1,450.00</p>
                                    </div>
                                </div>
                                
                                <div 
                                    className="space-y-4 pt-4"
                                    style={{ borderTop: `1px solid ${tokens.outlineVariant}` }}
                                >
                                    <div 
                                        className="flex justify-between text-sm tracking-widest"
                                        style={{ color: tokens.secondary }}
                                    >
                                        <span>Subtotal</span>
                                        <span>$1,450.00</span>
                                    </div>
                                    <div 
                                        className="flex justify-between text-sm tracking-widest"
                                        style={{ color: tokens.secondary }}
                                    >
                                        <span>Shipping</span>
                                        <span>Complimentary</span>
                                    </div>
                                    <div 
                                        className="flex justify-between text-lg pt-2"
                                        style={{ fontFamily: 'var(--font-display)' }}
                                    >
                                        <span>Total</span>
                                        <span style={{ color: tokens.primaryDark }}>$1,450.00</span>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Right Column: Delivery Details & Actions */}
                        <div className="lg:col-span-5 lg:sticky lg:top-40 space-y-12 mt-12 lg:mt-0">
                            <div className="space-y-10">
                                <div className="space-y-4">
                                    <h3 
                                        className="text-xl italic"
                                        style={{ fontFamily: 'var(--font-display)' }}
                                    >
                                        Arrival Estimate
                                    </h3>
                                    <p 
                                        className="leading-relaxed"
                                        style={{ color: tokens.onSurfaceVariant }}
                                    >
                                        Your curated selection is being prepared for transit. Expect arrival between <span className="font-semibold" style={{ color: tokens.onSurface }}>October 24th — 26th</span>.
                                    </p>
                                </div>
                                
                                <div className="space-y-4">
                                    <h3 
                                        className="text-xl italic"
                                        style={{ fontFamily: 'var(--font-display)' }}
                                    >
                                        Shipping Address
                                    </h3>
                                    <p 
                                        className="leading-relaxed tracking-tighter text-sm"
                                        style={{ color: tokens.onSurfaceVariant }}
                                    >
                                        Julianne V. Sterling<br/>
                                        742 Avenue Montaigne, Apt 4B<br/>
                                        Paris, France 75008
                                    </p>
                                </div>
                                
                                <div className="flex flex-col gap-4 pt-8">
                                    {/* Primary CTA */}
                                    <Link 
                                        to="/orders" 
                                        className="py-5 px-8 text-center text-xs transition-all duration-300"
                                        style={{
                                            backgroundColor: tokens.primaryDark,
                                            color: 'var(--color-porcelain-light)',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.opacity = '0.9'
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.opacity = '1'
                                        }}
                                    >
                                        View Order Status
                                    </Link>
                                    
                                    {/* Secondary CTA */}
                                    <Link 
                                        to="/" 
                                        className="py-5 px-8 text-center text-xs transition-all duration-300"
                                        style={{
                                            backgroundColor: 'transparent',
                                            border: `1px solid ${tokens.outline}`,
                                            color: tokens.onSurface,
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.backgroundColor = tokens.surfaceLow
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.backgroundColor = 'transparent'
                                        }}
                                    >
                                        Continue Shopping
                                    </Link>
                                </div>
                            </div>
                            
                            <div 
                                className="pt-12"
                                style={{ borderTop: `1px solid ${tokens.outlineVariant}40` }}
                            >
                                <p 
                                    className="text-[10px] tracking-widest leading-loose"
                                    style={{ color: tokens.outline }}
                                >
                                    A confirmation email has been dispatched. For bespoke alterations or inquiries, please contact our private concierge.
                                </p>
                            </div>
                        </div>
                        
                    </div>
                </main>
            </div>
        </>
    )
}

export default OrderSuccess