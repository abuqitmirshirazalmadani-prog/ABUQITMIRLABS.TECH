"use client";

import React from 'react';
import { Link } from 'react-router-dom';

const steps = [
    {
        num: "01",
        title: "Discovery and scope",
        desc: "We agree the goals, users, systems and a written scope.",
        label: "Step 1: Discovery and scope."
    },
    {
        num: "02",
        title: "Design",
        desc: "Clickable screens or wireframes, so you see the product before code is written.",
        label: "Step 2: Design."
    },
    {
        num: "03",
        title: "Build in sprints",
        desc: "Two-week sprints with a staging link you can test each week.",
        label: "Step 3: Build in sprints."
    },
    {
        num: "04",
        title: "Test",
        desc: "Speed, mobile layout, data handling and access rules are checked on real devices.",
        label: "Step 4: Test."
    },
    {
        num: "05",
        title: "Launch and handover",
        desc: "Deployment, the code repository, documentation and the handover items agreed in the contract.",
        label: "Step 5: Launch and handover."
    }
];

const ProcessSection = () => {
    return (
        <section id="development-process" className="bg-[#0a0a0c] py-24 px-6 border-y border-zinc-900">
            <div className="max-w-7xl mx-auto">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#ccff00] mb-3 font-mono">
                        How we deliver
                    </p>
                    <h2 className="text-3xl sm:text-5xl font-serif italic text-white mb-4">
                        How we deliver
                    </h2>
                    <p className="text-base sm:text-lg text-zinc-400 leading-relaxed font-light">
                        Five steps from written scope to launch and handover.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    {steps.map((step) => (
                        <div key={step.num} className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-3">
                                <span className="text-xs font-mono font-bold text-[#ccff00] block">{step.num} / 05.</span>
                                <h3 className="text-lg font-bold text-white tracking-tight">{step.title}</h3>
                                <p className="text-sm text-zinc-300 leading-relaxed font-light">{step.desc}</p>
                            </div>
                            <p className="text-[11px] font-mono text-zinc-400 pt-3 border-t border-white/10">{step.label}</p>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-10">
                    <Link
                        to="/about/our-process"
                        className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-white/20 hover:border-[#ccff00] text-xs font-mono font-bold uppercase tracking-wider text-white hover:text-[#ccff00] transition-colors"
                    >
                        Read our full process →
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default ProcessSection;
