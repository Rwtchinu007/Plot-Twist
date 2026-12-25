// SAMPLE TEXT for the legal pages. It describes how this site works today, but it is not legal advice:
// have it checked, and replace the contact details, before the shop opens to real customers.
const email = 'support@plottwist.example'
const updated = '25 December 2026'

export const legalPages = {
    privacy: {
        title: 'Privacy Policy',
        updated,
        intro: 'This policy explains what personal information Plot Twist collects, why we need it and the choices you have.',
        sections: [
            {
                id: 'information',
                title: 'Information we collect',
                text: 'We only collect what we need to run your account and deliver your orders.',
                list: [
                    'Account details: your name, email address, phone number and, if you add one, a profile picture.',
                    'Delivery details: the addresses you save and the address used for each order.',
                    'Order details: what you bought, the amount, and the payment and delivery status.',
                    'Saved items: your shopping cart and wishlist.',
                    'Visit details: the pages you open, your device type, your approximate location and how you found us.',
                ],
            },
            {
                id: 'use',
                title: 'How we use it',
                list: [
                    'To create your account and keep it secure.',
                    'To process payments, deliver orders and handle returns.',
                    'To confirm your email address, answer your questions and tell you about your orders.',
                    'To prevent fraud and meet our legal obligations.',
                ],
            },
            {
                id: 'payments',
                title: 'Payments',
                text: 'Payments are processed by Razorpay. Your card, UPI and bank details go directly to Razorpay and are never stored by Plot Twist. We only keep the payment reference and whether the payment succeeded.',
            },
            {
                id: 'sharing',
                title: 'Who we share it with',
                text: 'We do not sell your personal information. We share it only where it is needed to provide the service:',
                list: [
                    'Razorpay, to process payments.',
                    'Delivery partners and the seller of an item, to fulfil your order.',
                    'Google, if you choose to sign in with your Google account.',
                    'Google Analytics, to count visits and see which pages are used.',
                    'Providers that host our website, database, fonts and images, and that send our emails.',
                    'Authorities, when the law requires it.',
                ],
            },
            {
                id: 'cookies',
                title: 'Cookies and browser storage',
                text: 'We use one essential cookie to keep you signed in. If you are not signed in, your wishlist is stored in your own browser. Google Analytics sets cookies that count visits. We do not use advertising cookies. Razorpay may set its own cookies when you pay.',
            },
            {
                id: 'security',
                title: 'Security and storage',
                text: 'Passwords are stored in an encrypted form that we cannot read. We keep your information for as long as your account is open, and keep order records for as long as tax and accounting laws require. No online service is completely secure, so please use a strong password that you do not use elsewhere.',
            },
            {
                id: 'rights',
                title: 'Your choices',
                text: 'You can view and change your details, addresses and wishlist in your account at any time, and sign out your other devices under Account Security. To get a copy of your information or have your account deleted, contact us.',
            },
            {
                id: 'children',
                title: 'Children',
                text: 'Plot Twist is meant for people aged 18 or over. Younger customers should only use the site with a parent or guardian.',
            },
            {
                id: 'changes',
                title: 'Changes to this policy',
                text: 'We may update this policy from time to time. The date at the top shows when it last changed.',
            },
            { id: 'contact', title: 'Contact', text: 'Questions about your privacy? Write to us at', email },
        ],
    },
    terms: {
        title: 'Terms and Conditions',
        updated,
        intro: 'These terms apply when you use the Plot Twist website or buy from it. By creating an account or placing an order, you agree to them.',
        sections: [
            {
                id: 'account',
                title: 'Your account',
                text: 'Please give accurate details when you register, and keep your password to yourself. You are responsible for what happens in your account. Tell us straight away if you think someone else is using it. You must be 18 or over, or have permission from a parent or guardian.',
            },
            {
                id: 'products',
                title: 'Products and prices',
                text: 'We try to show colors, sizes and descriptions accurately, but colors can look different on your screen. Prices include applicable taxes. Prices and availability can change until your payment is complete. If an item is listed at an obviously wrong price, we may cancel the order and refund you in full.',
            },
            {
                id: 'orders',
                title: 'Orders and payment',
                text: 'Your order is placed once your payment is confirmed. Payments are handled by Razorpay. If an item turns out to be unavailable after you have paid, we will contact you and refund the amount for that item.',
            },
            {
                id: 'delivery',
                title: 'Delivery',
                text: 'We deliver to the address you choose at checkout, so please check it before you pay. Shipping is free on orders of ₹5,000 or more. Below that, the shipping fee is shown in your cart before you pay. Delivery times are estimates and can be affected by things outside our control.',
            },
            {
                id: 'returns',
                title: 'Returns and refunds',
                text: 'You can return items free of charge within 14 days of delivery. Items must be unworn, unwashed and have their original tags. Once we have received and checked the return, we refund you through your original payment method. If an item arrives damaged or is not what you ordered, contact us and we will put it right.',
            },
            {
                id: 'sellers',
                title: 'Sellers',
                text: 'Some items are listed by independent sellers. Sellers must own the products they list, describe them truthfully, have the right to use the photos they upload and keep their stock up to date. We may remove listings or accounts that break these rules.',
            },
            {
                id: 'use',
                title: 'Using the website',
                text: 'Please do not misuse the website. This includes trying to access other accounts, interfering with how the site works, copying its content for commercial use or placing fraudulent orders.',
            },
            {
                id: 'content',
                title: 'Our content',
                text: 'The Plot Twist name, logo, designs, text and photos belong to Plot Twist or its partners and may not be used without permission.',
            },
            {
                id: 'liability',
                title: 'Our responsibility',
                text: 'We are responsible for providing the products and services described here with reasonable care. We are not responsible for losses caused by events outside our control. Nothing in these terms limits the rights you have under consumer protection law.',
            },
            {
                id: 'law',
                title: 'Governing law',
                text: 'These terms are governed by the laws of India. We would like to solve any problem with you directly first, so please contact us before taking other steps.',
            },
            {
                id: 'changes',
                title: 'Changes to these terms',
                text: 'We may update these terms. The version that was published when you placed your order applies to that order.',
            },
            { id: 'contact', title: 'Contact', text: 'Questions about these terms or an order? Write to us at', email },
        ],
    },
}
