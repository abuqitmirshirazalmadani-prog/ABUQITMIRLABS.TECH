"use client";

import React, { useState } from 'react';

export const faqItems = [
    {
        question: "What does AbuQitmirLabs do?",
        answer: "We build custom software, web applications, mobile apps and AI agents, and we improve how these systems are found through search. Each project starts with a written scope."
    },
    {
        question: "Which businesses do you work with?",
        answer: "Founders, operations teams and B2B companies, mainly in the US, UK, Gulf and Pakistan. Our sector work includes healthcare, e-commerce, fintech and EdTech."
    },
    {
        question: "How long does a project take?",
        answer: "It depends on scope. Each project plan gives a milestone timeline agreed in writing. A first version (MVP) is usually scoped as a series of two-week sprints."
    },
    {
        question: "Do I own the code?",
        answer: "Ownership and handover terms are agreed in writing for each project. Typical handover items are the code repository, deployment scripts and documentation."
    },
    {
        question: "Who will I talk to?",
        answer: "Your project has a named lead engineer for the duration of the project. You can speak with that lead on calls and in the project tools."
    },
    {
        question: "Can I try the tools before I contact you?",
        answer: "Yes. The tools above are free to use, and none needs a login."
    }
];

const FAQSection = () => {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section id="faq" className="bg-[#0a0a0a] py-24 px-6">
            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-14 px-4">
                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif italic text-white mb-4">
                        Frequently Asked Questions About Custom Software &amp; AI Development
                    </h2>
                    <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-neutral-400 leading-relaxed font-light">
                        Clear answers to common questions regarding timelines, technologies, pricing, and project governance.
                    </p>
                </div>

                <div className="space-y-4">
                    {faqItems.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        const id = `item-${idx}`;
                        return (
                            <div
                                key={idx}
                                className={`rounded-2xl border transition-all duration-300 ${
                                    isOpen
                                        ? 'border-[#ccff00]/40 bg-zinc-900/60'
                                        : 'border-white/10 bg-neutral-900/40 hover:bg-white/5'
                                }`}
                            >
                                <button
                                    id={`faq-btn-${id}`}
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    aria-expanded={isOpen}
                                    aria-controls={`faq-content-${id}`}
                                    className="w-full text-left px-6 py-5 flex items-start justify-between gap-4"
                                >
                                    <h3 className={`text-base sm:text-lg font-bold tracking-tight m-0 ${isOpen ? 'text-white' : 'text-neutral-200'}`}>
                                        {item.question}
                                    </h3>
                                    <span className="inline-flex items-center justify-center rounded-full bg-white/10 text-[#ccff00] h-7 w-7 shrink-0 font-mono text-sm font-bold">
                                        {isOpen ? '−' : '+'}
                                    </span>
                                </button>
                                <div
                                    id={`faq-content-${id}`}
                                    role="region"
                                    aria-labelledby={`faq-btn-${id}`}
                                    className="px-6 pb-6 pt-0"
                                >
                                    <p className="text-sm sm:text-base text-neutral-300 leading-relaxed font-light">
                                        {item.answer}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
