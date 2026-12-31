export interface ProgrammaticSEOFaq {
  q: string;
  a: string;
}

export interface ProgrammaticSEOPageData {
  slug: string;
  service: string;
  industry: string;
  location: string;
  title: string;
  description: string;
  directAnswer: string;
  h1?: string;
  schemaTitle?: string;
  compliance: string;
  techStack: string[];
  faq: ProgrammaticSEOFaq[];
}

export const programmaticSEOPages: ProgrammaticSEOPageData[] = [
  {
    slug: 'fintech/web-development',
    service: 'Web Development',
    industry: 'Fintech',
    location: 'Dubai, UAE',
    title: 'Fintech Web Development in Dubai | AbuQitmirLabs',
    description: 'Bespoke fintech web development in Dubai. Secure payment gateways, DIFC compliance, and ultra-low latency architecture engineered for GCC finance.',
    directAnswer: 'AbuQitmirLabs builds institutional fintech web applications in Dubai, combining sub-second settlement interfaces, zero-trust security architecture, and automated regulatory reporting tailored for UAE financial institutions, payment facilitators, and venture-backed GCC digital banking platforms operating under DFSA and Central Bank protocols.',
    compliance: 'DIFC Data Protection Law, DFSA regulatory sandboxes, UAE Central Bank standards, and PCI-DSS Level 1 certification.',
    techStack: [
      'Next.js 15 & React 19',
      'TypeScript',
      'AWS Middle East (UAE) Region',
      'PostgreSQL with RLS',
      'Stripe & Checkout.com GCC Gateways',
      'Redis Distributed Cache'
    ],
    faq: [
      {
        q: 'How does AbuQitmirLabs ensure DIFC and UAE Central Bank compliance for fintech platforms?',
        a: 'We architect every fintech web solution with strict role-based access control (RBAC), end-to-end payload encryption at rest and in transit, audit-trail logging, and regional data residency within UAE cloud zones complying with DFSA rules.'
      },
      {
        q: 'What is the standard delivery timeline for a production-ready fintech web application?',
        a: 'Our engineering sprints deliver an audited Minimum Viable System (MVS) with core ledger integrations and payment rails in 8 to 12 weeks, followed by continuous penetration testing and sandbox certification.'
      }
    ]
  },
  {
    slug: 'healthcare/mobile-app-development',
    service: 'Mobile App Development',
    industry: 'Healthcare',
    location: 'Riyadh, Saudi Arabia',
    title: 'Healthcare App Development Riyadh | AbuQitmirLabs',
    description: 'Custom healthcare mobile app development in Riyadh. Seha-compliant, HL7/FHIR telemedicine platforms built with Flutter and ISO-certified cloud security.',
    directAnswer: 'AbuQitmirLabs engineers HIPAA and Saudi Ministry of Health (MOH) compliant mobile applications in Riyadh, delivering teleconsultation video streams, digital prescription dispatch, and bilingual Arabic-English patient portals powered by low-latency cloud infrastructure hosted within National Cybersecurity Authority (NCA) compliant data centers.',
    compliance: 'Saudi MOH Seha regulations, NCA Essential Cybersecurity Controls (ECC), HL7/FHIR interoperability, and PDPL (Personal Data Protection Law).',
    techStack: [
      'Flutter & Dart',
      'Node.js & NestJS',
      'Oracle Cloud Saudi Arabia / AWS Bahrain',
      'WebRTC Encrypted Video Calling',
      'PostgreSQL Healthcare Schema',
      'Twilio / Unifonic Arabic SMS'
    ],
    faq: [
      {
        q: 'Are your healthcare applications compliant with Saudi PDPL and MOH cloud guidelines?',
        a: 'Yes. All data schemas, audio/video streams, and electronic health records (EHR) remain strictly hosted within sovereign Saudi cloud boundaries adhering to NCA guidelines and MOH telemetry standards.'
      },
      {
        q: 'Can our mobile app integrate directly with existing hospital EHR systems like Cerner or Epic?',
        a: 'We build bidirectional HL7/FHIR-compatible middleware APIs that sync lab diagnostics, appointments, and billing data seamlessly with major hospital information systems (HIS).'
      }
    ]
  },
  {
    slug: 'e-commerce/custom-software',
    service: 'Custom Software',
    industry: 'E-commerce',
    location: 'Global Delivery',
    title: 'Custom E-Commerce Software Development | AbuQitmirLabs',
    description: 'Scale past Shopify limits with custom e-commerce software. Unify inventory, POS, and fulfillment into one resilient platform with AbuQitmirLabs.',
    h1: 'Custom E-Commerce Software Development',
    schemaTitle: 'Custom E-Commerce Software Development | AbuQitmirLabs',
    directAnswer: 'High-volume stores lose margin fast when warehouse counts, offline POS sales, and payment reconciliations live in separate systems that drift out of sync. When standard storefront templates hit their limit, custom e-commerce software unifies your inventory, checkout, and fulfillment into one reliable record.',
    compliance: 'UK GDPR, Data Protection Act 2018, PCI-DSS Level 1, and FCA-mandated Strong Customer Authentication (SCA).',
    techStack: [
      'Next.js Commerce',
      'Node.js & Go Microservices',
      'AWS Cloud / Multi-Region',
      'Algolia AI Search',
      'Kafka Event Streaming',
      'GraphQL Federated APIs'
    ],
    faq: [
      {
        q: 'Why choose custom e-commerce software over Shopify Plus or Magento?',
        a: 'Custom software eliminates monthly transaction rake fees, lifts rigid checkout limits, reduces catalog latency to under 50ms, and provides full ownership over proprietary customer data and supply-chain logistics.'
      },
      {
        q: 'How do you handle peak holiday flash sales and traffic spikes?',
        a: 'Our systems use auto-scaling containerized microservices combined with edge caching and asynchronous order queues, battle-tested to sustain over 100,000 concurrent checkout requests without downtime.'
      }
    ]
  },
  {
    slug: 'ai-automation/custom-software',
    service: 'Custom Software',
    industry: 'AI Automation',
    location: 'Global Delivery',
    title: 'Custom AI Automation Software | AbuQitmirLabs',
    description: 'Build custom AI automation software for your workflows. Talk with AbuQitmirLabs to scope your project, timelines, and integrations.',
    h1: 'Custom AI Automation Software',
    schemaTitle: 'Custom AI Automation Software | AbuQitmirLabs',
    directAnswer: 'Connect your existing tools, automate repetitive operations, and build software around how your team actually works. Share your current bottleneck and we will map out a practical scope before you commit.',
    compliance: 'SOC 2 Type II readiness, GDPR, secure VPC boundaries, and encrypted token storage.',
    techStack: [
      'Python & FastAPI',
      'Next.js & React 19',
      'LangChain & OpenAI / Anthropic APIs',
      'PostgreSQL',
      'Redis',
      'Docker / AWS'
    ],
    faq: [
      {
        q: 'What is custom AI automation software?',
        a: 'Custom AI automation software is purpose-built engineering that connects your existing tools, legacy databases, and multi-step workflows under a single controlled architecture, replacing fragile third-party automation scripts with reliable, production-grade applications.'
      },
      {
        q: 'How do we start a project with AbuQitmirLabs?',
        a: 'Share your current bottleneck and workflow requirements. We review your technical stack, outline the integration points, and map out a practical scope and timeline before any engineering commitment is made.'
      }
    ]
  },
  {
    slug: 'edtech/web-development',
    service: 'Web Development',
    industry: 'EdTech',
    location: 'Global & Regional',
    title: 'Custom EdTech Web Development | AbuQitmirLabs',
    description: 'Build high-performance EdTech web platforms and LMS systems with AbuQitmirLabs. Fast video streaming, AI tutors, and robust student portals.',
    h1: 'EdTech Web Development & Learning Platforms',
    schemaTitle: 'Custom EdTech Web Development | AbuQitmirLabs',
    directAnswer: 'Modern learning platforms lose students to slow pages, clunky course navigation, and rigid off-the-shelf LMS layouts that limit how you teach. Whether you are launching a cohort portal or integrating a custom AI tutor, our EdTech web development approach focuses on fast load speeds, structured content, and full ownership of your platform.',
    compliance: 'FERPA compliance readiness, secure student data encryption, and robust access control.',
    techStack: [
      'Next.js 15',
      'React 19',
      'PostgreSQL',
      'AWS CloudFront Video Streaming',
      'Node.js',
      'Tailwind CSS'
    ],
    faq: [
      {
        q: 'Why build a custom learning management platform instead of using standard LMS tools?',
        a: 'Custom EdTech platforms give you full control over course workflows, student data, custom AI tutor integrations, and zero recurring per-user licensing fees.'
      },
      {
        q: 'Can you integrate video streaming and interactive assessments?',
        a: 'Yes. We integrate secure adaptive video streaming, live webinar links, progress tracking, quiz grading, and certificate generation directly into your custom learning web platform.'
      }
    ]
  },
  {
    slug: 'ai-automation/enterprise-engineering',
    service: 'Enterprise Engineering',
    industry: 'AI Automation',
    location: 'New York, USA',
    title: 'Enterprise AI Automation New York | AbuQitmirLabs',
    description: 'Enterprise AI automation and software engineering in New York. Autonomous workflows, custom RAG pipelines, and private LLM deployments for Wall St.',
    directAnswer: 'AbuQitmirLabs designs deterministic AI automation systems in New York for financial, legal, and operational enterprises. We deploy self-hosted retrieval-augmented generation (RAG) pipelines, proprietary vector embeddings, and autonomous agent workflows that accelerate institutional productivity while safeguarding confidential proprietary intellectual property.',
    compliance: 'SOC 2 Type II, SEC Rule 17a-4, FINRA compliance, and NYDFS 23 NYCRR 500 cybersecurity standards.',
    techStack: [
      'Python & FastAPI',
      'TypeScript & React 19',
      'LangChain & LlamaIndex',
      'vLLM Private Model Inference',
      'Qdrant Vector Database',
      'AWS GovCloud / Azure US East'
    ],
    faq: [
      {
        q: 'Does AbuQitmirLabs ensure corporate data is never used to train public LLM models?',
        a: 'Strictly. We implement private VPC deployments, enterprise zero-data-retention API contracts, and on-premises vector caches so proprietary business data never leaks into third-party foundation models.'
      },
      {
        q: 'What ROI metrics do your New York enterprise automation clients achieve?',
        a: 'Clients typically document an 80% reduction in document audit cycle times, a 60% decrease in manual underwriting triage, and 24/7 autonomous reconciliation with under 0.01% error rates.'
      }
    ]
  }
];

export function getProgrammaticSEOPage(industrySlug: string, serviceSlug: string): ProgrammaticSEOPageData | undefined {
  const targetSlug = `${industrySlug.toLowerCase()}/${serviceSlug.toLowerCase()}`;
  return programmaticSEOPages.find(
    (p) => p.slug.toLowerCase() === targetSlug || 
           p.slug.toLowerCase() === `${industrySlug}/${serviceSlug}`.toLowerCase()
  );
}
