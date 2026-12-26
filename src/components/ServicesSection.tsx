"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AnimatedShinyText } from './ui/animated-shiny-text';

interface Service {
    number: string;
    title: string;
    fullTitle: string;
    tagline: string;
    description: string;
    tags: string[];
    href: string;
}

const services: Service[] = [
    {
        number: "01",
        title: "Custom Software",
        fullTitle: "Custom software development",
        tagline: "Cloud applications and business systems.",
        description: "Cloud applications and business systems built around your rules, from MVP to core platform.",
        tags: ["Cloud Apps.", "MVP Build.", "Core Platform."],
        href: "/custom-software"
    },
    {
        number: "02",
        title: "Web Development",
        fullTitle: "Web development",
        tagline: "Fast Next.js and React websites.",
        description: "Fast Next.js and React websites and web applications, with a content system your team can edit.",
        tags: ["Next.js.", "React.", "CMS."],
        href: "/web-development"
    },
    {
        number: "03",
        title: "Mobile Apps",
        fullTitle: "Mobile app development",
        tagline: "iOS and Android from one codebase.",
        description: "iOS and Android apps from one codebase, with secure login and offline support where needed.",
        tags: ["iOS & Android.", "Secure Login.", "Offline."],
        href: "/mobile-app-development"
    },
    {
        number: "04",
        title: "AI Agents",
        fullTitle: "AI agent development",
        tagline: "Agents and private search (RAG) tools.",
        description: "Agents and private search (RAG) tools that answer questions from your own data, with human approval for high-impact actions.",
        tags: ["AI Agents.", "Private RAG.", "Human Approval."],
        href: "/ai-agent-development"
    },
    {
        number: "05",
        title: "Search Growth",
        fullTitle: "Technical SEO",
        tagline: "Technical fixes, structured data and local search.",
        description: "Technical fixes, structured data and local search, so your site is easier for Google and AI tools to read.",
        tags: ["Technical SEO.", "Structured Data.", "Local Search."],
        href: "/seo-mastery"
    }
];

const industries = [
    { label: "Healthcare and clinics", linkText: "healthcare solutions", href: "/solutions/healthcare" },
    { label: "E-commerce and retail", linkText: "e-commerce solutions", href: "/solutions/e-commerce" },
    { label: "Fintech and payments", linkText: "fintech solutions", href: "/solutions/fintech" },
    { label: "EdTech and training", linkText: "EdTech solutions", href: "/solutions/edtech" },
    { label: "Restaurants, real estate and B2B services", linkText: "brand building", href: "/brand-building" }
];

const solutions = [
    {
        problem: "Our system does not connect to our website or CRM.",
        answer: "We connect orders, leads and stock across systems, with clear data ownership.",
        linkText: "Custom software",
        href: "/custom-software"
    },
    {
        problem: "Our site is slow or fails during campaigns.",
        answer: "We build for traffic peaks, measure speed on mobile and load-test before launch.",
        linkText: "Web development",
        href: "/web-development"
    },
    {
        problem: "Our team spends hours on repeated tasks.",
        answer: "We build AI agents with clear permissions and human approval.",
        linkText: "AI agents",
        href: "/ai-agent-development"
    },
    {
        problem: "Our business is hard to find on Google.",
        answer: "We fix technical SEO and local search basics first.",
        linkText: "SEO",
        href: "/seo-mastery"
    }
];

const ServicesSection = () => {
    return (
        <section id="services" className="bg-[#0a0a0a] py-20 px-6 relative overflow-hidden">
            <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="max-w-7xl mx-auto mb-16 text-center"
            >
                <span className="inline-block mb-6 text-xs font-bold uppercase tracking-widest text-violet-400 px-4 py-2 bg-violet-500/10 border border-violet-500/20 rounded-full">
                    Services
                </span>
                <AnimatedShinyText 
                    text="Services" 
                    textClassName="text-2xl sm:text-4xl md:text-6xl"
                    className="mb-6"
                />
                <p className="mt-4 text-gray-300 text-lg max-w-2xl mx-auto font-light leading-relaxed">
                    One outcome per service across software, web, mobile, AI agents and technical search.
                </p>
            </motion.div>

            <div className="w-full max-w-7xl mx-auto border-white/10 border rounded-[32px] overflow-hidden bg-[#050508]">
                {services.map((service, idx) => (
                    <motion.div
                        key={service.number}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: idx * 0.05 }}
                        className="group w-full border-white/10 border-b last:border-b-0 px-6 lg:px-12 py-12 flex flex-col lg:flex-row lg:items-center gap-8 hover:bg-[#ccff00]/[0.03] transition-all duration-500"
                    >
                        <span className="text-lg text-[#ccff00] font-mono font-bold w-12 shrink-0 group-hover:translate-x-1 transition-transform duration-300">
                            {service.number}.
                        </span>
                        <div className="lg:w-[380px] shrink-0">
                            <h3 className="text-2xl sm:text-4xl font-bold text-white tracking-tight">
                                <Link to={service.href} className="hover:text-[#ccff00] group-hover:text-[#ccff00] transition-colors">
                                    {service.title}
                                </Link>
                            </h3>
                            <p className="text-sm text-zinc-400 font-mono mt-2">
                                {service.tagline}
                            </p>
                        </div>
                        <div className="flex-1 max-w-xl">
                            <p className="text-sm font-bold text-white mb-1 uppercase tracking-wider">
                                <Link to={service.href} className="hover:text-[#ccff00] transition-colors">
                                    {service.fullTitle}
                                </Link>
                            </p>
                            <p className="text-sm text-zinc-300 leading-relaxed">
                                {service.description}
                            </p>
                        </div>
                        <div className="flex flex-wrap lg:flex-col gap-2 shrink-0">
                            {service.tags.map((tag, i) => (
                                <span key={i} className="px-3 py-1 rounded-full text-[10px] font-bold text-white/80 bg-white/5 border border-white/10 group-hover:border-[#ccff00]/30 transition-colors">
                                    {tag}
                                </span>
                            ))}
                        </div>
                        <div className="lg:ml-auto">
                            <Link to={service.href} aria-label={`Explore ${service.fullTitle}`} className="inline-flex items-center justify-center px-5 py-3 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-black bg-[#ccff00] hover:bg-white group-hover:scale-105 transition-all">
                                Explore →
                            </Link>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Industries & Solutions */}
            <div className="w-full max-w-7xl mx-auto mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div id="industries" className="lg:col-span-5 border border-white/10 rounded-[32px] bg-[#050508] p-8 space-y-5">
                    <h3 className="text-2xl sm:text-3xl font-serif italic text-white">Industries</h3>
                    <ul className="space-y-3 text-sm text-zinc-300">
                        {industries.map((item) => (
                            <li key={item.href} className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3 last:border-b-0 last:pb-0">
                                <span>{item.label}</span>
                                <Link to={item.href} className="text-xs font-mono font-bold text-[#ccff00] hover:underline">
                                    {item.linkText} →
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div id="solutions" className="lg:col-span-7 border border-white/10 rounded-[32px] bg-[#050508] p-8 space-y-5">
                    <h3 className="text-2xl sm:text-3xl font-serif italic text-white">Solutions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {solutions.map((item) => (
                            <div key={item.problem} className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5 flex flex-col justify-between space-y-3">
                                <div className="space-y-2">
                                    <p className="text-sm font-bold text-white">&ldquo;{item.problem}&rdquo;</p>
                                    <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed font-light">{item.answer}</p>
                                </div>
                                <Link to={item.href} className="text-xs font-mono font-bold text-[#ccff00] hover:underline">
                                    {item.linkText} →
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ServicesSection;

