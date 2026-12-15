import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SEO from '../components/SEO';
import { 
    CheckCircle2, 
    ChevronDown, 
    ArrowRight, 
    Stethoscope, 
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

export default function BrandBuildingClinicsPage() {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            q: "What does a clinic branding package include?",
            a: "A clinic identity system, reception and wayfinding signage, patient forms and consent-notice layouts, appointment reminder templates, a clinic website with booking and contact routes, a Google Business Profile setup and a short brand guideline."
        },
        {
            q: "Is the clinic website included?",
            a: "Yes. Every clinic package includes a website. Page count, service pages and booking routes are agreed on the discovery call before the quote is issued."
        },
        {
            q: "Why is there no price on this page?",
            a: "The number of specialties, branches, forms and website pages changes the scope. A written quote after a discovery call reflects your actual clinic."
        },
        {
            q: "Do you write medical claims or treatment copy?",
            a: "No. Clinical claims, treatment outcomes and medical credentials must come from the clinic and its licensed practitioners. We design layout, language clarity and structure, and we flag any claim that needs clinical review before publication."
        },
        {
            q: "How do you handle patient forms and privacy?",
            a: "We design forms that ask only for information the visit needs and show a clear consent notice. The final wording must be reviewed by the clinic and its legal adviser against the privacy rules that apply to health information."
        },
        {
            q: "Can the website show appointment booking?",
            a: "The website can show a booking route, such as a form, WhatsApp link or a connected scheduling tool. Live booking integration is scoped separately, because it depends on your calendar and staff rules."
        },
        {
            q: "Do you design signage and print materials?",
            a: "Yes. We prepare print-ready files for signage, brochures, forms and appointment cards. Printing production is quoted by your supplier."
        }
    ];

    const breadcrumbs = [
        { name: 'Home', to: '/' },
        { name: 'Brand Building', to: '/brand-building' },
        { name: 'Clinics', to: '/brand-building/clinics' }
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
                "@id": "https://www.abuqitmirlabs.tech/brand-building/clinics#webpage",
                "url": "https://www.abuqitmirlabs.tech/brand-building/clinics",
                "name": "Clinic Branding Package Pakistan | AbuQitmirLabs",
                "description": "Clinic branding in Pakistan: identity, signage, patient forms, appointment templates and a clinic website that makes booking clear. Quote-based.",
                "inLanguage": "en-PK",
                "isPartOf": { "@type": "WebSite", "url": "https://www.abuqitmirlabs.tech/", "name": "AbuQitmirLabs" },
                "breadcrumb": { "@id": "https://www.abuqitmirlabs.tech/brand-building/clinics#breadcrumb" }
            },
            {
                "@type": "Service",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/clinics#service",
                "name": "Clinic Branding Package",
                "serviceType": "Clinic branding and website design",
                "provider": { "@id": "https://www.abuqitmirlabs.tech/#organization" },
                "areaServed": ["Pakistan"],
                "description": "Clinic brand identity, patient-facing signage, patient form and consent-notice design, appointment reminder templates and a clinic website with clear booking routes. Quote-based pricing."
            },
            {
                "@type": "FAQPage",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/clinics#faq",
                "mainEntity": faqs.map(f => ({
                    "@type": "Question",
                    "name": f.q,
                    "acceptedAnswer": { "@type": "Answer", "text": f.a }
                }))
            },
            {
                "@type": "BreadcrumbList",
                "@id": "https://www.abuqitmirlabs.tech/brand-building/clinics#breadcrumb",
                "itemListElement": [
                    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.abuqitmirlabs.tech/" },
                    { "@type": "ListItem", "position": 2, "name": "Brand Building", "item": "https://www.abuqitmirlabs.tech/brand-building" },
                    { "@type": "ListItem", "position": 3, "name": "Clinics", "item": "https://www.abuqitmirlabs.tech/brand-building/clinics" }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-[#070707] text-neutral-100 font-sans selection:bg-[#ccff00] selection:text-black">
            <SEO
                title="Clinic Branding Package Pakistan | AbuQitmirLabs"
                description="Clinic branding in Pakistan: identity, signage, patient forms, appointment templates and a clinic website that makes booking clear. Quote-based."
                canonical="https://www.abuqitmirlabs.tech/brand-building/clinics"
                keywords="clinic branding package Pakistan, clinic brand identity Pakistan, medical clinic website design, clinic signage design, patient form design, clinic appointment website"
                ogTitle="Clinic Branding Package Pakistan | AbuQitmirLabs"
                ogDescription="Clinic branding in Pakistan: identity, signage, patient forms, appointment templates and a clinic website that makes booking clear. Quote-based."
                ogImage="https://www.abuqitmirlabs.tech/images/hero-abuqitmirlabs.webp"
                ogType="article"
                twitterCard="summary_large_image"
                twitterTitle="Clinic Branding Package Pakistan | AbuQitmirLabs"
                twitterDescription="Clinic branding in Pakistan: identity, signage, patient forms, appointment templates and a clinic website that makes booking clear. Quote-based."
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
                            Clinic Branding Packages That Build Patient Trust
                        </h1>

                        {/* Direct Answer Block */}
                        <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 shadow-2xl mb-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-48 h-48 bg-[#ccff00]/5 blur-3xl rounded-full pointer-events-none" />
                            <div className="flex items-start gap-4">
                                <div className="p-3 rounded-xl bg-[#ccff00]/10 text-[#ccff00] shrink-0 mt-1">
                                    <Stethoscope className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-[#ccff00] mb-2">Direct Answer</h3>
                                    <p className="text-neutral-200 text-base sm:text-lg leading-relaxed mb-4">
                                        An AbuQitmirLabs clinic branding package gives a Pakistani clinic one consistent identity across its reception, signage, patient forms, appointment messages and website, so patients can understand the clinic, find the right route to book and trust what they read. Every package includes a clinic website. Pricing is quoted after a discovery call, based on the clinic's specialties, branches and website scope.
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
                                    <span>Patients judge a clinic in the first minute: the sign, the reception, the forms and the first website page they see.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Clear booking routes reduce missed calls and repeated questions, so the website must show how to book in one step.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>Patient forms should ask only for what the visit needs, and show a clear consent notice.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-[#ccff00] shrink-0 mt-0.5" />
                                    <span>We design the clarity and structure. Clinical claims and privacy wording are confirmed by your practitioners and advisers.</span>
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
                                Why clinic brands lose patients before the first visit
                            </h2>
                            <p>
                                Patients rarely choose a clinic from the logo alone. They look for signs that a clinic is organised, that its services match their need and that they will know what to do next. A confusing website, a sign that does not say what the clinic treats and a form that asks for too much all create doubt before the first call.
                            </p>
                            <p>
                                Many clinics also use a mix of printed forms, WhatsApp numbers and a Google listing with different hours. Each inconsistency adds friction.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What a clinic package includes
                            </h2>
                            <ul className="space-y-3 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Clinic identity:</strong> logo suite, colour palette and typography that work on signage, forms and mobile screens, plus a one-page guideline.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Reception and wayfinding signage:</strong> entrance sign, department signs and room labels, with legible sizing for the viewing distance.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Patient forms and consent layouts:</strong> registration form, intake layout and consent-notice design, with fields grouped by purpose.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Appointment communication templates:</strong> confirmation, reminder and reschedule messages that contain only the appointment details.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Clinic website:</strong> responsive pages for home, services, doctors or team, contact and booking routes, built on the same identity.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Google Business Profile setup:</strong> category, hours, services, booking link and a photo plan.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-[#ccff00] shrink-0 mt-2.5" />
                                    <span><strong>Print-ready files:</strong> brochures, appointment cards, forms and signage, with a supplier checklist.</span>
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
                                <li className="pl-2"><strong>Discovery call (30 minutes):</strong> your specialties, number of practitioners, branches, current forms, current booking routes and the questions patients ask most.</li>
                                <li className="pl-2"><strong>Written scope:</strong> the website pages, forms, signage pieces, templates and any booking integration, with exclusions listed.</li>
                                <li className="pl-2"><strong>Quote:</strong> a fixed figure for the agreed scope, valid for a stated period.</li>
                                <li className="pl-2"><strong>Clinical and legal review:</strong> the clinic's practitioners check every clinical statement, and its adviser checks consent and privacy wording.</li>
                                <li className="pl-2"><strong>Build and test:</strong> we test the website on mobile and check the forms with staff before launch.</li>
                            </ol>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where clinical content stops
                            </h2>
                            <p>
                                We design how information is presented. We do not write diagnoses, treatment outcomes, success rates or credentials that the clinic cannot verify. Practitioners' qualifications must be supplied and checked by the clinic. Any statement that could be read as a medical claim is flagged for review before publication.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Patient forms and health information
                            </h2>
                            <p>
                                Health information is sensitive. Our form design follows three principles: collect only what the visit needs, group fields by purpose, and show a consent notice in plain language before submission. The clinic and its adviser set the final wording and retention rules. For clinic-side software and records, see <Link to="/solutions/healthcare" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">healthcare solutions</Link>.
                            </p>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                What is not included
                            </h2>
                            <ul className="space-y-2 pl-2">
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Printing and signage production (quoted by suppliers)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Photography of the clinic or practitioners (quoted separately)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Paid advertising</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Domain and hosting (quoted at cost)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Clinical, legal or regulatory review (provided by your advisers)</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="w-2 h-2 rounded-full bg-red-400 shrink-0 mt-2.5" />
                                    <span>Live appointment-system integration (scoped separately)</span>
                                </li>
                            </ul>
                        </section>

                        <section className="space-y-4">
                            <h2 className="text-2xl sm:text-3xl font-serif font-medium text-white tracking-tight pt-4">
                                Where this fits in our brand work
                            </h2>
                            <p>
                                Clinic branding is one of our industry-specific brand systems. For the wider foundation, see <Link to="/brand-building" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">AbuQitmirLabs brand-building services</Link>. For the booking and reminder workflow behind the website, see the <Link to="/blog/clinic-appointment-automation-uae" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">clinic appointment automation guide for the UAE</Link> and the <Link to="/blog/clinic-management-software-qatar" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">clinic management software guide for Qatar</Link> for the records side.
                            </p>
                            <p>
                                For the clinic website, <Link to="/web-development" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">web development</Link> covers booking routes, mobile speed and structured data. Signage and forms are handled by <Link to="/graphic-design" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">graphics design</Link>. Patient-facing copy is handled by <Link to="/content-writing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">content writing</Link>. For Google profile and local visibility, see <Link to="/digital-marketing" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">digital marketing</Link>.
                            </p>
                            <p>
                                For the naming step, if the clinic name is still open, see <Link to="/blog/how-to-choose-brand-name-pakistan" className="text-[#ccff00] underline underline-offset-4 hover:text-lime-300">how to choose a brand name in Pakistan</Link>.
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
                                Discuss your clinic brand
                            </h2>
                            <p>
                                Share your specialties, your current forms and the questions patients ask most. We will reply with the points needed for a written quote.
                            </p>
                            <div className="p-6 rounded-2xl bg-neutral-900 border border-[#ccff00]/30 space-y-4">
                                <p className="font-serif italic text-white text-lg">
                                    "Which step is harder for your patients today: finding the right service, booking an appointment, or understanding what to bring to the first visit?"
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
