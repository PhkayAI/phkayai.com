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
      origin: 'Made in Cambodia',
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
      origin: 'Made in Cambodia',
      about: 'About',
      github: 'GitHub',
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
      origin: 'បង្កើតនៅកម្ពុជា',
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
      origin: 'បង្កើតនៅកម្ពុជា',
      about: 'អំពីយើង',
      github: 'GitHub',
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
