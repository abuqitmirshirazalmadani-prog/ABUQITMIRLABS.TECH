# **Case Studies Page: /case-studies**

Scope: the index page and two case study pages. Facts come from the live sites (tajweedpage.com and ghastlypages.com, retrieved 27 December 2026\) unless marked \[CONFIRM\]. Every \[CONFIRM\] item must be verified or removed before publishing.

---

## **Index page: /case-studies**

### **H1**

Case Studies: Websites and Platforms We Have Built

### **Intro (direct answer)**

AbuQitmirLabs builds custom websites, learning platforms and AI features. The two case studies below are live products. Each one lists the problem, what we built, the technology and what can be measured today. Where a result is not yet verified, we say so.

### **Case study cards**

| Case study | Type | What it is | Link |
| ----- | ----- | ----- | ----- |
| TajweedPage | Online Quran learning academy | Live class booking, course pages, progress reporting and an AI Tajweed teacher | /case-studies/tajweedpage |
| GhastlyPages | Horror fiction publication | Story library, category pages, submissions and an audio section | /case-studies/ghastlypages |

### **Closing CTA**

**Heading:** Have a platform that needs to grow?  
**Button:** Discuss your project → /contact

---

## **Case study 1: TajweedPage**

**Status:** Draft. Confirm client permission and each \[CONFIRM\] before publishing.

### **1\. Client business type**

An online academy that teaches Quran recitation (Tajweed), Noorani Qaida, Hifz and Islamic studies through live one-on-one classes. Students are in the USA, UK, Canada, Australia, UAE, Saudi Arabia and other countries. \[CONFIRM: client name and permission to publish the name.\]

### **2\. Actual problem**

Families abroad need to book, reschedule and track lessons across time zones. Courses, pricing, teacher profiles and trial booking need clear pages that load quickly on phones. \[CONFIRM: the client's own description of the problem.\]

### **3\. Existing system limitation**

\[CONFIRM: describe the previous setup, for example manual scheduling, a basic site or a template. Do not describe it without the client's account.\]

### **4\. What AbuQitmirLabs implemented**

Per the live site, the platform includes:

* Course pages for Tajweed, Quran reading, Noorani Qaida, Hifz, Islamic studies for kids and beginner classes, each with its own page.  
* Pages for international timings (USA, UK, Europe) and a free trial booking route.  
* Teacher profiles, a pricing page with three monthly plans, and a blog (the Journal).  
* An "AI Center" page at /ai, described on the site as a RAG-powered AI Tajweed teacher.  
* A WhatsApp contact route and a contact form.

### **5\. Technologies used**

* **Framework and language:** Next.js 14.2.3 (App Router, server and client components, API route handlers, built-in SEO metadata, sitemap and robots), React 18, TypeScript 5\.  
* **Styling and UI:** Tailwind CSS 3.4.1 with PostCSS and Autoprefixer, Radix UI slot primitive, class-variance-authority, clsx, tailwind-merge, Lucide React icons.  
* **Fonts:** Google Fonts via next/font (Inter, Cormorant Garamond, Cinzel Decorative, Marcellus, Lora).  
* **Content rendering:** react-markdown with remark-gfm for blog posts and AI responses.  
* **Animation and 3D:** Motion 12, GSAP with ScrollTrigger and @gsap/react, Three.js for the hero visual.  
* **Backend and data:** Next.js API routes (POST /api/chat for the AI Tajweed assistant, POST /api/send-email for trial bookings). Firebase Firestore for blogs, bookings and student progress sync, Firebase Authentication for admin sign-in. Nodemailer for SMTP email. Browser localStorage for bookmarks and profile state.  
* **AI:** Google GenAI SDK (@google/genai) with gemini-3.5-flash, grounded by an in-app knowledge base (src/lib/rag-data.ts), which is a local retrieval layer rather than a vector database.  
* **Media and SEO:** Sharp for image optimisation, Schema.org JSON-LD (EducationalOrganization, WebSite, Article, FAQPage, BreadcrumbList), public/llms.txt.  
* **Analytics:** Google Tag Manager and Google Analytics 4\.  
* **Tooling:** ESLint 8, pnpm 9.12.0 (package-lock.json and bun.lock also present in the repository), Node.js runtime.

### **6\. Before-and-after evidence**

\[CONFIRM: screenshots or a written description of the previous site, with dates. Without this, this section stays empty.\]

### **7\. Measured result**

**Search Console (verified from the export, 28 December 2026):** Google Search performance for tajweedpage.com, 27 September to 26 December 2026 (91 days, web search).

| Measure | First 30 days (27 Sep to 26 Oct) | Last 30 days (27 Nov to 26 Dec) |
| ----- | ----- | ----- |
| Clicks | 1 | 14 |
| Impressions | 347 | 989 |
| Impressions per day | 11.6 | 33.0 (about 2.8 times higher) |
| CTR | 0.29% | 1.42% |
| Average position | 47.0 | 46.8 |

Over the full 91 days: 16 clicks and 1,639 impressions (CTR 0.98%).

What changed: the number of queries and pages showing in search grew, and clicks followed. The average position barely moved, so the gain is mainly coverage, not higher rankings.

Pages with the strongest click result: the female Quran teacher course page (7 clicks, 142 impressions, CTR 4.93%, average position 42). The US Quran classes page drew 698 impressions with 3 clicks (CTR 0.43%).

Queries with the most impressions still rank low: "tajweed classes" (92 impressions, average position 65\) and "online tajweed classes" (81 impressions, average position 60). These are the next content targets.

**Limit of this data:** the export starts on 27 September 2026, and the site's launch date is not in the export. The "first 30 days" is the first month of the export, not a verified pre-launch baseline. \[CONFIRM: the launch date, so the before-and-after can be labelled correctly.\]

**Still to confirm:**

* \[CONFIRM: "students from 9+ countries" with enrolment records.\]  
* \[CONFIRM: 10 admissions from the client, with booking or enrolment records for the same period as the search data.\]

### **8\. Client permission and testimonial**

\[CONFIRM: written permission to publish the client's name, the case study and any results.\]

**Testimonials are not included.** The "verified student review" blocks on the live site use stock photographs for the reviewer images, and no verification was found. Do not publish these as client testimonials. Collect real, consented testimonials before adding any.

---

## **Case study 2: GhastlyPages**

**Status:** Draft. Confirm each \[CONFIRM\] before publishing. The site is an own project (the Facebook page is the same one used in the earlier horror community draft, profile ID 61592127200984).

### **1\. Business type**

An online horror fiction publication: original stories, creepypasta, psychological fiction, short micro-horror and Urdu horror, with an audio section and a reader submission route.

### **2\. Actual problem**

A new fiction publication has to be found by readers, be easy to browse on a phone, and give writers a simple way to submit stories. Without this, the Facebook page would have to carry all discovery.

### **3\. Existing system limitation**

\[CONFIRM: describe how stories were shared before the site existed, for example social posts only or a document-based collection.\]

### **4\. What AbuQitmirLabs implemented**

Per the live site, the platform includes:

* A home page with a featured story grid and category browsing.  
* Eight categories: Psychological, Ghost Stories, Micro Horror, Two-Sentence, Urban Legends, Creepypasta, True Horror and Urdu Horror.  
* A submission page for writers and a contact page.  
* An audio section (EN and اردو) and original horror characters.  
* Structured page titles, descriptions and social metadata on every page.  
* A weekly newsletter sign-up block.  
* Admin and sign-in routes for the publishing team.

### **5\. Technologies used**

* **Frontend:** React 19.2 with TypeScript 5.8, TanStack Start 1.168 (full-stack framework with file-based routing and server-side rendering), TanStack Router 1.170 and TanStack Query 5.101, Vite 8 as build tool.  
* **Styling and UI:** Tailwind CSS 4.2 with shadcn/ui components on Radix UI primitives, lucide-react icons, sonner notifications.  
* **Motion:** GSAP 3.15 and Framer Motion 12 for scroll and motion effects.  
* **Forms and content:** react-hook-form with Zod validation, react-markdown for story content.  
* **Backend and data:** Lovable Cloud, a PostgreSQL-based backend providing the database, email and social sign-in, and storage for images, audio and video. Accessed through supabase-js 2.110. Server logic runs as TanStack server functions (createServerFn) and server routes under src/routes/api, with row-level security policies on the data.  
* **Hosting:** built with Nitro 3 and deployed to Cloudflare Workers (edge runtime). Served at ghastlypages.com, with the Lovable preview domain used for staging only.  
* **SEO and measurement:** Google Analytics 4 and Search Console verification. JSON-LD structured data (Article, Organization, BreadcrumbList, FAQPage, AudioObject), sitemap.xml, robots.txt, llms.txt and a PWA manifest.

### **6\. Before-and-after evidence**

### **7\. Measured result**

**Verified from the owner's database (checked 28 December 2026):**

* 55 published stories, plus 6 blog posts (61 items in total).  
* 440 visits in the last 30 days (29 November to 28 December 2026).  
* 8 categories, all shown on the site.

**Stories by category (published stories, from the database):**

| Category | Stories |
| ----- | ----- |
| True Horror | 16 |
| Ghost Stories | 13 |
| Psychological Horror | 5 |
| Creepypasta | 4 |
| Urban Legends | 3 |
| Micro Horror | 2 |
| Two-Sentence Horror | 2 |
| Urdu Horror | 2 |

Total: 47 stories carry a category. One story has no category. Three character labels (The Smiling Man, The Whisper Man, The Butcher of Harrow Street) are not stories.

**Corrections to earlier figures (do not use the old ones):**

* "100+ stories" is wrong. The correct figure is 55 published stories (61 with blog posts).  
* "5,000+ readers" is wrong. The correct figure is 440 visits in 30 days. A "reader" count needs a definition (unique visitors, subscribers or page views), and the case study should use visits unless that definition is confirmed.

**Social figure:** 2.7K Facebook followers.

**Site fixes needed before this case study goes live (for the developer):**

* The home page and categories page still show hardcoded counts for each category. They add up to 128, but only 47 stories carry a category. Replace them with counts from the database.  
* Remove "100+ stories" and "5,000+ readers" from the home page, meta description and social metadata, or replace them with the verified figures above.

### **8\. Client permission and testimonial**

Not applicable as a client project, because this is an own project. \[CONFIRM: confirm that the publication owner approves publishing the case study.\] No testimonial is included.

---

## **Before publishing: summary of items to confirm**

| Item | Case study | What is needed |
| ----- | ----- | ----- |
| Client name and written permission | TajweedPage | Signed or written consent |
| Previous system description | Both | Client or owner account, with dates |
| Before screenshots | Both | Dated screenshots or a written before description |
| "9+ countries" and "10 admissions" | TajweedPage | Enrolment records for the same period as the search data |
| TajweedPage launch date | TajweedPage | Client confirmation, so the before-and-after is labelled correctly |
| Site start date and GA4 export (for before-and-after) | GhastlyPages | Start date and export for the same period |
| Testimonials | TajweedPage | Do not use the current ones; collect consented ones |
| Search and analytics data | GhastlyPages | GA4 or Search Console export for the same period (TajweedPage search data is already verified) |

