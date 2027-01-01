export type Locale = 'en' | 'km';

interface TitledCopy {
  title: string;
  body: string;
}

interface FaqCopy {
  id: string;
  question: string;
  answer: string;
}

interface ContentSectionCopy {
  id: string;
  title: string;
  paragraphs: readonly string[];
  items: readonly TitledCopy[];
}

export interface SiteCopy {
  brand: string;
  /** The language's own name, shown in the language switch. */
  localeLabel: string;
  switchLanguageAria: string;
  notification: {
    ariaLabel: string;
    message: string;
  };
  nav: {
    homeAria: string;
    mainNavAria: string;
    howItWorks: string;
    api: string;
    faq: string;
    getStarted: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    headlineLine1: string;
    headlinePrefix: string;
    headlineAccent: string;
    description: string;
    viewApi: string;
    providersAria: string;
  };
  agentic: {
    sectionAria: string;
    titleLine1: string;
    titlePrefix: string;
    titleAccent: string;
    rows: Record<'models' | 'guards' | 'audit', TitledCopy>;
  };
  requestPath: {
    title: string;
    description: string;
    boardAria: string;
    checks: readonly {
      name: string;
      short: string;
      sub: string;
      detail: string;
    }[];
    runs: Record<string, string>;
  };
  modelMap: {
    boardAria: string;
    routes: Record<
      'planner' | 'tools' | 'context' | 'reviewer',
      { name: string; task: string }
    >;
  };
  preflight: {
    panelAria: string;
    guards: Record<'allow' | 'cap' | 'rate', string>;
    estimatedHold: string;
    noBudget: string;
    overBudget: (amount: string) => string;
    remaining: (amount: string) => string;
    verdicts: {
      allowedTitle: string;
      blockedTitle: string;
      withinBudget: string;
      noBudget: string;
      unlistedBlocked: (model: string) => string;
      unlistedAllowed: string;
      runawayBlocked: string;
      runawayAllowed: string;
      burstBlocked: string;
      burstAllowed: string;
      note: string;
    };
  };
  requestTrace: {
    figureAria: string;
    stages: readonly string[];
    tokensLabel: string;
    checks: {
      apiKey: string;
      budget: string;
      scope: string;
    };
    held: (amount: string) => string;
    firstTry: {
      held: string;
      sent: string;
      busy: string;
    };
    fallback: {
      retry: string;
      newHold: string;
      connected: string;
    };
    input: (count: number) => string;
    output: (count: number) => string;
    delivered: string;
  };
  apiLanes: {
    title: string;
    description: string;
    endpointsAria: string;
    copyAria: string;
    copy: string;
    copied: string;
    copyBlocked: string;
    note: string;
    laneSubtitle: string;
    lanes: Record<'chat' | 'responses' | 'anthropic' | 'gemini', string>;
  };
  usage: {
    title: string;
    description: string;
    cards: readonly TitledCopy[];
    faqTitle: string;
    faqs: readonly FaqCopy[];
  };
  footer: {
    closingTitle: string;
    navAria: string;
    comingSoon: string;
    registerCopy: string;
    platform: string;
    resources: string;
    howItWorks: string;
    agents: string;
    usageAndData: string;
    apiFormats: string;
    faq: string;
    terms: string;
    privacy: string;
    acceptableUse: string;
    contact: string;
    legalAria: string;
  };
  earlyAccess: {
    inputLabel: string;
    placeholder: string;
    submitButton: string;
    submitting: string;
    confirmedTitle: string;
    useAnother: string;
    errorEmpty: string;
    errorInvalid: string;
    errorFailed: string;
    privacyNote: string;
    privacyLink: string;
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    ogAlt: string;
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
    brand: SITE_META.brand,
    localeLabel: 'English',
    switchLanguageAria: 'Switch language to Khmer',
    notification: {
      ariaLabel: 'Site announcement',
      message: 'New accounts get $2 in credit until January 31.',
    },
    nav: {
      homeAria: 'Phkay home',
      mainNavAria: 'Main navigation',
      howItWorks: 'How it works',
      api: 'API',
      faq: 'FAQ',
      getStarted: 'Get started',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
    },
    hero: {
      headlineLine1: 'One API.',
      headlinePrefix: 'More ways ',
      headlineAccent: 'to build.',
      description:
        'Reach leading AI models with one key. Set limits, track every cost, and keep running when a provider fails.',
      viewApi: 'View the API',
      providersAria: 'AI model providers',
    },
    agentic: {
      sectionAria: 'Agents on Phkay',
      titleLine1: 'Build agents',
      titlePrefix: 'on one ',
      titleAccent: 'clean gateway.',
      rows: {
        models: {
          title: 'The right model for every step',
          body: 'Plan with one model and review with another. Your agent keeps the same key.',
        },
        guards: {
          title: 'Stop overspending before it starts',
          body: 'Turn a limit on or off to see which requests Phkay blocks.',
        },
        audit: {
          title: 'Trace every request, not its content',
          body: 'See the route, time, tokens and cost of each try. Prompts and answers are never logged.',
        },
      },
    },
    requestPath: {
      title: 'Every request follows one clear path.',
      description: 'Phkay checks access, limits and budget before a request reaches a model.',
      boardAria: 'Request path',
      checks: [
        {
          name: 'Key access',
          short: 'Key access',
          sub: 'Workspace',
          detail: 'The key is active and belongs to the workspace.',
        },
        {
          name: 'Allowed models',
          short: 'Models',
          sub: 'Key allowlist',
          detail: 'The key can use the model.',
        },
        {
          name: 'Rate limits',
          short: 'Rate limits',
          sub: 'RPM · TPM',
          detail: 'Requests and tokens are within the limits.',
        },
        {
          name: 'Budget',
          short: 'Budget',
          sub: 'Cost held first',
          detail: 'The estimated cost fits the budget and is held.',
        },
      ],
      runs: {
        'billing-sync': 'Billing sync',
        'privacy-check': 'Privacy check',
        'search-rerank': 'Search rerank',
      },
    },
    modelMap: {
      boardAria: 'Models by agent step',
      routes: {
        planner: { name: 'Planner', task: 'Breaks the request into steps.' },
        tools: { name: 'Tools', task: 'Picks a tool and prepares its input.' },
        context: { name: 'Context', task: 'Reads the files that matter.' },
        reviewer: { name: 'Reviewer', task: 'Checks the answer before you see it.' },
      },
    },
    preflight: {
      panelAria: 'Limits demo',
      guards: {
        allow: 'Allowed models',
        cap: '$1.00 daily budget',
        rate: '60 requests a minute',
      },
      estimatedHold: 'Estimated cost',
      noBudget: 'No budget set',
      overBudget: (amount: string) => `$${amount} over budget`,
      remaining: (amount: string) => `$${amount} left`,
      verdicts: {
        allowedTitle: 'Request allowed',
        blockedTitle: 'Request blocked',
        withinBudget: 'The $0.31 estimate fits the $1.00 budget.',
        noBudget: 'No budget is set, so $0.31 is held from your credit.',
        unlistedBlocked: (model: string) => `This key cannot use ${model}.`,
        unlistedAllowed: 'The model list is off, so this key can use any model.',
        runawayBlocked: 'The $4.20 estimate is over the $1.00 budget.',
        runawayAllowed: 'No budget is set, so $4.20 is held from your credit.',
        burstBlocked: 'This key already sent 60 requests this minute.',
        burstAllowed: 'The rate limit is off, so the request goes through.',
        note: 'Logged without content',
      },
    },
    requestTrace: {
      figureAria: 'Example request trace',
      stages: ['Checks', 'First provider', 'Next provider', 'Response'],
      tokensLabel: 'tokens',
      checks: {
        apiKey: 'API key',
        budget: 'Budget',
        scope: 'Workspace',
      },
      held: (amount: string) => `${amount} held`,
      firstTry: {
        held: 'Cost held',
        sent: 'Request sent',
        busy: 'Provider busy',
      },
      fallback: {
        retry: 'Trying the next one',
        newHold: 'New cost held',
        connected: 'Connected',
      },
      input: (count: number) => `${count} input`,
      output: (count: number) => `${count} output`,
      delivered: 'Response delivered',
    },
    apiLanes: {
      title: 'Keep the API format you use.',
      description: 'Change the base URL and key. Your request format stays the same.',
      endpointsAria: 'API formats',
      copyAria: 'Copy the curl example',
      copy: 'Copy',
      copied: 'Copied',
      copyBlocked: 'Could not copy. Select the text instead.',
      note: 'Use your own key and a model from your workspace.',
      laneSubtitle: 'JSON and streaming',
      lanes: {
        chat: 'OpenAI Chat',
        responses: 'OpenAI Responses',
        anthropic: 'Anthropic Messages',
        gemini: 'Google Gemini',
      },
    },
    usage: {
      title: 'Control usage. Know what is recorded.',
      description: 'What Phkay limits, charges and keeps.',
      cards: [
        {
          title: 'Limits come first',
          body: 'Set budgets, rates and allowed models. Phkay checks them before every request.',
        },
        {
          title: 'One account, many providers',
          body: 'You need no provider keys. Requests use your workspace credit, and provider terms still apply.',
        },
        {
          title: 'Zero Data Retention',
          body: 'Prompts, answers and files are never written to disk. Request metadata is kept for 30 days.',
        },
        {
          title: 'Pay for real usage',
          body: 'Phkay holds the estimated cost, then charges the usage that the provider reports.',
        },
      ],
      faqTitle: 'Common questions',
      faqs: [
        {
          id: 'what-is-phkay',
          question: 'What is Phkay?',
          answer:
            'Phkay is an AI gateway and agent platform. One API gives developers and businesses many AI models, with limits and cost tracking built in.',
        },
        {
          id: 'who-is-phkay-for',
          question: 'Who is Phkay for?',
          answer:
            'Developers and teams that want to use many AI models without an account for each provider.',
        },
        {
          id: 'how-routing-works',
          question: 'What happens when a provider fails?',
          answer:
            'A model can have more than one provider. If one fails before the answer starts, Phkay can try the next.',
        },
        {
          id: 'early-access',
          question: 'How do I get access?',
          answer:
            'Use the form or button on this page. For partnerships, write to hi@phkayai.com.',
        },
        {
          id: 'name-meaning',
          question: 'What does Phkay mean?',
          answer:
            'Phkay (ផ្កាយ) is the Khmer word for star. We are from Cambodia, and we build for teams everywhere.',
        },
      ],
    },
    footer: {
      closingTitle: 'Start building with Phkay.',
      navAria: 'Footer',
      comingSoon: 'Phkay opens soon. Join the early access list.',
      registerCopy: 'Create a workspace and get your API key.',
      platform: 'Platform',
      resources: 'Resources',
      howItWorks: 'How it works',
      agents: 'Agents',
      usageAndData: 'Usage and data',
      apiFormats: 'API formats',
      faq: 'FAQ',
      terms: 'Terms',
      privacy: 'Privacy',
      acceptableUse: 'Acceptable use',
      contact: 'Contact',
      legalAria: 'Legal',
    },
    earlyAccess: {
      inputLabel: 'Work email',
      placeholder: 'you@company.com',
      submitButton: 'Get early access',
      submitting: 'Sending…',
      confirmedTitle: 'You are on the early access list.',
      useAnother: 'Use another email',
      errorEmpty: 'Enter your email address.',
      errorInvalid: 'Enter a valid email, such as name@company.com.',
      errorFailed: 'Could not save your email. Try again, or write to hi@phkayai.com.',
      privacyNote: 'We only email you about early access.',
      privacyLink: 'Privacy Policy',
    },
    seo: {
      homeTitle: 'Phkay | AI Gateway & Agent Platform',
      homeDescription:
        'Reach leading AI models with one key. Limits, cost tracking and provider fallback are built in.',
      ogAlt: 'Phkay: One API. More ways to build.',
    },
  },
  km: {
    brand: SITE_META.brand,
    localeLabel: 'ខ្មែរ',
    switchLanguageAria: 'ប្តូរភាសាទៅជាភាសាអង់គ្លេស',
    notification: {
      ariaLabel: 'សេចក្តីជូនដំណឹងនៅលើគេហទំព័រ',
      message: 'គណនីថ្មីទទួលបានឥណទាន $2 រហូតដល់ថ្ងៃទី 31 មករា។',
    },
    nav: {
      homeAria: 'ទំព័រដើម Phkay',
      mainNavAria: 'ម៉ឺនុយចម្បង',
      howItWorks: 'របៀបដំណើរការ',
      api: 'API',
      faq: 'សំណួរ',
      getStarted: 'ចាប់ផ្តើម',
      openMenu: 'បើកម៉ឺនុយ',
      closeMenu: 'បិទម៉ឺនុយ',
    },
    hero: {
      headlineLine1: 'វិធីបង្កើតជាច្រើន',
      headlinePrefix: 'នៅលើ',
      headlineAccent: 'កូនសោតែមួយ',
      description:
        'ប្រើម៉ូឌែល AI ឈានមុខដោយកូនសោតែមួយ។ កំណត់ដែនប្រើប្រាស់ តាមដានរាល់ថ្លៃដើម និងបន្តដំណើរការពេលអ្នកផ្តល់សេវាមានបញ្ហា។',
      viewApi: 'មើល API',
      providersAria: 'អ្នកផ្តល់សេវាម៉ូឌែល AI',
    },
    agentic: {
      sectionAria: 'ភ្នាក់ងារនៅលើ Phkay',
      titleLine1: 'បង្កើតភ្នាក់ងារ AI',
      titlePrefix: 'លើ',
      titleAccent: 'ច្រកតែមួយ។',
      rows: {
        models: {
          title: 'ម៉ូឌែលត្រឹមត្រូវសម្រាប់ជំហាននីមួយៗ',
          body: 'រៀបផែនការដោយម៉ូឌែលមួយ និងពិនិត្យដោយម៉ូឌែលមួយទៀត។ ភ្នាក់ងាររបស់អ្នកប្រើកូនសោដដែល។',
        },
        guards: {
          title: 'ទប់ស្កាត់ការចំណាយលើស មុនពេលវាកើតឡើង',
          body: 'បើក ឬបិទដែនកំណត់ ដើម្បីមើលថា Phkay ទប់ស្កាត់សំណើណាខ្លះ។',
        },
        audit: {
          title: 'តាមដានរាល់សំណើ មិនមែនមាតិកា',
          body: 'មើលផ្លូវ ពេលវេលា តូខឹន និងថ្លៃដើមនៃការព្យាយាមនីមួយៗ។ Prompt និងចម្លើយមិនត្រូវបានកត់ត្រាទេ។',
        },
      },
    },
    requestPath: {
      title: 'រាល់សំណើដើរតាមផ្លូវច្បាស់លាស់តែមួយ',
      description: 'Phkay ពិនិត្យសិទ្ធិ ដែនកំណត់ និងថវិកា មុនពេលសំណើទៅដល់ម៉ូឌែល។',
      boardAria: 'ផ្លូវសំណើ',
      checks: [
        {
          name: 'សិទ្ធិកូនសោ',
          short: 'សិទ្ធិកូនសោ',
          sub: 'កន្លែងការងារ',
          detail: 'កូនសោនៅដំណើរការ និងជារបស់កន្លែងការងារ។',
        },
        {
          name: 'ម៉ូឌែលអនុញ្ញាត',
          short: 'ម៉ូឌែល',
          sub: 'បញ្ជីកូនសោ',
          detail: 'កូនសោអាចប្រើម៉ូឌែលនេះ។',
        },
        {
          name: 'ដែនកំណត់អត្រា',
          short: 'អត្រា',
          sub: 'RPM · TPM',
          detail: 'ចំនួនសំណើ និងតូខឹនស្ថិតក្នុងដែនកំណត់។',
        },
        {
          name: 'ថវិកា',
          short: 'ថវិកា',
          sub: 'កក់ថ្លៃជាមុន',
          detail: 'ថ្លៃប៉ាន់ស្មានស្ថិតក្នុងថវិកា ហើយត្រូវបានកក់ទុក។',
        },
      ],
      runs: {
        'billing-sync': 'សមកាលកម្មវិក្កយបត្រ',
        'privacy-check': 'ពិនិត្យឯកជនភាព',
        'search-rerank': 'តម្រៀបលទ្ធផលស្វែងរក',
      },
    },
    modelMap: {
      boardAria: 'ម៉ូឌែលតាមជំហានភ្នាក់ងារ',
      routes: {
        planner: { name: 'ផែនការ', task: 'បំបែកសំណើជាជំហានៗ។' },
        tools: { name: 'ឧបករណ៍', task: 'ជ្រើសរើសឧបករណ៍ និងរៀបចំទិន្នន័យបញ្ចូល។' },
        context: { name: 'បរិបទ', task: 'អានឯកសារដែលសំខាន់។' },
        reviewer: { name: 'ពិនិត្យ', task: 'ពិនិត្យចម្លើយ មុនពេលអ្នកឃើញ។' },
      },
    },
    preflight: {
      panelAria: 'ការបង្ហាញដែនកំណត់',
      guards: {
        allow: 'ម៉ូឌែលអនុញ្ញាត',
        cap: 'ថវិកា $1.00 ក្នុងមួយថ្ងៃ',
        rate: '60 សំណើក្នុងមួយនាទី',
      },
      estimatedHold: 'ថ្លៃប៉ាន់ស្មាន',
      noBudget: 'មិនបានកំណត់ថវិកា',
      overBudget: (amount: string) => `លើសថវិកា $${amount}`,
      remaining: (amount: string) => `នៅសល់ $${amount}`,
      verdicts: {
        allowedTitle: 'សំណើត្រូវបានអនុញ្ញាត',
        blockedTitle: 'សំណើត្រូវបានទប់ស្កាត់',
        withinBudget: 'ថ្លៃប៉ាន់ស្មាន $0.31 ស្ថិតក្នុងថវិកា $1.00។',
        noBudget: 'មិនបានកំណត់ថវិកា ដូច្នេះ $0.31 ត្រូវបានកក់ពីឥណទានរបស់អ្នក។',
        unlistedBlocked: (model: string) => `កូនសោនេះមិនអាចប្រើ ${model} បានទេ។`,
        unlistedAllowed: 'បញ្ជីម៉ូឌែលត្រូវបានបិទ ដូច្នេះកូនសោនេះអាចប្រើម៉ូឌែលណាក៏បាន។',
        runawayBlocked: 'ថ្លៃប៉ាន់ស្មាន $4.20 លើសថវិកា $1.00។',
        runawayAllowed: 'មិនបានកំណត់ថវិកា ដូច្នេះ $4.20 ត្រូវបានកក់ពីឥណទានរបស់អ្នក។',
        burstBlocked: 'កូនសោនេះបានផ្ញើ 60 សំណើរួចហើយក្នុងនាទីនេះ។',
        burstAllowed: 'ដែនកំណត់អត្រាត្រូវបានបិទ ដូច្នេះសំណើបន្តទៅមុខ។',
        note: 'កត់ត្រាដោយគ្មានមាតិកា',
      },
    },
    requestTrace: {
      figureAria: 'ឧទាហរណ៍នៃការតាមដានសំណើ',
      stages: ['ការពិនិត្យ', 'អ្នកផ្តល់ទីមួយ', 'អ្នកផ្តល់បន្ទាប់', 'ចម្លើយ'],
      tokensLabel: 'តូខឹន',
      checks: {
        apiKey: 'កូនសោ API',
        budget: 'ថវិកា',
        scope: 'កន្លែងការងារ',
      },
      held: (amount: string) => `កក់ ${amount}`,
      firstTry: {
        held: 'បានកក់ថ្លៃ',
        sent: 'បានផ្ញើសំណើ',
        busy: 'អ្នកផ្តល់សេវារវល់',
      },
      fallback: {
        retry: 'កំពុងសាកមួយបន្ទាប់',
        newHold: 'បានកក់ថ្លៃថ្មី',
        connected: 'បានភ្ជាប់',
      },
      input: (count: number) => `បញ្ចូល ${count}`,
      output: (count: number) => `បញ្ចេញ ${count}`,
      delivered: 'បានផ្តល់ចម្លើយ',
    },
    apiLanes: {
      title: 'រក្សាទម្រង់ API ដែលអ្នកប្រើ។',
      description: 'គ្រាន់តែប្តូរ base URL និងកូនសោ។ ទម្រង់សំណើរបស់អ្នកនៅដដែល។',
      endpointsAria: 'ទម្រង់ API',
      copyAria: 'ចម្លងឧទាហរណ៍ curl',
      copy: 'ចម្លង',
      copied: 'បានចម្លង',
      copyBlocked: 'មិនអាចចម្លងបានទេ។ សូមជ្រើសរើសអត្ថបទ។',
      note: 'ប្រើកូនសោរបស់អ្នក និងម៉ូឌែលពីកន្លែងការងាររបស់អ្នក។',
      laneSubtitle: 'JSON និង streaming',
      lanes: {
        chat: 'OpenAI Chat',
        responses: 'OpenAI Responses',
        anthropic: 'Anthropic Messages',
        gemini: 'Google Gemini',
      },
    },
    usage: {
      title: 'គ្រប់គ្រងការប្រើប្រាស់។ ដឹងពីអ្វីដែលត្រូវបានកត់ត្រា។',
      description: 'អ្វីដែល Phkay កំណត់ គិតថ្លៃ និងរក្សាទុក។',
      cards: [
        {
          title: 'ដែនកំណត់មកមុន',
          body: 'កំណត់ថវិកា អត្រា និងម៉ូឌែលអនុញ្ញាត។ Phkay ពិនិត្យវាមុនរាល់សំណើ។',
        },
        {
          title: 'គណនីមួយ អ្នកផ្តល់សេវាច្រើន',
          body: 'អ្នកមិនត្រូវការកូនសោរបស់អ្នកផ្តល់សេវាទេ។ សំណើប្រើឥណទានកន្លែងការងាររបស់អ្នក ហើយលក្ខខណ្ឌអ្នកផ្តល់សេវានៅតែអនុវត្ត។',
        },
        {
          title: 'Zero Data Retention',
          body: 'Prompt ចម្លើយ និងឯកសារមិនត្រូវបានសរសេរទៅក្នុងឌីសទេ។ Metadata នៃសំណើត្រូវបានរក្សាទុក 30 ថ្ងៃ។',
        },
        {
          title: 'បង់តាមការប្រើប្រាស់ពិត',
          body: 'Phkay កក់ថ្លៃប៉ាន់ស្មាន រួចគិតថ្លៃតាមការប្រើប្រាស់ដែលអ្នកផ្តល់សេវារាយការណ៍។',
        },
      ],
      faqTitle: 'សំណួរទូទៅ',
      faqs: [
        {
          id: 'what-is-phkay',
          question: 'តើ Phkay ជាអ្វី?',
          answer:
            'Phkay គឺជាច្រកចូល AI និងវេទិកាភ្នាក់ងារ។ API តែមួយផ្តល់ម៉ូឌែល AI ជាច្រើនដល់អ្នកអភិវឌ្ឍន៍ និងអាជីវកម្ម ជាមួយដែនកំណត់ និងការតាមដានថ្លៃដើម។',
        },
        {
          id: 'who-is-phkay-for',
          question: 'តើ Phkay សម្រាប់នរណា?',
          answer:
            'អ្នកអភិវឌ្ឍន៍ និងក្រុមការងារដែលចង់ប្រើម៉ូឌែល AI ជាច្រើន ដោយមិនចាំបាច់មានគណនីជាមួយអ្នកផ្តល់សេវានីមួយៗ។',
        },
        {
          id: 'how-routing-works',
          question: 'តើមានអ្វីកើតឡើង ពេលអ្នកផ្តល់សេវាមានបញ្ហា?',
          answer:
            'ម៉ូឌែលមួយអាចមានអ្នកផ្តល់សេវាលើសពីមួយ។ បើមួយមានបញ្ហាមុនពេលចម្លើយចាប់ផ្តើម Phkay អាចសាកអ្នកផ្តល់សេវាបន្ទាប់។',
        },
        {
          id: 'early-access',
          question: 'តើខ្ញុំអាចចូលប្រើដោយរបៀបណា?',
          answer:
            'ប្រើទម្រង់ ឬប៊ូតុងនៅលើទំព័រនេះ។ សម្រាប់ភាពជាដៃគូ សូមសរសេរមក hi@phkayai.com។',
        },
        {
          id: 'name-meaning',
          question: 'តើ Phkay មានន័យដូចម្តេច?',
          answer:
            'Phkay មកពីពាក្យខ្មែរ «ផ្កាយ»។ យើងមកពីកម្ពុជា ហើយបង្កើតសម្រាប់ក្រុមការងារនៅគ្រប់ទីកន្លែង។',
        },
      ],
    },
    footer: {
      closingTitle: 'ចាប់ផ្តើមបង្កើតជាមួយ Phkay។',
      navAria: 'ម៉ឺនុយចុងក្រោយ',
      comingSoon: 'Phkay នឹងបើកឆាប់ៗនេះ។ ចូលរួមបញ្ជីប្រើប្រាស់មុន។',
      registerCopy: 'បង្កើតកន្លែងការងារ និងទទួលកូនសោ API របស់អ្នក។',
      platform: 'វេទិកា',
      resources: 'ធនធាន',
      howItWorks: 'របៀបដំណើរការ',
      agents: 'ភ្នាក់ងារ',
      usageAndData: 'ការប្រើប្រាស់ និងទិន្នន័យ',
      apiFormats: 'ទម្រង់ API',
      faq: 'សំណួរទូទៅ',
      terms: 'លក្ខខណ្ឌ',
      privacy: 'ឯកជនភាព',
      acceptableUse: 'គោលការណ៍ប្រើប្រាស់',
      contact: 'ទំនាក់ទំនង',
      legalAria: 'ឯកសារច្បាប់',
    },
    earlyAccess: {
      inputLabel: 'អ៊ីមែលការងារ',
      placeholder: 'name@company.com',
      submitButton: 'ស្នើសុំប្រើមុន',
      submitting: 'កំពុងផ្ញើ…',
      confirmedTitle: 'អ្នកមានឈ្មោះក្នុងបញ្ជីប្រើប្រាស់មុនហើយ។',
      useAnother: 'ប្រើអ៊ីមែលផ្សេង',
      errorEmpty: 'សូមបញ្ចូលអ៊ីមែលរបស់អ្នក។',
      errorInvalid: 'សូមបញ្ចូលអ៊ីមែលត្រឹមត្រូវ ដូចជា name@company.com។',
      errorFailed: 'មិនអាចរក្សាទុកអ៊ីមែលបានទេ។ សូមព្យាយាមម្តងទៀត ឬសរសេរមក hi@phkayai.com។',
      privacyNote: 'យើងផ្ញើអ៊ីមែលតែអំពីការប្រើប្រាស់មុនប៉ុណ្ណោះ។',
      privacyLink: 'គោលការណ៍ឯកជនភាព',
    },
    seo: {
      homeTitle: 'Phkay | ច្រកចូល AI និងវេទិកាភ្នាក់ងារ',
      homeDescription:
        'API តែមួយសម្រាប់ម៉ូឌែល AI ឈានមុខ ជាមួយដែនកំណត់ ការតាមដានថ្លៃដើម និងអ្នកផ្តល់សេវាបម្រុង។',
      ogAlt: 'Phkay៖ One API. More ways to build.',
    },
  },
};

/** The page text for crawlers and AI agents, built from the same copy the page shows. */
export function contentSections(copy: SiteCopy): readonly ContentSectionCopy[] {
  const { requestPath, agentic, apiLanes, usage } = copy;
  return [
    {
      id: 'request-path',
      title: requestPath.title,
      paragraphs: [requestPath.description],
      items: requestPath.checks.map((check) => ({ title: check.name, body: check.detail })),
    },
    {
      id: 'about',
      title: `${agentic.titleLine1} ${agentic.titlePrefix}${agentic.titleAccent}`,
      paragraphs: [],
      items: [agentic.rows.models, agentic.rows.guards, agentic.rows.audit],
    },
    {
      id: 'apis',
      title: apiLanes.title,
      paragraphs: [apiLanes.description],
      items: Object.values(apiLanes.lanes).map((title) => ({ title, body: apiLanes.laneSubtitle })),
    },
    {
      id: 'usage',
      title: usage.title,
      paragraphs: [usage.description],
      items: usage.cards,
    },
  ];
}
