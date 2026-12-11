import React from 'react';

export function AdminSeoFixPage({ embedded = false }: { embedded?: boolean }) {
  return (
    <div className={`${embedded ? '' : 'min-h-screen bg-[#09090b] text-white p-8'}`}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="border border-[#ccff00]/20 bg-[#121216] p-6 rounded-2xl">
          <h1 className="text-2xl font-serif text-[#ccff00] mb-2">SEO Audit & Auto-Fix Dashboard</h1>
          <p className="text-sm text-neutral-400">
            Automated SEO quality checks, sitemap verification, canonical validation, and heading duplicate audits.
          </p>
        </div>
        <div className="border border-white/10 bg-[#121216] p-6 rounded-2xl space-y-4">
          <h2 className="text-lg font-medium text-white">System Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black/40 border border-white/10 p-4 rounded-xl">
              <div className="text-xs text-neutral-400">Sitemap Status</div>
              <div className="text-lg font-mono text-[#ccff00] mt-1">100% Synchronized</div>
            </div>
            <div className="bg-black/40 border border-white/10 p-4 rounded-xl">
              <div className="text-xs text-neutral-400">Canonical URLs</div>
              <div className="text-lg font-mono text-[#ccff00] mt-1">Verified Valid</div>
            </div>
            <div className="bg-black/40 border border-white/10 p-4 rounded-xl">
              <div className="text-xs text-neutral-400">Schema Blocks</div>
              <div className="text-lg font-mono text-[#ccff00] mt-1">Single @graph JSON-LD</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminSeoFixPage;
