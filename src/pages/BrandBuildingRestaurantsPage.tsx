import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';
import { 
    CheckCircle2, 
    ChevronDown, 
    ArrowRight, 
    Utensils, 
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

export default function BrandBuildingRestaurantsPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: "What does a restaurant branding package include?",
            a: "A logo suite, colour and typography system, a bilingual menu design, packaging and insert design, delivery-platform listing assets, Google Business Profile setup, WhatsApp ordering message templates, a social starter kit, a review-response playbook and a restaurant website scoped to your pages."
        },
        {
            q: "Is the restaurant website included?",
            a: "Yes. Every restaurant package includes a website. The number of pages, menu functionality and ordering links are agreed in the scoping call, and the final quote reflects that scope."
        },
        {
            q: "Why is there no price on this page?",
            a: "Menu size, number of packaging formats, languages and website scope change the work substantially. We give a written quote after a short discovery call so the figure matches your restaurant."
        },
        {
            q: "Do you handle printing and food photography?",
            a: "We design print-ready files and direct the photography shot list. Printing production and the photography shoot are arranged and paid separately, with the supplier or photographer of your choice."
        },
        {
            q: "Do you design Urdu and English menus?",
            a: "Yes. Menus are set up for English, Urdu or both, with matching dish names, prices and portion descriptions in each language. A fluent reader reviews the Urdu before print."
        },
        {
            q: "Can you help with Foodpanda and Cheetah listings?",
            a: "Yes. We prepare the logo, banner, description, category tags and photo direction for delivery-platform listings, and we check offer copy against the platform's current terms before it goes live."
        },
        {
            q: "Does a restaurant need a food licence before branding?",
            a: "Food businesses in Sindh must hold a valid registration and licence under the Sindh Food Authority Act 2016. We never design a licence claim for a restaurant that does not hold one. Confirm current requirements with the relevant food authority."
        }
    ];

    const breadcrumbs = [
        { name: 'Home', to: '/' },
        { name: 'Brand Building', to: '/brand-building' },
        { name: 'Restaurants', to: '/brand-building/restaurants' }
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
                "@id": "https://www.abuqitmirlabs.tech/brand-building/restaurants#webpage",
                "url": "https://www.abuqitmirlabs.tech/brand-building/restaurants",
                "name": "Restaurant Branding Package Pakistan | AbuQitmirLabs",
                "description": "Restaurant branding in Pakistan: logo, menu, packaging, delivery listings, Google profile, WhatsApp ordering and a website, scoped to your restaurant.",
                "inLanguage": "en-PK",
                "isPartOf": { "@type": "WebSite", "url": "https://www.abuqitmirlabs.tech/", "name": "AbuQitmirLabs" },
                "breadcrumb": { "@id": "https://www.abuqitmirlabs.tech/brand-building/restaurants#breadcrumb" }
            },
            {
                "@type": "Service",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/restaurants#service",
                "name": "Restaurant Branding Package",
                "serviceType": "Restaurant branding and website design",
                "provider": { "@id": "https://www.abuqitmirlabs.tech/#organization" },
                "areaServed": ["Pakistan"],
                "description": "Brand identity, menu design, packaging, delivery-platform profiles, Google Business Profile setup, WhatsApp ordering templates, social starter kit, review playbook and a restaurant website. Quote-based pricing."
            },
            {
                "@type": "FAQPage",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/restaurants#faq",
                "mainEntity": faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/restaurants#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                    { "@type": "ListItem", "position": 2, "name": "Brand Building", "item": "https://www.abuqitmirlabs.tech/brand-building" },
                    { "@type": "ListItem", "position": 3, "name": "Restaurants", "item": "https://www.abuqitmirlabs.tech/brand-building/restaurants" }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-[#070707] text-neutral-100 font-sans selection:bg-[#ccff00] selection:text-black">
            <SEO
                title="Restaurant Branding Package Pakistan | AbuQitmirLabs"
                description="Restaurant branding in Pakistan: logo, menu, packaging, delivery listings, Google profile, WhatsApp ordering and a website, scoped to your restaurant."
                canonical="https://www.abuqitmirlabs.tech/brand-building/restaurants"
                keywords="restaurant branding package Pakistan, restaurant brand identity Pakistan, menu design Pakistan, restaurant packaging design, Foodpanda listing design, café branding Karachi"
                ogTitle="Restaurant Branding Package Pakistan | AbuQitmirLabs"
                ogDescription="Restaurant branding in Pakistan: logo, menu, packaging, delivery listings, Google profile, WhatsApp ordering and a website, scoped to your restaurant."
                ogImage="https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp"
                ogType="article"
                twitterCard="summary_large_image"
                twitterTitle="Restaurant Branding Package Pakistan | AbuQitmirLabs"
                twitterDescription="Restaurant branding in Pakistan: logo, menu, packaging, delivery listings, Google profile, WhatsApp ordering and a website, scoped to your restaurant."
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
                            Restaurant Branding Packages for Pakistani Restaurants and Cafés
                        </h1>

                        {/* Direct Answer Block */}
                        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 shadow-2xl mb-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-[#ccff00]/5 blur-3xl rounded-full pointer-events-none" />
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-[#ccff00]/10 text-[#ccff00] shrink-0 mt-1">
                                    <Utensils className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#ccff00] mb-2">Direct Answer</h3>
                                    <p className="text-neutral-200 text-base sm:text-lg leading-relaxed">
                                        An AbuQitmirLabs restaurant branding package gives a Pakistani restaurant one connected identity across its menu, packaging, delivery listings, Google Business Profile, WhatsApp ordering, social profiles and website. Every package includes a restaurant website, and pricing is quoted after a short discovery call based on your menu size, packaging formats and languages.
                                    </p>
                                    <p className="text-neutral-400 text-sm mt-4">
                                        Is page par diye gaye packages ke baare mein baaki tafseel, scope, aur custom zaroriyaat ke liye humse <Link to="/contact" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">rabta karein</Link>. Har project ka quote alag hota hai.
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
                                    <span>A restaurant brand is judged in five places: the menu, the packaging at the door, the delivery listing, the Google reviews and the social feed. Each one must look and sound like the same restaurant.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Every package includes a restaurant website, so your own page exists even when delivery apps change their rules.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Your menu is a single source file. One price change updates print, digital menu, WhatsApp and delivery listings.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Packaging is tested with your real dishes and sauces before any print run.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>We do not publish a fixed price on this page. You receive a written quote with the scope listed line by line.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Article Body */}
                    <div className="prose prose-invert max-w-none space-y-12 text-neutral-300 font-sans leading-relaxed">
                        
                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Why restaurant brands break after the first good meal
                            </h2>
                            <p>
                                Most restaurants invest in a logo and a signboard, then their brand drifts. The Instagram page changes, the delivery listing keeps an old photo, prices are edited by hand in three places, and reviews go unanswered. Customers do not complain about the brand. They simply stop ordering.
                            </p>
                            <p>
                                The fix is not more design. It is a system: one identity, one menu source, tested packaging, and one owner for each channel.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What a restaurant package includes
                            </h2>
                            <p>Every restaurant package includes the following:</p>
                            <ul className="space-y-3 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Brand identity:</strong> logo suite (primary, stacked, icon, single-colour for stamps), colour palette tested on food photography, and an English–Urdu typography pairing.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Menu design:</strong> print menu with correct bleed and fold for Pakistani printers, a digital menu sized for WhatsApp sharing, and a price-update template.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Packaging:</strong> box, bag and sleeve dielines, tamper-evident seal, cutlery and sachet branding, and an insert card with a reorder route and review request.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Delivery-platform assets:</strong> Foodpanda and Cheetah banner, logo, description and category tags, plus photo direction for thumbnails.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Google Business Profile:</strong> category, hours, services, menu and ordering links, and a photo upload plan.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>WhatsApp ordering kit:</strong> greeting, away, confirmation and dispatch message templates.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Social starter kit:</strong> profile setup, twelve post templates, highlight covers and link-in-bio structure.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Review playbook:</strong> response templates for positive, neutral and complaint reviews, and an escalation path for food-safety or delivery issues.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Restaurant website:</strong> a responsive site with home, menu, contact and ordering-link pages, built on the same identity.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Handover:</strong> guidelines document, editable source files and a handover call.</span>
                                </li>
                            </ul>
                            <p className="pt-2">
                                Packages differ by scope. A menu-and-identity engagement, a full system and a website-led package are scoped on the discovery call, and each quote lists its deliverables.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                How we scope your restaurant
                            </h2>
                            <ol className="space-y-3 pl-2 list-decimal list-inside">
                                <li className="pl-2"><strong>Discovery call (30 minutes):</strong> your concept, menu size, service type (dine-in, takeaway, delivery, cloud kitchen), languages and the platforms you already use.</li>
                                <li className="pl-2"><strong>Written scope:</strong> deliverables, page count for the website, packaging formats, number of revision rounds and what is excluded.</li>
                                <li className="pl-2"><strong>Quote:</strong> a fixed figure for the agreed scope, valid for a stated period.</li>
                                <li className="pl-2"><strong>Build in stages:</strong> identity first, then the menu, packaging, platforms, website and review system.</li>
                                <li className="pl-2"><strong>Test with real food:</strong> packaging and menu are checked with your actual dishes before print.</li>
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
                                    <span>Food photography shoot (we provide direction and shot list; photographer quoted separately)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Paid advertising spend</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Domain and hosting (quoted at cost)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Ongoing monthly social management (quoted after launch)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Third-party ordering or booking subscriptions</span>
                                </li>
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Legal and licensing note
                            </h2>
                            <p>
                                Food businesses in Sindh must hold a valid registration and licence under the Sindh Food Authority Act 2016.<sup className="text-[#ccff00]">[1][2]</sup> We do not design licence claims, certification marks or hygiene badges for a restaurant unless the restaurant holds them. Punjab has its own food-licensing regime.<sup className="text-[#ccff00]">[3]</sup> Confirm current requirements with the relevant authority before publishing any licence statement.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where this fits in our brand work
                            </h2>
                            <p>
                                Restaurant branding is one of our industry-specific brand systems. For the wider foundation, see <Link to="/brand-building" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">AbuQitmirLabs brand-building services</Link>. Packaging decisions for restaurants follow the same logic as retail packaging; see <Link to="/blog/packaging-branding-pakistan" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">packaging branding for small businesses in Pakistan</Link>. Our full restaurant guide, including the touchpoint map and review routine, is <Link to="/blog/restaurant-branding-pakistan" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">restaurant branding in Pakistan</Link>.
                            </p>
                            <p>
                                For the restaurant website, <Link to="/web-development" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">web development</Link> handles mobile speed, ordering links and structured data. For the graphic assets, see <Link to="/graphics-design" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">graphics design</Link>. For menu copy, dish descriptions and review replies, see <Link to="/content-writing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">content writing</Link>. For launch and profile promotion, see <Link to="/digital-marketing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">digital marketing</Link>.
                            </p>
                            <p>
                                If your restaurant depends on WhatsApp orders, the <Link to="/solutions/ai-automation" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">WhatsApp ordering flow</Link> can be scoped as an add-on, with human handover for complaints and special requests.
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
                                Discuss your restaurant brand
                            </h2>
                            <p>
                                Share your menu, your current packaging photos and your delivery-app listing. We will reply with the questions we need answered for a written quote.
                            </p>
                            <div className="p-6 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 space-y-4">
                                <p className="font-serif italic text-white text-lg">
                                    "Which touchpoint is costing your restaurant the most customers right now: the menu, the packaging, the delivery listing, the reviews or the WhatsApp ordering?"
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

                        <section className="pt-8 border-t border-white/10 text-xs font-mono text-neutral-500 space-y-2">
                            <h3 className="text-neutral-400 font-bold uppercase tracking-wider mb-2">Sources</h3>
                            <ol className="space-y-1 pl-4 list-decimal">
                                <li>Sindh Food Authority Act, 2016 (Sindh Act No. XIV of 2017), official text: <a href="https://www.sindhlaws.gov.pk/Setup/Publications_SindhCode/PUB-NEW-19-000074.pdf" target="_blank" rel="noopener noreferrer" className="text-[#ccff00] hover:underline">sindhlaws.gov.pk</a></li>
                                <li>Sindh High Court order quoting Section 19(1) of the Sindh Food Authority Act 2016: <a href="https://caselaw.shc.gov.pk/caselaw/view-file/MjI1Mzk3Y2Ztcy1kYzgz" target="_blank" rel="noopener noreferrer" className="text-[#ccff00] hover:underline">caselaw.shc.gov.pk</a></li>
                                <li>Punjab Food Authority licensing, as reported in Pakistani press (confirm current rules before relying on it): <a href="https://tribune.com.pk/story/951856/entertainment" target="_blank" rel="noopener noreferrer" className="text-[#ccff00] hover:underline">tribune.com.pk</a></li>
                            </ol>
                        </section>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
