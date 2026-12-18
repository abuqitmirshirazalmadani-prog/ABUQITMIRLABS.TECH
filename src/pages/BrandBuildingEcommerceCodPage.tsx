import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';
import { 
    CheckCircle2, 
    ChevronDown, 
    ArrowRight, 
    ShoppingBag, 
    MapPin, 
    FileText, 
    ShieldCheck, 
    ExternalLink, 
    BookOpen,
    Globe,
    PhoneCall,
    Award
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';

export default function BrandBuildingEcommerceCodPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: "What does a COD ecommerce branding package include?",
            a: "A store identity system, product page structure, packaging and label design, insert cards, order-confirmation and dispatch message templates, a store website with a COD checkout flow, and a short brand guideline."
        },
        {
            q: "Is the store website included?",
            a: "Yes. Every COD ecommerce package includes a store website. Page count, product-page structure and checkout flow are agreed on the discovery call before the quote is issued."
        },
        {
            q: "Why is there no price on this page?",
            a: "The number of products, packaging SKUs, languages and store scope change the work. A written quote after a discovery call reflects your store."
        },
        {
            q: "Why does packaging matter for COD orders?",
            a: "Many Pakistani buyers pay cash at the door. A Gallup and Gilani survey reported six in ten respondents preferred cash on delivery for online purchases, so the parcel is often where the brand promise is confirmed or refused."
        },
        {
            q: "Do you handle the COD checkout and order messages?",
            a: "We design the checkout clarity, the total-cost display, the confirmation page and the order message templates. Courier integration and payment-provider setup are scoped separately."
        },
        {
            q: "Can you design for Shopify or a custom store?",
            a: "Yes. We design the brand layer for either. The platform choice depends on your product count, integrations and budget, and we advise on it during discovery."
        },
        {
            q: "Do you handle product photography?",
            a: "We provide photography direction and a shot list for product pages. The photography shoot itself is quoted separately."
        }
    ];

    const breadcrumbs = [
        { name: 'Home', to: '/' },
        { name: 'Brand Building', to: '/brand-building' },
        { name: 'COD Ecommerce', to: '/brand-building/ecommerce-cod' }
    ];

    const schemaData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": "https://www.abuqitmirlabs.tech/#organization",
                "name": "AbuQitmirLabs",
                "url": "https://www.abuqitmirlabs.tech",
                "address": { "@type": "PostalAddress", "addressLocality": "Karachi", "addressCountry": "PK" },
                "sameAs": [
                    "https://www.facebook.com/profile.php?id=61583768706452",
                    "https://www.instagram.com/abuqitmirlabs/",
                    "https://x.com/AbuQitmir",
                    "https://www.linkedin.com/company/abuqitmirlabs/"
                ]
            },
            {
                "@type": "WebPage",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod#webpage",
                "url": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod",
                "name": "COD Ecommerce Branding Pakistan | AbuQitmirLabs",
                "description": "Ecommerce branding for Pakistani COD stores: store identity, packaging, labels, order messages, product pages and a store website. Quote-based pricing.",
                "inLanguage": "en-PK",
                "isPartOf": { "@type": "WebSite", "url": "https://www.abuqitmirlabs.tech/", "name": "AbuQitmirLabs" },
                "breadcrumb": { "@id": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod#breadcrumb" }
            },
            {
                "@type": "Service",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod#service",
                "name": "COD Ecommerce Branding Package",
                "serviceType": "Ecommerce branding and store website design",
                "provider": { "@id": "https://www.abuqitmirlabs.tech/#organization" },
                "areaServed": ["Pakistan"],
                "description": "Store brand identity, product page structure, packaging and label design, insert cards, order-confirmation and dispatch message templates, and a COD-ready store website. Quote-based pricing."
            },
            {
                "@type": "FAQPage",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod#faq",
                "mainEntity": faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                    { "@type": "ListItem", "position": 2, "name": "Brand Building", "item": "https://www.abuqitmirlabs.tech/brand-building" },
                    { "@type": "ListItem", "position": 3, "name": "COD Ecommerce", "item": "https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod" }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-[#070707] text-neutral-100 font-sans selection:bg-[#ccff00] selection:text-black">
            <SEO
                title="COD Ecommerce Branding Pakistan | AbuQitmirLabs"
                description="Ecommerce branding for Pakistani COD stores: store identity, packaging, labels, order messages, product pages and a store website. Quote-based pricing."
                canonical="https://www.abuqitmirlabs.tech/brand-building/ecommerce-cod"
                keywords="ecommerce branding Pakistan COD, cash on delivery store branding, COD ecommerce website Pakistan, online store packaging Pakistan, ecommerce brand identity Pakistan, Shopify store design Pakistan"
                ogTitle="COD Ecommerce Branding Pakistan | AbuQitmirLabs"
                ogDescription="Ecommerce branding for Pakistani COD stores: store identity, packaging, labels, order messages, product pages and a store website. Quote-based pricing."
                ogImage="https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp"
                ogType="article"
                twitterCard="summary_large_image"
                twitterTitle="COD Ecommerce Branding Pakistan | AbuQitmirLabs"
                twitterDescription="Ecommerce branding for Pakistani COD stores: store identity, packaging, labels, order messages, product pages and a store website. Quote-based pricing."
                twitterImage="https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp"
                schema={schemaData}
            />

            <Header />

            <main className="pt-32 pb-24">
                <div className="max-w-4xl mx-auto px-6">
                    <Breadcrumbs items={breadcrumbs} />

                    <div className="mt-8 mb-12">
                        <span className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-[#ccff00] mb-4 block">
                            Industry Brand System
                        </span>
                        <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-medium text-white tracking-tight mb-8">
                            Ecommerce Branding for Cash-on-Delivery Stores in Pakistan
                        </h1>

                        {/* Direct Answer Block */}
                        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 shadow-2xl mb-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-[#ccff00]/5 blur-3xl rounded-full pointer-events-none" />
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-[#ccff00]/10 text-[#ccff00] shrink-0 mt-1">
                                    <ShoppingBag className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#ccff00] mb-2">Direct Answer</h3>
                                    <p className="text-neutral-200 text-base sm:text-lg leading-relaxed mb-4">
                                        An AbuQitmirLabs COD ecommerce branding package gives a Pakistani online store one identity across its product pages, packaging, labels, order messages and website, with a checkout that shows the full cost before the customer confirms. Every package includes a store website. Pricing is quoted after a discovery call, based on your product count, packaging formats, languages and store scope.
                                    </p>
                                    <p className="text-neutral-400 text-sm">
                                        For further details, scope, and custom requirements regarding the packages on this page, please <Link to="/contact" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">contact us</Link>. Every project quote is tailored.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Takeaways */}
                        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-950 border border-white/10 mb-12">
                            <h2 className="text-lg font-serif font-bold text-white mb-4 flex items-center gap-2">
                                <Award className="w-5 h-5 text-[#ccff00]" /> Quick Takeaways
                            </h2>
                            <ul className="space-y-3 text-neutral-300 text-sm sm:text-base">
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Most COD orders are decided twice: once on the product page and again when the parcel arrives. Both must describe the same product in the same words.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Show the total cost, the delivery timing and the return route before the customer confirms the order.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Packaging must protect the product through courier handling, and it must make the parcel recognisable at the door.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Order confirmations and dispatch messages carry the brand, so write them as part of the identity, not as afterthoughts.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>The price is quoted in writing after a discovery call, with every deliverable listed.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Article Body */}
                    <div className="prose prose-invert max-w-none space-y-12 text-neutral-300 font-sans leading-relaxed">
                        
                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Why COD stores lose orders at the door
                            </h2>
                            <p>
                                Cash on delivery is a major payment method in Pakistan. A nationally representative survey by Gallup and Gilani Pakistan found that six in ten online shoppers preferred COD when paying for online purchases.[1] Industry reporting cited in the U.S. government's 2019 Pakistan eCommerce trade guide suggests that roughly 95 percent of Pakistani e-commerce companies receive payment for online orders through COD.[2] That makes the doorstep a brand moment.
                            </p>
                            <p>
                                DHL's guidance for Pakistani sellers reports that roughly one in five COD parcels is returned to origin undelivered.[3] A parcel that arrives crushed, unbranded or different from the photos is one of the most common reasons a buyer refuses it.
                            </p>

                            {/* Sample COD Checkout Summary Block */}
                            <div className="my-6 p-6 rounded-2xl bg-neutral-900 border border-white/10 space-y-3">
                                <div className="text-xs font-mono text-[#ccff00] uppercase tracking-wider">Sample COD Checkout Summary Block</div>
                                <div className="text-white font-serif text-lg">[Product name] × [Quantity]</div>
                                <div className="text-neutral-400 text-sm flex justify-between border-b border-white/5 pb-2">
                                    <span>Subtotal</span>
                                    <span>[Total supplied by store]</span>
                                </div>
                                <div className="text-neutral-400 text-sm flex justify-between border-b border-white/5 pb-2">
                                    <span>Delivery Charges</span>
                                    <span>[Calculated at checkout]</span>
                                </div>
                                <div className="text-white font-bold text-base flex justify-between pt-1">
                                    <span>Total Cash on Delivery</span>
                                    <span className="text-[#ccff00]">[Total payable at door]</span>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What a COD ecommerce package includes
                            </h2>
                            <ul className="space-y-3 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Store identity:</strong> logo suite, colour palette, typography and a one-page guideline for product pages, packaging and messages.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Product page structure:</strong> a template with product name, variant, measurements, fabric or material, delivery timing and the return route visible before checkout.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Packaging and labels:</strong> box, mailer or bag design, outer label that identifies the parcel to the courier and buyer, and a tamper-evident seal where needed.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Insert cards:</strong> one card per order with the order summary, care or use guidance, exchange route and a support contact.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Order messages:</strong> confirmation, dispatch and delivery-update templates that repeat the order, the total and the next step.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Store website:</strong> responsive product, collection, checkout and contact pages on the same identity, with the COD total shown at checkout.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Handover:</strong> guideline document, editable source files and a handover call.</span>
                                </li>
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                How the scope is set
                            </h2>
                            <ol className="space-y-3 pl-2 list-decimal list-inside">
                                <li className="pl-2"><strong>Discovery call (30 minutes):</strong> your product count, price range, courier, payment methods, current packaging and the questions customers ask most.</li>
                                <li className="pl-2"><strong>Written scope:</strong> store pages, packaging SKUs, message templates, insert cards and any checkout integration, with exclusions listed.</li>
                                <li className="pl-2"><strong>Quote:</strong> a fixed figure for the agreed scope, valid for a stated period.</li>
                                <li className="pl-2"><strong>Build in stages:</strong> identity and product template first, then packaging, messages, store website and checkout clarity.</li>
                                <li className="pl-2"><strong>Test the parcel:</strong> we check a folded sample in the real mailer before any print run.</li>
                            </ol>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What is not included
                            </h2>
                            <ul className="space-y-2 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Printing and packaging production (quoted by your supplier)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Product photography shoot (we provide direction and shot list; photographer quoted separately)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Courier contracts and payment-gateway fees</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Domain, hosting and store-platform subscriptions (quoted at cost)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Paid advertising</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Ongoing monthly management (quoted after launch)</span>
                                </li>
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where this fits in our brand work
                            </h2>
                            <p>
                                Ecommerce branding is one of our industry-specific brand systems. For the wider foundation, see <Link to="/brand-building" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">AbuQitmirLabs brand-building services</Link>. The packaging method is set out in <Link to="/blog/packaging-branding-pakistan" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">packaging branding for small businesses in Pakistan</Link>. The COD order journey is covered in the <Link to="/blog/brand-experience-checklist-cod-delivery" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">COD and delivery brand experience checklist</Link>, and the retention side is in <Link to="/blog/repeat-purchase-strategy-pakistan-ecommerce" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">repeat purchase strategy for Pakistani online stores</Link>.
                            </p>
                            <p>
                                For the store build, <Link to="/web-development" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">web development</Link> covers product pages, checkout clarity and mobile speed. For packaging artwork and labels, see <Link to="/graphic-design" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">graphics design</Link>. For product copy and message templates, see <Link to="/content-writing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">content writing</Link>. For launch and customer acquisition, see <Link to="/digital-marketing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">digital marketing</Link>. For the ecommerce solution side, see <Link to="/solutions/e-commerce" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">e-commerce solutions</Link>.
                            </p>
                        </section>

                        <section className="space-y-6 pt-6">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight">
                                Frequently asked questions
                            </h2>
                            <div className="space-y-4">
                                {faqs.map((faq, idx) => (
                                    <div key={idx} className="rounded-2xl bg-neutral-900 border border-white/10 overflow-hidden">
                                        <button
                                            onClick={() => toggleFaq(idx)}
                                            className="w-full px-6 py-4 text-left font-serif text-lg text-white flex justify-between items-center hover:bg-white/[0.02] transition-colors"
                                        >
                                            <span>{faq.q}</span>
                                            <ChevronDown className={`w-5 h-5 text-[#ccff00] transition-transform duration-300 ${openFaq === idx ? 'rotate-180' : ''}`} />
                                        </button>
                                        <AnimatePresence>
                                            {openFaq === idx && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3 }}
                                                >
                                                    <div className="px-6 pb-6 text-neutral-400 text-sm sm:text-base leading-relaxed border-t border-white/5 pt-4">
                                                        {faq.a}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="space-y-6 pt-6 border-t border-white/10">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight">
                                Discuss your store brand
                            </h2>
                            <p>
                                Share your product list, a current parcel photo and your most common customer question. We will reply with the points needed for a written quote.
                            </p>
                            <div className="p-6 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 space-y-4">
                                <p className="font-serif italic text-white text-lg">
                                    "Which stage loses the most orders in your store today: the product page, the checkout, the confirmation message, the parcel at the door or the reorder?"
                                </p>
                                <div className="pt-2">
                                    <Link
                                        to="/contact"
                                        className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#ccff00] text-black font-semibold text-xs uppercase tracking-wider hover:bg-[#b8e600] transition-colors shadow-lg"
                                    >
                                        Contact AbuQitmirLabs <ArrowRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        </section>

                        <section className="space-y-4 pt-6 border-t border-white/10 text-xs text-neutral-500">
                            <h3 className="text-sm font-mono uppercase tracking-wider text-neutral-400">Sources</h3>
                            <ol className="list-decimal list-inside space-y-2">
                                <li>Dawn, report of the Gallup and Gilani Pakistan survey on online payment preferences: <a href="https://www.dawn.com/news/1962597" target="_blank" rel="noopener noreferrer" className="text-neutral-400 underline hover:text-[#ccff00]">dawn.com/news/1962597</a></li>
                                <li>U.S. Department of Commerce, Pakistan Country Commercial Guide, e-commerce payments section: <a href="https://www.trade.gov/country-commercial-guides/pakistan-ecommerce" target="_blank" rel="noopener noreferrer" className="text-neutral-400 underline hover:text-[#ccff00]">trade.gov/country-commercial-guides/pakistan-ecommerce</a></li>
                                <li>DHL Discover Pakistan, how sellers can reduce COD returns: <a href="https://www.dhl.com/discover/en-pk/e-commerce-advice/e-commerce-best-practice/subscription-marketing/how-pakistani-e-commerce-sellers-can-reduce-cod-returns" target="_blank" rel="noopener noreferrer" className="text-neutral-400 underline hover:text-[#ccff00]">dhl.com/discover/en-pk/e-commerce-advice</a></li>
                            </ol>
                        </section>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
