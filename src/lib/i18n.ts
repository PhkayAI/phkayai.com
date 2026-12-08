import type { RoutingModeId } from './starEngine';

export type Locale = 'en' | 'km';

export interface RouteCopy {
  label: string;
  shortLabel: string;
  strategy: string;
  roleLabel: string;
  summary: string;
}

export interface SiteCopy {
  localeLabel: string;
  switchLanguageAria: string;
  nav: {
    about: string;
    contact: string;
    earlyAccess: string;
  };
  hero: {
    eyebrowPrimary: string;
    eyebrowSecondary: string;
    headlineLine1: string;
    headlineLine2: string;
    description: string;
    pillars: readonly {
      index: string;
      label: string;
      value: string;
      accent?: boolean;
    }[];
  };
  star: {
    captionLeft: string;
    tablistAria: string;
    buttonAria: (routeLabel: string) => string;
    routes: Record<RoutingModeId, RouteCopy>;
  };
  earlyAccess: {
    inputLabel: string;
    placeholder: string;
    submitButton: string;
    confirmedTitle: string;
    useAnother: string;
    errorEmpty: string;
    errorInvalid: string;
    errorDuplicate: string;
    errorFailed: string;
    submitting: string;
  };
  about: {
    kicker: string;
    closeAria: string;
    title: string;
    leadPrefix: string;
    leadMiddle: string;
    leadSuffix: string;
    pillar1Kicker: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Kicker: string;
    pillar2Title: string;
    pillar2Body: string;
    origin: string;
    primaryAction: string;
    secondaryAction: string;
  };
  contact: {
    kicker: string;
    closeAria: string;
    title: string;
    subtitle: string;
    copy: string;
    copied: string;
    emailLabel: string;
    emailPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    cancel: string;
    submit: string;
    receivedTitle: string;
    receivedBody: string;
    sendAnother: string;
    errorMessageShort: string;
  };
  footer: {
    origin: string;
    about: string;
    github: string;
    home: string;
    faq: string;
    share: string;
  };
  content: {
    learnMore: string;
    statement: string;
    sections: readonly {
      id: string;
      title: string;
      paragraphs: readonly string[];
      items?: readonly { title: string; body: string }[];
    }[];
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    aboutTitle: string;
    aboutDescription: string;
    ogAlt: string;
    faqTitle: string;
    faq: readonly { question: string; answer: string }[];
  };
}

export const SITE_META = {
  brand: 'Phkay',
  brandKhmer: 'ផ្កាយ',
  domain: 'phkayai.com',
  email: 'hi@phkayai.com',
  githubUrl: 'https://github.com/PhkayAI',
  // Replace with the brand's real X handle once the account is live.
  twitterHandle: '@chea_sombo',
} as const;

export const COPY: Record<Locale, SiteCopy> = {
  en: {
    localeLabel: 'EN',
    switchLanguageAria: 'Switch language to Khmer',
    nav: {
      about: 'About',
      contact: 'Contact',
      earlyAccess: 'Early Access',
    },
    hero: {
      eyebrowPrimary: 'AI Gateway',
      eyebrowSecondary: 'Agent Platform',
      headlineLine1: 'One API.',
      headlineLine2: 'More ways to build.',
      description:
        'Phkay connects teams and products to leading AI models through a single, reliable platform—optimizing speed, cost, and uptime as your business scales.',
      pillars: [
        {
          index: '01',
          label: 'Unified Access',
          value: 'One API for leading AI models',
        },
        {
          index: '02',
          label: 'Smart Control',
          value: 'Failover, speed & spend limits',
        },
        {
          index: '03',
          label: 'Agent Ready',
          value: 'Built for workflows & scale',
          accent: true,
        },
      ],
    },
    star: {
      captionLeft: '01 / THE ROUTING STAR',
      tablistAria: 'Phkay model routing modes',
      buttonAria: (routeLabel: string) =>
        `Interact with the Phkay Routing Star. Active route: ${routeLabel}. Click to cycle routing mode.`,
      routes: {
        default: {
          label: 'Balanced route',
          shortLabel: 'Balanced',
          strategy: 'Cost-optimized',
          roleLabel: 'Primary',
          summary:
            'Automatically pairs quality and token efficiency for everyday product workloads.',
        },
        latency: {
          label: 'Fastest route',
          shortLabel: 'Fastest',
          strategy: 'Lowest latency',
          roleLabel: 'Edge',
          summary:
            'Directs live chat, voice, and customer-facing apps to the quickest model region.',
        },
        failover: {
          label: 'Resilient route',
          shortLabel: 'Resilient',
          strategy: 'Auto failover',
          roleLabel: 'Failover',
          summary:
            'Switches seamlessly to healthy backup providers so critical AI agents stay online.',
        },
      },
    },
    earlyAccess: {
      inputLabel: 'Work email address for Phkay early access',
      placeholder: 'you@company.com',
      submitButton: 'Early Access',
      confirmedTitle: 'You are on the early access list.',
      useAnother: 'Use another',
      errorEmpty: 'Enter your email address to request early access.',
      errorInvalid: 'Enter a valid email address (for example, name@company.com).',
      errorDuplicate: 'This email is already on the Phkay early access list.',
      errorFailed: 'We could not save your request. Please try again in a moment.',
      submitting: 'Sending…',
    },
    about: {
      kicker: 'ABOUT PHKAY',
      closeAria: 'Close About Phkay',
      title: 'A guiding star for modern AI products.',
      leadPrefix: 'Phkay',
      leadMiddle: 'Khmer for star',
      leadSuffix:
        'is an AI infrastructure startup helping companies adopt leading models without vendor lock-in. Two paths form our star—reflecting our heritage and how we route every AI request reliably.',
      pillar1Kicker: '01 · WHAT WE BUILD',
      pillar1Title: 'One dependable AI layer',
      pillar1Body:
        'Businesses integrate once to access top AI models with smart routing, automatic failover, and transparent budget control from prototype to enterprise scale.',
      pillar2Kicker: '02 · PARTNERS & INVESTORS',
      pillar2Title: 'Built for global adoption',
      pillar2Body:
        'We partner with ambitious product teams, technology enterprises, and investors shaping practical AI infrastructure from Southeast Asia to the world.',
      origin: 'Built in Cambodia 🇰🇭',
      primaryAction: 'Partner with Us',
      secondaryAction: 'Request Early Access',
    },
    contact: {
      kicker: 'PARTNERSHIPS & INVESTORS',
      closeAria: 'Close Contact Phkay',
      title: 'Connect with Phkay.',
      subtitle: 'For investor introductions, strategic partnerships, or product pilot access.',
      copy: 'Copy',
      copied: 'Copied',
      emailLabel: 'Your email',
      emailPlaceholder: 'you@company.com',
      messageLabel: 'How can we collaborate?',
      messagePlaceholder:
        'Share a quick note about your team, partnership opportunity, or inquiry...',
      cancel: 'Cancel',
      submit: 'Send Note',
      receivedTitle: 'Note received.',
      receivedBody: 'Thank you for reaching out to Phkay. Our team will respond directly.',
      sendAnother: 'Send another note',
      errorMessageShort: 'Share a short note (at least 10 characters) so we can reply.',
    },
    footer: {
      origin: 'Built in Cambodia 🇰🇭',
      about: 'About',
      github: 'GitHub',
      home: 'Home',
      faq: 'FAQ',
      share: 'Share',
    },
    content: {
      learnMore: 'Learn more',
      statement:
        'Phkay lets teams reach every leading AI model through one API, with smart routing, automatic failover and budget control, so you can focus on what you are building.',
      sections: [
        {
          id: 'why',
          title: 'More ways to build with one API',
          paragraphs: [
            'Every AI model comes with its own SDK, limits, pricing and outages. Phkay replaces that sprawl with one API. Your product connects once, and Phkay handles access to leading AI models behind a single, reliable platform.',
            'The result is more ways to build. Teams can start with a prototype, add AI agents, change providers or grow to enterprise traffic without rebuilding the integration each time. Speed, cost and uptime are managed as your business scales.',
            'Phkay (ផ្កាយ) is the Khmer word for star. We are an AI infrastructure startup from Cambodia, building a guiding star for modern AI products in Southeast Asia and beyond.',
          ],
        },
        {
          id: 'how-it-works',
          title: 'How the Phkay AI gateway works',
          paragraphs: [
            'Phkay sits between your product and the AI models you depend on. A request arrives through the Phkay API, and Phkay decides which model and provider should answer it based on the routing mode you choose. The response returns through the same API, so your application code stays simple.',
            'Because routing happens in the platform instead of inside your product, decisions about quality, latency, cost and reliability stay in one place and out of your application code.',
          ],
          items: [
            {
              title: 'Unified access',
              body: 'One API for leading AI models, so you integrate once instead of once for every provider.',
            },
            {
              title: 'Intelligent control',
              body: 'Automatic failover and budget control keep requests flowing and spending visible.',
            },
            {
              title: 'Future ready',
              body: 'Designed for products and AI agents that need to keep running reliably as they grow.',
            },
          ],
        },
        {
          id: 'routing',
          title: 'Smart routing for different AI workloads',
          paragraphs: [
            'Not every request has the same job. A customer chat needs the quickest answer, a background workflow needs the best balance of quality and cost, and a critical agent needs to stay online no matter what. Phkay lets you route each kind of workload the way it needs.',
          ],
          items: [
            {
              title: 'Balanced route',
              body: 'Automatically pairs quality and token efficiency for everyday product workloads.',
            },
            {
              title: 'Fastest route',
              body: 'Directs live chat, voice and customer-facing apps to the quickest model region for the lowest latency.',
            },
            {
              title: 'Resilient route',
              body: 'Switches seamlessly to healthy backup providers with automatic failover, so critical AI agents stay online.',
            },
          ],
        },
        {
          id: 'who-its-for',
          title: 'Who Phkay is for',
          paragraphs: [
            'Phkay is built for teams that want to use AI in real products without being tied to a single vendor.',
          ],
          items: [
            {
              title: 'Product teams',
              body: 'Ship AI features such as assistants, search and automation without building and maintaining a separate integration for every model provider.',
            },
            {
              title: 'Developers',
              body: 'Learn, test and monitor one API instead of many, with failover and budget visibility included.',
            },
            {
              title: 'Businesses',
              body: 'Adopt leading AI models without vendor lock-in, and keep costs in view as usage grows from prototype to enterprise scale.',
            },
            {
              title: 'Partners and investors',
              body: 'We work with ambitious product teams, technology enterprises and investors shaping practical AI infrastructure from Southeast Asia to the world.',
            },
          ],
        },
        {
          id: 'no-lock-in',
          title: 'Adopt AI without vendor lock-in',
          paragraphs: [
            'The AI model landscape changes quickly. A model that is the best choice today may be replaced by a faster or cheaper one next quarter. When your product is wired directly to one provider, every change becomes a project.',
            'With Phkay as the layer in between, your product keeps one stable connection while the models behind it can change. That keeps your options open and keeps your team focused on what you are building rather than on integrations.',
          ],
        },
        {
          id: 'early-access',
          title: 'Get early access to Phkay',
          paragraphs: [
            'Phkay is opening to early access users. Add your work email in the form at the top of this page and we will be in touch. For partnerships, product pilots or investor introductions, write to hi@phkayai.com.',
          ],
        },
      ],
    },
    seo: {
      homeTitle: 'Phkay | AI Gateway & Agent Platform – One API',
      homeDescription:
        'Phkay is an AI gateway and agent platform. Connect to leading AI models with one API, smart routing, automatic failover and budget control.',
      aboutTitle: 'About Phkay | AI Infrastructure Startup from Cambodia',
      aboutDescription:
        'Phkay (Khmer for star) is a Cambodian AI infrastructure startup helping companies adopt leading AI models without vendor lock-in.',
      ogAlt: 'Phkay — One API. More ways to build.',
      faqTitle: 'Frequently asked questions',
      faq: [
        {
          question: 'What is Phkay?',
          answer:
            'Phkay is an AI gateway and agent platform. It lets developers and businesses reach leading AI models through one reliable API, with smart routing, automatic failover and transparent budget control.',
        },
        {
          question: 'What does the name Phkay mean?',
          answer:
            'Phkay (ផ្កាយ) is the Khmer word for star. The logo is a star made of two paths, reflecting both our Cambodian heritage and how Phkay routes each AI request.',
        },
        {
          question: 'How does Phkay route AI requests?',
          answer:
            'Phkay can route each request for balanced cost and quality, for the lowest latency, or with automatic failover to healthy backup providers so critical AI agents stay online.',
        },
        {
          question: 'Who is Phkay for?',
          answer:
            'Product teams, developers and technology businesses that want to adopt leading AI models without vendor lock-in, from prototype to enterprise scale.',
        },
        {
          question: 'How do I get early access to Phkay?',
          answer:
            'Enter your work email in the early access form on phkayai.com. For partnerships or investor introductions, write to hi@phkayai.com.',
        },
      ],
    },
  },
  km: {
    localeLabel: 'ខ្មែរ',
    switchLanguageAria: 'ប្តូរភាសាទៅជាភាសាអង់គ្លេស',
    nav: {
      about: 'អំពីយើង',
      contact: 'ទំនាក់ទំនង',
      earlyAccess: 'ស្នើសុំប្រើមុន',
    },
    hero: {
      eyebrowPrimary: 'ច្រកចូល AI',
      eyebrowSecondary: 'វេទិកាភ្នាក់ងារ AI',
      headlineLine1: 'API តែមួយ',
      headlineLine2: 'វិធីច្រើនទៀតដើម្បីបង្កើត',
      description:
        'Phkay ភ្ជាប់ក្រុមការងារ និងអាជីវកម្មទៅកាន់ម៉ូដែល AI ឈានមុខតាមរយៈវេទិកាតែមួយដ៏គួរឱ្យទុកចិត្ត ដោយបង្កើនល្បឿន សន្សំថ្លៃដើម និងធានាស្ថិរភាពពេលអាជីវកម្មរីកចម្រើន',
      pillars: [
        {
          index: '01',
          label: 'ការភ្ជាប់តែមួយ',
          value: 'API តែមួយសម្រាប់គ្រប់ម៉ូដែល AI',
        },
        {
          index: '02',
          label: 'ការគ្រប់គ្រងឆ្លាតវៃ',
          value: 'ប្តូរដោយស្វ័យប្រវត្តិ និងកំណត់ថវិកា',
        },
        {
          index: '03',
          label: 'ត្រៀមសម្រាប់អនាគត',
          value: 'រចនាសម្រាប់ផលិតផល និង AI Agents',
          accent: true,
        },
      ],
    },
    star: {
      captionLeft: '01 / ផ្កាយនាំផ្លូវ',
      tablistAria: 'ជម្រើសការបញ្ជូនម៉ូដែល AI របស់ Phkay',
      buttonAria: (routeLabel: string) =>
        `ផ្កាយនាំផ្លូវ Phkay — ផ្លូវកំពុងប្រើ៖ ${routeLabel}`,
      routes: {
        default: {
          label: 'ផ្លូវសមតុល្យ',
          shortLabel: 'សមតុល្យ',
          strategy: 'សន្សំថ្លៃដើម',
          roleLabel: 'ចម្បង',
          summary:
            'ជ្រើសរើសម៉ូដែលដែលមានគុណភាពល្អ និងសន្សំថ្លៃដើមដោយស្វ័យប្រវត្តិសម្រាប់ការងារប្រចាំថ្ងៃ',
        },
        latency: {
          label: 'ផ្លូវលឿនបំផុត',
          shortLabel: 'លឿនបំផុត',
          strategy: 'ឆ្លើយតបរហ័ស',
          roleLabel: 'ល្បឿន',
          summary:
            'បញ្ជូនសំណើជជែក និងសំឡេងទៅកាន់ម៉ាស៊ីនមេដែលឆ្លើយតបលឿនបំផុតសម្រាប់អ្នកប្រើប្រាស់',
        },
        failover: {
          label: 'ផ្លូវធានាស្ថិរភាព',
          shortLabel: 'ស្ថិរភាព',
          strategy: 'ប្តូរស្វ័យប្រវត្តិ',
          roleLabel: 'បម្រុង',
          summary:
            'ប្តូរទៅអ្នកផ្តល់សេវាបម្រុងភ្លាមៗដោយគ្មានការរំខាន ដើម្បីឱ្យប្រព័ន្ធ AI ដំណើរការជាប់ជានិច្ច',
        },
      },
    },
    earlyAccess: {
      inputLabel: 'អាសយដ្ឋានអ៊ីមែលសម្រាប់ស្នើសុំប្រើប្រាស់ Phkay មុនគេ',
      placeholder: 'name@company.com',
      submitButton: 'ស្នើសុំប្រើមុន',
      confirmedTitle: 'អ្នកបានចុះឈ្មោះក្នុងបញ្ជីប្រើប្រាស់មុនរួចរាល់ហើយ',
      useAnother: 'ប្រើអ៊ីមែលផ្សេង',
      errorEmpty: 'សូមបញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីស្នើសុំប្រើប្រាស់មុន',
      errorInvalid: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ (ឧ. name@company.com)',
      errorDuplicate: 'អ៊ីមែលនេះមានក្នុងបញ្ជីស្នើសុំរបស់ Phkay រួចហើយ',
      errorFailed: 'មិនអាចរក្សាទុកសំណើរបស់អ្នកបានទេ សូមព្យាយាមម្តងទៀត',
      submitting: 'កំពុងផ្ញើ…',
    },
    about: {
      kicker: 'អំពី PHKAY',
      closeAria: 'បិទផ្ទាំងអំពី Phkay',
      title: 'ផ្កាយនាំផ្លូវសម្រាប់ផលិតផល AI សម័យថ្មី',
      leadPrefix: 'Phkay',
      leadMiddle: 'មានន័យថា ផ្កាយ',
      leadSuffix:
        'គឺជាក្រុមហ៊ុនបច្ចេកវិទ្យា Startup ដែលបង្កើតហេដ្ឋារចនាសម្ព័ន្ធ AI ជួយឱ្យអាជីវកម្មប្រើប្រាស់ម៉ូដែលឈានមុខដោយមិនពឹងផ្អែកលើអ្នកផ្តល់សេវាតែមួយ ផ្លូវទាំងពីរដែលបង្កើតជាផ្កាយតំណាងឱ្យអត្តសញ្ញាណខ្មែរ និងការបញ្ជូនទិន្នន័យ AI ប្រកបដោយភាពជាក់លាក់',
      pillar1Kicker: '01 · អ្វីដែលយើងបង្កើត',
      pillar1Title: 'ស្រទាប់ AI តែមួយដែលអាចទុកចិត្តបាន',
      pillar1Body:
        'ភ្ជាប់តែម្តងដើម្បីប្រើម៉ូដែល AI ឈានមុខ ជាមួយការបញ្ជូនឆ្លាតវៃ ប្រព័ន្ធបម្រុងស្វ័យប្រវត្តិ និងការគ្រប់គ្រងថ្លៃដើមច្បាស់លាស់',
      pillar2Kicker: '02 · ដៃគូ និងអ្នកវិនិយោគ',
      pillar2Title: 'រចនាសម្រាប់ទីផ្សារសកល',
      pillar2Body:
        'យើងស្វាគមន៍កិច្ចសហការជាមួយក្រុមហ៊ុនបច្ចេកវិទ្យា ដៃគូអាជីវកម្ម និងអ្នកវិនិយោគ ដើម្បីជំរុញហេដ្ឋារចនាសម្ព័ន្ធ AI ពីអាស៊ីអាគ្នេយ៍ទៅកាន់ពិភពលោក',
      origin: 'បង្កើតនៅកម្ពុជា 🇰🇭',
      primaryAction: 'សហការជាមួយយើង',
      secondaryAction: 'ស្នើសុំប្រើមុន',
    },
    contact: {
      kicker: 'ដៃគូ និងអ្នកវិនិយោគ',
      closeAria: 'បិទផ្ទាំងទំនាក់ទំនង Phkay',
      title: 'ភ្ជាប់ទំនាក់ទំនងជាមួយ Phkay',
      subtitle: 'សម្រាប់ការពិភាក្សាវិនិយោគ ភាពជាដៃគូយុទ្ធសាស្ត្រ ឬការសាកល្បងផលិតផល',
      copy: 'ចម្លង',
      copied: 'បានចម្លង',
      emailLabel: 'អ៊ីមែលរបស់អ្នក',
      emailPlaceholder: 'name@company.com',
      messageLabel: 'តើយើងអាចសហការគ្នាដោយរបៀបណា?',
      messagePlaceholder:
        'សូមចែករំលែកព័ត៌មានខ្លីៗអំពីក្រុមការងារ ឱកាសភាពជាដៃគូ ឬសំណួររបស់អ្នក...',
      cancel: 'បោះបង់',
      submit: 'ផ្ញើសារ',
      receivedTitle: 'បានទទួលសាររបស់អ្នកហើយ',
      receivedBody: 'សូមអរគុណសម្រាប់ការទាក់ទងមក Phkay ក្រុមការងារយើងនឹងឆ្លើយតបផ្ទាល់',
      sendAnother: 'ផ្ញើសារផ្សេងទៀត',
      errorMessageShort: 'សូមសរសេរសារខ្លីយ៉ាងតិច ១០ តួអក្សរ ដើម្បីឱ្យយើងអាចឆ្លើយតបបាន',
    },
    footer: {
      origin: 'បង្កើតនៅកម្ពុជា 🇰🇭',
      about: 'អំពីយើង',
      github: 'GitHub',
      home: 'ទំព័រដើម',
      faq: 'សំណួរញឹកញាប់',
      share: 'ចែករំលែក',
    },
    content: {
      learnMore: 'ស្វែងយល់បន្ថែម',
      statement:
        'Phkay ជួយក្រុមការងារភ្ជាប់ទៅម៉ូដែល AI ឈានមុខទាំងអស់តាម API តែមួយ ជាមួយការបញ្ជូនឆ្លាតវៃ ការប្តូរដោយស្វ័យប្រវត្តិ និងការគ្រប់គ្រងថវិកា ដើម្បីឱ្យអ្នកផ្តោតលើអ្វីដែលកំពុងបង្កើត',
      sections: [
        {
          id: 'why',
          title: 'វិធីច្រើនទៀតដើម្បីបង្កើតជាមួយ API តែមួយ',
          paragraphs: [
            'ម៉ូដែល AI នីមួយៗមាន SDK ដែនកំណត់ តម្លៃ និងការដាច់សេវាផ្ទាល់ខ្លួន Phkay ជំនួសភាពស្មុគស្មាញនោះដោយ API តែមួយ ផលិតផលរបស់អ្នកភ្ជាប់តែម្តង ហើយ Phkay គ្រប់គ្រងការចូលប្រើម៉ូដែល AI ឈានមុខនៅក្រោយវេទិកាតែមួយដ៏គួរឱ្យទុកចិត្ត',
            'លទ្ធផលគឺវិធីច្រើនទៀតដើម្បីបង្កើត ក្រុមការងារអាចចាប់ផ្តើមពីគំរូដំបូង បន្ថែមភ្នាក់ងារ AI ប្តូរអ្នកផ្តល់សេវា ឬរីកធំដល់កម្រិតសហគ្រាស ដោយមិនចាំបាច់បង្កើតការភ្ជាប់ឡើងវិញរាល់ដង ល្បឿន ថ្លៃដើម និងស្ថិរភាពត្រូវបានគ្រប់គ្រងនៅពេលអាជីវកម្មរីកចម្រើន',
            'Phkay (ផ្កាយ) ជាពាក្យខ្មែរមានន័យថា star យើងជាក្រុមហ៊ុនហេដ្ឋារចនាសម្ព័ន្ធ AI ពីកម្ពុជា ដែលកំពុងបង្កើតផ្កាយនាំផ្លូវសម្រាប់ផលិតផល AI សម័យថ្មីនៅអាស៊ីអាគ្នេយ៍ និងលើសពីនេះ',
          ],
        },
        {
          id: 'how-it-works',
          title: 'ច្រកចូល AI របស់ Phkay ដំណើរការយ៉ាងដូចម្តេច',
          paragraphs: [
            'Phkay ស្ថិតនៅចន្លោះផលិតផលរបស់អ្នក និងម៉ូដែល AI ដែលអ្នកពឹងផ្អែក សំណើមកដល់តាម Phkay API ហើយ Phkay សម្រេចថាម៉ូដែល និងអ្នកផ្តល់សេវាណាគួរឆ្លើយតបតាមរបៀបបញ្ជូនដែលអ្នកជ្រើស ចម្លើយត្រឡប់មកវិញតាម API ដដែល ដូច្នេះកូដកម្មវិធីរបស់អ្នកនៅតែសាមញ្ញ',
          ],
          items: [
            {
              title: 'ការភ្ជាប់តែមួយ',
              body: 'API តែមួយសម្រាប់ម៉ូដែល AI ឈានមុខ ដូច្នេះអ្នកភ្ជាប់តែម្តងជំនួសឱ្យភ្ជាប់ម្តងៗសម្រាប់អ្នកផ្តល់សេវានីមួយៗ',
            },
            {
              title: 'ការគ្រប់គ្រងឆ្លាតវៃ',
              body: 'ការប្តូរដោយស្វ័យប្រវត្តិ និងការកំណត់ថវិកា ធ្វើឱ្យសំណើដំណើរការជាប់ និងការចំណាយអាចមើលឃើញ',
            },
            {
              title: 'ត្រៀមសម្រាប់អនាគត',
              body: 'រចនាសម្រាប់ផលិតផល និងភ្នាក់ងារ AI ដែលត្រូវការដំណើរការគួរឱ្យទុកចិត្តនៅពេលរីកចម្រើន',
            },
          ],
        },
        {
          id: 'routing',
          title: 'ការបញ្ជូនឆ្លាតវៃសម្រាប់ការងារ AI ផ្សេងៗ',
          paragraphs: [
            'សំណើនីមួយៗមិនមានតម្រូវការដូចគ្នាទេ ការសន្ទនាជាមួយអតិថិជនត្រូវការចម្លើយលឿនបំផុត ការងារផ្ទៃក្រោយត្រូវការតុល្យភាពរវាងគុណភាព និងតម្លៃ ហើយភ្នាក់ងារសំខាន់ត្រូវដំណើរការជានិច្ច Phkay ឱ្យអ្នកបញ្ជូនការងារនីមួយៗតាមតម្រូវការរបស់វា',
          ],
          items: [
            {
              title: 'ផ្លូវសមតុល្យ',
              body: 'ផ្គូផ្គងគុណភាព និងប្រសិទ្ធភាពតូខឹនដោយស្វ័យប្រវត្តិសម្រាប់ការងារផលិតផលប្រចាំថ្ងៃ',
            },
            {
              title: 'ផ្លូវលឿនបំផុត',
              body: 'បញ្ជូនការសន្ទនា សំឡេង និងកម្មវិធីសម្រាប់អតិថិជន ទៅកាន់តំបន់ម៉ូដែលលឿនបំផុត ដើម្បីទទួលបានភាពយឺតតិចបំផុត',
            },
            {
              title: 'ផ្លូវធន់',
              body: 'ប្តូរទៅអ្នកផ្តល់សេវាបម្រុងដែលដំណើរការល្អដោយស្វ័យប្រវត្តិ ដើម្បីឱ្យភ្នាក់ងារ AI សំខាន់ៗនៅតែដំណើរការ',
            },
          ],
        },
        {
          id: 'who-its-for',
          title: 'Phkay សម្រាប់អ្នកណា',
          paragraphs: [
            'Phkay ត្រូវបានបង្កើតសម្រាប់ក្រុមការងារដែលចង់ប្រើ AI ក្នុងផលិតផលពិតប្រាកដ ដោយមិនជាប់នឹងអ្នកផ្តល់សេវាតែមួយ',
          ],
          items: [
            {
              title: 'ក្រុមផលិតផល',
              body: 'បង្កើតមុខងារ AI ដូចជាជំនួយការ ការស្វែងរក និងស្វ័យប្រវត្តិកម្ម ដោយមិនចាំបាច់សាងសង់ការភ្ជាប់ដាច់ដោយឡែកសម្រាប់អ្នកផ្តល់ម៉ូដែលនីមួយៗ',
            },
            {
              title: 'អ្នកអភិវឌ្ឍន៍',
              body: 'រៀន សាកល្បង និងតាមដាន API តែមួយជំនួសឱ្យច្រើន ជាមួយការប្តូរដោយស្វ័យប្រវត្តិ និងការមើលថវិកា',
            },
            {
              title: 'អាជីវកម្ម',
              body: 'ប្រើម៉ូដែល AI ឈានមុខដោយមិនជាប់នឹងអ្នកផ្តល់សេវាតែមួយ និងមើលឃើញការចំណាយនៅពេលការប្រើប្រាស់កើនឡើង',
            },
            {
              title: 'ដៃគូ និងវិនិយោគិន',
              body: 'យើងសហការជាមួយក្រុមផលិតផលមានមហិច្ឆតា សហគ្រាសបច្ចេកវិទ្យា និងវិនិយោគិនដែលកំពុងកសាងហេដ្ឋារចនាសម្ព័ន្ធ AI ជាក់ស្តែង ពីអាស៊ីអាគ្នេយ៍ទៅកាន់ពិភពលោក',
            },
          ],
        },
        {
          id: 'no-lock-in',
          title: 'ប្រើ AI ដោយមិនជាប់នឹងអ្នកផ្តល់សេវាតែមួយ',
          paragraphs: [
            'ទិដ្ឋភាពម៉ូដែល AI ផ្លាស់ប្តូរលឿន ម៉ូដែលល្អបំផុតថ្ងៃនេះអាចត្រូវជំនួសដោយម៉ូដែលលឿន ឬថោកជាងនៅត្រីមាសក្រោយ ប្រសិនបើផលិតផលភ្ជាប់ត្រង់ទៅអ្នកផ្តល់សេវាតែមួយ រាល់ការផ្លាស់ប្តូរក្លាយជាគម្រោងមួយ',
            'ជាមួយ Phkay ជាស្រទាប់ចន្លោះ ផលិតផលរបស់អ្នកមានការភ្ជាប់តែមួយស្ថិរភាព ខណៈម៉ូដែលនៅពីក្រោយអាចប្តូរបាន នេះរក្សាជម្រើសរបស់អ្នក និងឱ្យក្រុមការងារផ្តោតលើអ្វីដែលកំពុងបង្កើត',
          ],
        },
        {
          id: 'early-access',
          title: 'ស្នើសុំប្រើ Phkay មុនគេ',
          paragraphs: [
            'Phkay កំពុងបើកឱ្យអ្នកប្រើមុន សូមបញ្ចូលអ៊ីមែលការងាររបស់អ្នកក្នុងទម្រង់នៅផ្នែកខាងលើនៃទំព័រនេះ ហើយយើងនឹងទាក់ទងទៅវិញ សម្រាប់ភាពជាដៃគូ ការសាកល្បងផលិតផល ឬការណែនាំវិនិយោគ សូមសរសេរមកកាន់ hi@phkayai.com',
          ],
        },
      ],
    },
    seo: {
      homeTitle: 'Phkay | ច្រកចូល AI និងវេទិកាភ្នាក់ងារ AI',
      homeDescription:
        'Phkay គឺជាច្រកចូល AI និងវេទិកាភ្នាក់ងារ AI ភ្ជាប់ទៅម៉ូដែល AI ឈានមុខដោយ API តែមួយ ជាមួយការបញ្ជូនឆ្លាតវៃ ការប្តូរដោយស្វ័យប្រវត្តិ និងការគ្រប់គ្រងថវិកា',
      aboutTitle: 'អំពី Phkay | ក្រុមហ៊ុនហេដ្ឋារចនាសម្ព័ន្ធ AI ពីកម្ពុជា',
      aboutDescription:
        'Phkay (ផ្កាយ) គឺជាក្រុមហ៊ុនចាប់ផ្តើមអាជីវកម្មផ្នែកហេដ្ឋារចនាសម្ព័ន្ធ AI ពីកម្ពុជា ជួយអាជីវកម្មប្រើម៉ូដែល AI ឈានមុខដោយមិនជាប់នឹងអ្នកផ្តល់សេវាតែមួយ',
      ogAlt: 'Phkay — API តែមួយ វិធីច្រើនទៀតដើម្បីបង្កើត',
      faqTitle: 'សំណួរដែលសួរញឹកញាប់',
      faq: [
        {
          question: 'Phkay គឺជាអ្វី?',
          answer:
            'Phkay គឺជាច្រកចូល AI និងវេទិកាភ្នាក់ងារ AI ដែលជួយអ្នកអភិវឌ្ឍន៍ និងអាជីវកម្មភ្ជាប់ទៅម៉ូដែល AI ឈានមុខតាម API តែមួយ ជាមួយការបញ្ជូនឆ្លាតវៃ ការប្តូរដោយស្វ័យប្រវត្តិ និងការគ្រប់គ្រងថវិកាច្បាស់លាស់',
        },
        {
          question: 'ឈ្មោះ Phkay មានន័យដូចម្តេច?',
          answer:
            'Phkay (ផ្កាយ) ជាពាក្យខ្មែរមានន័យថា star និមិត្តសញ្ញារបស់យើងជាផ្កាយដែលបង្កើតពីផ្លូវពីរ ឆ្លុះបញ្ចាំងពីបេតិកភ័ណ្ឌកម្ពុជា និងរបៀបដែល Phkay បញ្ជូនសំណើ AI នីមួយៗ',
        },
        {
          question: 'Phkay បញ្ជូនសំណើ AI យ៉ាងដូចម្តេច?',
          answer:
            'Phkay អាចបញ្ជូនសំណើដើម្បីតុល្យភាពតម្លៃ និងគុណភាព ឬល្បឿនលឿនបំផុត ឬប្តូរទៅអ្នកផ្តល់សេវាបម្រុងដោយស្វ័យប្រវត្តិ ដើម្បីឱ្យភ្នាក់ងារ AI សំខាន់ៗដំណើរការជានិច្ច',
        },
        {
          question: 'Phkay សម្រាប់អ្នកណា?',
          answer:
            'សម្រាប់ក្រុមផលិតផល អ្នកអភិវឌ្ឍន៍ និងអាជីវកម្មបច្ចេកវិទ្យាដែលចង់ប្រើម៉ូដែល AI ឈានមុខដោយមិនជាប់នឹងអ្នកផ្តល់សេវាតែមួយ ចាប់ពីគំរូដំបូងដល់កម្រិតសហគ្រាស',
        },
        {
          question: 'តើខ្ញុំអាចស្នើសុំប្រើ Phkay មុនគេដោយរបៀបណា?',
          answer:
            'បញ្ចូលអ៊ីមែលការងាររបស់អ្នកក្នុងទម្រង់ស្នើសុំប្រើមុននៅ phkayai.com សម្រាប់ភាពជាដៃគូ ឬការណែនាំវិនិយោគ សូមសរសេរមកកាន់ hi@phkayai.com',
        },
      ],
    },
  },
};
