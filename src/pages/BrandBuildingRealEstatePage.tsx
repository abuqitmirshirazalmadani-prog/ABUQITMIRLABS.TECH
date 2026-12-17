import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';
import { 
    CheckCircle2, 
    ChevronDown, 
    ArrowRight, 
    Building2, 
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

export default function BrandBuildingRealEstatePage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: "What does a real estate branding package include?",
            a: "An agency identity system, bilingual English and Urdu listing templates, an agent profile kit, brochure and signage design, a property microsite with an enquiry form, and a property website built on the same identity."
        },
        {
            q: "Is the property website included?",
            a: "Yes. Every real estate package includes a website. Page count, listing structure and enquiry routes are agreed on the discovery call before the quote is issued."
        },
        {
            q: "Why is there no price on this page?",
            a: "The number of agents, listing formats, languages and website scope change the work. A written quote after a discovery call matches the scope to your agency."
        },
        {
            q: "Do you design bilingual English and Urdu listings?",
            a: "Yes. Listing templates carry matching property facts in both languages, and a fluent reader checks the Urdu before use."
        },
        {
            q: "Can you guarantee property prices or returns in listings?",
            a: "No. We design listing layouts and copy structure. Prices, areas, availability and any return or yield figure must come from the owner, developer or verified records, and the agency is responsible for their accuracy."
        },
        {
            q: "How do enquiries from the property website reach the team?",
            a: "Enquiry forms can send messages to a shared inbox, a WhatsApp route or a CRM, depending on your setup. Routing rules and any CRM integration are scoped separately."
        },
        {
            q: "Do you design property advertising for the UAE?",
            a: "We can design UAE-facing listing templates. For Dubai listings, advertising content must carry the mandatory Trakheesi permit number and Madmoun QR code; off-plan ads must include the escrow account number, developer name, and approved project details required by Dubai Land Department rules."
        }
    ];

    const breadcrumbs = [
        { name: 'Home', to: '/' },
        { name: 'Brand Building', to: '/brand-building' },
        { name: 'Real Estate', to: '/brand-building/real-estate' }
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
                "@id": "https://www.abuqitmirlabs.tech/brand-building/real-estate#webpage",
                "url": "https://www.abuqitmirlabs.tech/brand-building/real-estate",
                "name": "Real Estate Branding Package Pakistan",
                "description": "Real estate branding in Pakistan: agency identity, bilingual listing templates, agent profiles, brochures, signage and a property website with enquiry capture. Quote-based.",
                "inLanguage": "en-PK",
                "isPartOf": { "@type": "WebSite", "url": "https://www.abuqitmirlabs.tech/", "name": "AbuQitmirLabs" },
                "breadcrumb": { "@id": "https://www.abuqitmirlabs.tech/brand-building/real-estate#breadcrumb" }
            },
            {
                "@type": "Service",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/real-estate#service",
                "name": "Real Estate Branding Package",
                "serviceType": "Real estate branding and property website design",
                "provider": { "@id": "https://www.abuqitmirlabs.tech/#organization" },
                "areaServed": ["Pakistan", "United Arab Emirates"],
                "description": "Agency brand identity, bilingual listing templates, agent profile kit, brochure and signage design, property microsite with enquiry capture and a property website. Quote-based pricing."
            },
            {
                "@type": "FAQPage",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/real-estate#faq",
                "mainEntity": faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/real-estate#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                    { "@type": "ListItem", "position": 2, "name": "Brand Building", "item": "https://www.abuqitmirlabs.tech/brand-building" },
                    { "@type": "ListItem", "position": 3, "name": "Real Estate", "item": "https://www.abuqitmirlabs.tech/brand-building/real-estate" }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-[#070707] text-neutral-100 font-sans selection:bg-[#ccff00] selection:text-black">
            <SEO
                title="Real Estate Branding Package Pakistan"
                description="Real estate branding in Pakistan: agency identity, bilingual listing templates, agent profiles, brochures, signage and a property website with enquiry capture. Quote-based."
                canonical="https://www.abuqitmirlabs.tech/brand-building/real-estate"
                keywords="real estate branding package Pakistan, property agency branding, real estate agent profile design, property brochure design, real estate website Pakistan, property listing templates"
                ogTitle="Real Estate Branding Package Pakistan"
                ogDescription="Real estate branding in Pakistan: agency identity, bilingual listing templates, agent profiles, brochures, signage and a property website with enquiry capture. Quote-based."
                ogImage="https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp"
                ogType="article"
                twitterCard="summary_large_image"
                twitterTitle="Real Estate Branding Package Pakistan"
                twitterDescription="Real estate branding in Pakistan: agency identity, bilingual listing templates, agent profiles, brochures, signage and a property website with enquiry capture. Quote-based."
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
                            Real Estate Branding for Property Agencies and Developers
                        </h1>

                        {/* Direct Answer Block */}
                        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 shadow-2xl mb-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-[#ccff00]/5 blur-3xl rounded-full pointer-events-none" />
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-[#ccff00]/10 text-[#ccff00] shrink-0 mt-1">
                                    <Building2 className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#ccff00] mb-2">Direct Answer</h3>
                                    <p className="text-neutral-200 text-base sm:text-lg leading-relaxed mb-4">
                                        An AbuQitmirLabs real estate branding package gives a property agency or developer one identity across its listings, agent profiles, brochures, signage and website, with bilingual English and Urdu templates and an enquiry route for every property. Every package includes a property website. Pricing is quoted after a discovery call, based on the number of agents, listing formats, languages and website scope.
                                    </p>
                                    <p className="text-neutral-400 text-sm">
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
                                    <span>Buyers compare agencies through listings, agent profiles and the first page they land on. All three must look like one business.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Listing templates carry the same facts in English and Urdu, so a buyer reads the same property details in either language.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Every property page needs one clear enquiry route, so no lead depends on a single agent's phone.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>We design the layout and structure. Prices, areas, availability and any return figure come from the owner or developer, not from us.</span>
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
                                Why property agencies look interchangeable
                            </h2>
                            <p>
                                Most agencies share the same listing format, the same stock photos and the same promises. Buyers then choose on trust and response speed, but the brand gives them little to remember. An agent's personal profile may look better than the agency's own website, and each broker's brochure uses a different style.
                            </p>
                            <p>
                                When an enquiry arrives, the buyer must find the right property, the right agent and the right next step without asking three times. A brand system fixes these gaps before the first call.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What a real estate package includes
                            </h2>
                            <ul className="space-y-3 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Agency identity:</strong> logo suite, colour palette, typography and a one-page guideline that agents can follow.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Bilingual listing templates:</strong> English and Urdu layouts with matching property facts, consistent photo framing and a clear price and location block.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Agent profile kit:</strong> a standard profile card, portrait framing guide, and bio structure that every agent completes the same way.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Brochures and signage:</strong> project brochures, site-board and office signage designed for legibility at distance.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Property microsite:</strong> a focused site for one project, with a unit summary, floor-plan placeholder and enquiry form.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Property website:</strong> responsive pages for home, listings, agents, services and contact, with a clear enquiry route on every property page.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Google Business Profile setup:</strong> category, service areas, hours and a photo plan.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Handover:</strong> guideline document, editable source files and a handover call.</span>
                                </li>
                            </ul>

                            {/* Placeholder Listing Card */}
                            <div className="my-6 p-6 rounded-2xl bg-neutral-900 border border-white/10 space-y-3">
                                <div className="text-xs font-mono text-[#ccff00] uppercase tracking-wider">Sample Listing Template Layout</div>
                                <div className="text-white font-serif text-lg">Luxury Residential Plot / Apartment</div>
                                <p className="text-neutral-400 text-sm">
                                    [Price and area supplied by the owner or developer]
                                </p>
                            </div>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                How the scope is set
                            </h2>
                            <ol className="space-y-3 pl-2 list-decimal list-inside">
                                <li className="pl-2"><strong>Discovery call (30 minutes):</strong> your agency size, the markets you cover, your listing formats, the languages buyers use and how enquiries reach your team today.</li>
                                <li className="pl-2"><strong>Written scope:</strong> the templates, profile kit, brochures, website pages and any microsite, with exclusions listed.</li>
                                <li className="pl-2"><strong>Quote:</strong> a fixed figure for the agreed scope, valid for a stated period.</li>
                                <li className="pl-2"><strong>Build in stages:</strong> identity first, then templates, profiles, website and enquiry routing.</li>
                                <li className="pl-2"><strong>Test with real listings:</strong> we run two live listings through the templates and check the Urdu and English before launch.</li>
                            </ol>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where property claims stop
                            </h2>
                            <p>
                                We do not write prices, returns, yields, completion dates or availability. Those facts come from the developer, owner or verified records, and the agency is responsible for their accuracy. Advertising content must also follow the rules of the relevant authority and the developer's approval process.
                            </p>
                            <p>
                                <strong>Regulatory compliance requirements:</strong> For Dubai listings, advertising content must carry the mandatory Trakheesi permit number and Madmoun QR code; off-plan ads must include the escrow account number, developer name, and approved project details under Dubai Land Department rules. In Pakistan, the SECP framework under the Companies Act 2017 requires a prior NOC before advertising a project, though that framework has remained in abeyance. Separately, the CCP actively penalises deceptive marketing — including false claims about a project’s location or approval status — with penalties up to PKR 75 million or 10% of annual turnover, alongside federal or provincial development authority approval (such as CDA, RDA or LDA). Confirm all advertising copy with your legal adviser before publication.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What is not included
                            </h2>
                            <ul className="space-y-2 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Property photography and drone shoots (quoted separately)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Printing and signage production (quoted by suppliers)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Paid advertising and portal subscriptions</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Domain and hosting (quoted at cost)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Legal review of advertising content (provided by your adviser)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>CRM or routing integration (scoped separately)</span>
                                </li>
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where this fits in our brand work
                            </h2>
                            <p>
                                Real estate branding is one of our industry-specific brand systems. For the wider foundation, see <Link to="/brand-building" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">AbuQitmirLabs brand-building services</Link>. For the market context in the Gulf, see the <Link to="/uae-market" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">UAE market page</Link>. For the enquiry and pipeline side, the <Link to="/blog/uae-real-estate-crm-automation" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">UAE real estate CRM automation guide</Link> explains how enquiries move from the website to a broker.
                            </p>
                            <p>
                                For the property website and enquiry forms, <Link to="/web-development" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">web development</Link> covers listing structure, mobile speed and structured data. Brochures, signage and profile graphics are handled by <Link to="/graphic-design" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">graphics design</Link>. Listing copy and bilingual descriptions are handled by <Link to="/content-writing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">content writing</Link>. For launch and local visibility, see <Link to="/digital-marketing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">digital marketing</Link>.
                            </p>
                            <p>
                                For the naming step, see <Link to="/blog/how-to-choose-brand-name-pakistan" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">how to choose a brand name in Pakistan</Link>.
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
                                Discuss your agency brand
                            </h2>
                            <p>
                                Share your listing format, two recent listings and the questions buyers ask most. We will reply with the points needed for a written quote.
                            </p>
                            <div className="p-6 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 space-y-4">
                                <p className="font-serif italic text-white text-lg">
                                    "When a buyer lands on your website, which is harder for them today: finding the right property, knowing which agent to call, or understanding the next step?"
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

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
