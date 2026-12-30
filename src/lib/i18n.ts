export type Locale = 'en' | 'km';

interface UsageCardCopy {
  /** The newline separates the two display lines in each language. */
  title: string;
  highlight: string;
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
  items?: readonly { title: string; body: string }[];
}

export interface SiteCopy {
  localeLabel: string;
  switchLanguageAria: string;
  nav: {
    homeAria: string;
    mainNavAria: string;
    models: string;
    api: string;
    signIn: string;
    getStarted: string;
    comingSoon: string;
  };
  hero: {
    headlineLine1: string;
    headlinePrefix: string;
    headlineAccent: string;
    description: string;
    readApiDocs: string;
    providersAria: string;
  };
  agentic: {
    sectionAria: string;
    titleLine1: string;
    titlePrefix: string;
    titleAccent: string;
    rows: {
      models: { title: string; body: string };
      guards: { title: string; body: string };
      audit: { title: string; body: string };
    };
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
    runs: Record<string, { name: string; status: string }>;
  };
  modelMap: {
    boardAria: string;
    routes: Record<
      'planner' | 'router' | 'context' | 'failover',
      { name: string; task: string }
    >;
  };
  preflight: {
    panelAria: string;
    guards: {
      allow: string;
      cap: string;
      sandbox: string;
      logs: string;
    };
    estimatedHold: string;
    noRunCap: string;
    overCap: (amount: string) => string;
    remaining: (amount: string) => string;
    verdicts: {
      clearedTitle: string;
      blockedTitle: string;
      researchWithCap: string;
      researchNoCap: string;
      unlistedBlocked: (model: string) => string;
      unlistedCleared: string;
      runawayBlocked: string;
      runawayCleared: string;
      toolBlocked: string;
      toolCleared: string;
      capLogged: string;
      decisionLogged: string;
      payloadDiscarded: string;
      payloadKept: string;
    };
  };
  agentTrace: {
    figureAria: string;
    stages: readonly string[];
    tokensLabel: string;
    stepValues: Record<string, { budgetHold?: string; matchedFiles?: string }>;
    checks: {
      apiKey: string;
      budget: string;
      accessScope: string;
    };
    planActions: {
      analyze: string;
      selectRepo: string;
      prepare: string;
    };
    readOnlySandbox: string;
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
    lanes: Record<
      'chat' | 'responses' | 'anthropic',
      { title: string; subtitle: string }
    >;
  };
  usage: {
    title: string;
    description: string;
    cards: readonly UsageCardCopy[];
    faqAria: string;
    faqs: readonly FaqCopy[];
  };
  footer: {
    closingTitle: string;
    navAria: string;
    comingSoon: string;
    registerCopy: string;
    platform: string;
    resources: string;
    models: string;
    requestPath: string;
    usageAndData: string;
    apiDocs: string;
    commonQuestions: string;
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
    errorDuplicate: string;
    errorFailed: string;
    privacyNote: string;
    privacyLink: string;
  };
  content: {
    sections: readonly ContentSectionCopy[];
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    ogAlt: string;
    faqTitle: string;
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
      homeAria: 'Phkay home',
      mainNavAria: 'Main navigation',
      models: 'Models',
      api: 'API',
      signIn: 'Sign in',
      getStarted: 'Get started',
      comingSoon: 'Coming Soon',
    },
    hero: {
      headlineLine1: 'One API.',
      headlinePrefix: 'More ways ',
      headlineAccent: 'to build.',
      description:
        'Phkay connects teams and products to leading AI models through a single, reliable platform—optimizing speed, cost, and uptime as your business scales.',
      readApiDocs: 'Read API docs',
      providersAria: 'Featured AI providers',
    },
    agentic: {
      sectionAria: 'Agentic platform details',
      titleLine1: 'One agentic platform',
      titlePrefix: 'on one ',
      titleAccent: 'clean gateway.',
      rows: {
        models: {
          title: 'One gateway for multi-model agents',
          body: 'Choose an agent role to see which model handles the task and how Phkay routes it through one gateway.',
        },
        guards: {
          title: 'Enforce spend and scope before execution',
          body: 'Adjust the safeguards to see which requests Phkay blocks before calling a model.',
        },
        audit: {
          title: 'Audit every tool call without storing content',
          body: 'Track timing, tokens, and cost from the first access check to the final response. Under Zero Data Retention, prompts and answers stay out of every log and trace.',
        },
      },
    },
    requestPath: {
      title: 'Every request follows one clear path.',
      description:
        'Phkay checks key permissions, model access, rate limits and budget before routing a request to its model.',
      boardAria: 'Request path overview',
      checks: [
        {
          name: 'Key permissions',
          short: 'Key access',
          sub: 'Workspace policy',
          detail: 'Verify the key’s workspace permissions.',
        },
        {
          name: 'Allowed models',
          short: 'Models',
          sub: 'Key allowlist',
          detail: 'Check the model against the key’s allowlist.',
        },
        {
          name: 'Spend & rate caps',
          short: 'Rate limits',
          sub: 'Budget · RPM · TPM',
          detail: 'Check the request and token limits.',
        },
        {
          name: 'Budget check',
          short: 'Budget',
          sub: 'Pre-flight hold',
          detail: 'Reserve the estimated cost of the request.',
        },
      ],
      runs: {
        'billing-sync': { name: 'Billing sync', status: 'Running' },
        'privacy-check': { name: 'Privacy check', status: 'Done' },
        'search-rerank': { name: 'Search rerank', status: 'Running' },
      },
    },
    modelMap: {
      boardAria: 'Agent routes',
      routes: {
        planner: {
          name: 'Planner',
          task: 'Break the request into steps and choose the next action.',
        },
        router: {
          name: 'Tools',
          task: 'Choose an available tool and prepare its arguments.',
        },
        context: {
          name: 'Context',
          task: 'Read the repository and identify relevant files.',
        },
        failover: {
          name: 'Failover',
          task: 'Retry the request when the primary model is unavailable.',
        },
      },
    },
    preflight: {
      panelAria: 'Pre-flight simulator',
      guards: {
        allow: 'Model allowlist',
        cap: '$1.00 run cap',
        sandbox: 'Tool sandbox',
        logs: 'Zero Data Retention',
      },
      estimatedHold: 'Estimated hold',
      noRunCap: 'No run cap',
      overCap: (amount: string) => `$${amount} over cap`,
      remaining: (amount: string) => `$${amount} remaining`,
      verdicts: {
        clearedTitle: 'Cleared pre-flight',
        blockedTitle: 'Blocked pre-flight',
        researchWithCap:
          'Hold of $0.31 fits the $1.00 per-run cap — sandbox and allowlist checks passed.',
        researchNoCap:
          'No run cap set — hold of $0.31 applies with sandbox and allowlist checks passed.',
        unlistedBlocked: (model: string) =>
          `${model} is not on this key's model allowlist.`,
        unlistedCleared:
          'Model allowlist is off — the unlisted model routes unchecked.',
        runawayBlocked:
          'Estimated hold ($4.20) exceeds the $1.00 per-run budget cap.',
        runawayCleared:
          'Run cap is off — the $4.20 burst settles against workspace balance.',
        toolBlocked: 'Unscoped shell fails the active tool sandbox.',
        toolCleared:
          'Tool sandbox is off — the unscoped shell runs unguarded.',
        capLogged: 'Cap decision logged',
        decisionLogged: 'Decision logged',
        payloadDiscarded: 'content not stored',
        payloadKept: 'non-ZDR routes allowed',
      },
    },
    agentTrace: {
      figureAria: 'Agent execution trace',
      stages: [
        'Access gateway',
        'Planner agent',
        'Repository search',
        'Response agent',
      ],
      tokensLabel: 'tokens',
      stepValues: {
        'step-01': { budgetHold: '$0.12 reserved' },
        'step-03': { matchedFiles: '4 references indexed' },
      },
      checks: {
        apiKey: 'API key',
        budget: 'Budget',
        accessScope: 'Access scope',
      },
      planActions: {
        analyze: 'Analyze the request',
        selectRepo: 'Select the repository',
        prepare: 'Prepare',
      },
      readOnlySandbox: 'Read-only sandbox',
      input: (count: number) => `${count} input`,
      output: (count: number) => `${count} output`,
      delivered: 'Response delivered',
    },
    apiLanes: {
      title: 'Keep the API format you use.',
      description:
        'Phkay exposes native JSON and SSE lanes. It does not translate one provider protocol into another.',
      endpointsAria: 'Supported API endpoints',
      copyAria: 'Copy curl snippet',
      copy: 'Copy',
      copied: 'Copied',
      copyBlocked:
        'Couldn’t copy automatically. Select the text to copy it.',
      note: 'Replace the example values with your gateway URL, issued key and an available model. The model list is scoped to the key.',
      lanes: {
        chat: {
          title: 'OpenAI-compatible Chat',
          subtitle: 'JSON and server-sent events.',
        },
        responses: {
          title: 'OpenAI Responses',
          subtitle: 'JSON and server-sent events.',
        },
        anthropic: {
          title: 'Anthropic Messages',
          subtitle: 'JSON and server-sent events.',
        },
      },
    },
    usage: {
      title: 'Control usage. Know what is recorded.',
      description:
        'See how access, provider billing and request records work before you connect.',
      cards: [
        {
          title: 'Limits apply\nbefore dispatch',
          highlight: 'before',
          body: 'Set budgets, request and token rates, concurrency, and model allowlists at the levels your workspace needs.',
        },
        {
          title: 'One account for\nevery provider',
          highlight: 'every provider',
          body: 'Phkay connects to every provider through its own accounts, so you need no provider keys. Requests use your workspace credits; provider terms still apply.',
        },
        {
          title: 'Zero Data Retention\nfor request content',
          highlight: 'Zero Data Retention',
          body: 'Phkay never writes prompts, answers, files or debug bodies to disk. Records keep only metadata such as model, status, latency, tokens and cost. Raw metadata expires after 30 days.',
        },
        {
          title: 'Each attempt is\naccounted for',
          highlight: 'attempt',
          body: 'Phkay checks each request and places a hold before dispatch, then settles from valid provider-reported usage.',
        },
      ],
      faqAria: 'Common questions',
      faqs: [
        {
          id: 'convert',
          question: 'Does Phkay convert between API formats?',
          answer:
            'No. Each request uses its selected native lane and format.',
        },
        {
          id: 'prompt-privacy',
          question:
            'With Zero Data Retention, does the provider still receive my prompt?',
          answer:
            'Yes, the provider that serves the request receives it. Phkay stores no request content, and the Privacy Policy lists how long each provider keeps it.',
        },
      ],
    },
    footer: {
      closingTitle: 'Ready to connect your first model?',
      navAria: 'Footer',
      comingSoon: 'Phkay will be available soon.',
      registerCopy:
        'Create an account, set up a workspace, then issue a scoped key.',
      platform: 'Platform',
      resources: 'Resources',
      models: 'Models',
      requestPath: 'Request path',
      usageAndData: 'Usage and data',
      apiDocs: 'API documentation',
      commonQuestions: 'Common questions',
      terms: 'Terms',
      privacy: 'Privacy',
      acceptableUse: 'Acceptable use',
      contact: 'Contact',
      legalAria: 'Legal',
    },
    earlyAccess: {
      inputLabel: 'Work email address for Phkay early access',
      placeholder: 'you@company.com',
      submitButton: 'Get early access',
      submitting: 'Sending…',
      confirmedTitle: 'You are on the early access list.',
      useAnother: 'Use another email',
      errorEmpty: 'Enter your email address to request early access.',
      errorInvalid: 'Enter a valid email address (for example, name@company.com).',
      errorDuplicate: 'This email is already on the Phkay early access list.',
      errorFailed: 'We could not save your request. Please try again, or write to hi@phkayai.com.',
      privacyNote: 'We only use your email to contact you about early access.',
      privacyLink: 'Privacy Policy',
    },
    content: {
      sections: [
        {
          id: 'request-path',
          title: 'Every request follows one clear path.',
          paragraphs: [
            'Phkay checks key permissions, model access, rate limits and budget before routing a request to its model.',
          ],
          items: [
            {
              title: 'Key permissions',
              body: 'Verify the key’s workspace permissions.',
            },
            {
              title: 'Allowed models',
              body: 'Check the model against the key’s allowlist.',
            },
            {
              title: 'Spend & rate caps',
              body: 'Check the request and token limits.',
            },
            {
              title: 'Budget check',
              body: 'Reserve the estimated cost of the request.',
            },
          ],
        },
        {
          id: 'about',
          title: 'One agentic platform on one clean gateway.',
          paragraphs: [
            'Choose an agent role to see which model handles the task and how Phkay routes it through one gateway.',
          ],
          items: [
            {
              title: 'One gateway for multi-model agents',
              body: 'Route planner, tool, context and failover roles through one gateway.',
            },
            {
              title: 'Enforce spend and scope before execution',
              body: 'Adjust the safeguards to see which requests Phkay blocks before calling a model.',
            },
            {
              title: 'Audit every tool call without storing content',
              body: 'Track timing, tokens, and cost from the first access check to the final response. Under Zero Data Retention, prompts and answers stay out of every log and trace.',
            },
          ],
        },
        {
          id: 'apis',
          title: 'Keep the API format you use.',
          paragraphs: [
            'Phkay exposes native JSON and SSE lanes. It does not translate one provider protocol into another.',
          ],
          items: [
            {
              title: 'OpenAI-compatible Chat',
              body: 'POST /v1/chat/completions · JSON and server-sent events.',
            },
            {
              title: 'OpenAI Responses',
              body: 'POST /v1/responses · JSON and server-sent events.',
            },
            {
              title: 'Anthropic Messages',
              body: 'POST /v1/messages · JSON and server-sent events.',
            },
          ],
        },
        {
          id: 'usage',
          title: 'Control usage. Know what is recorded.',
          paragraphs: [
            'See how access, provider billing and request records work before you connect.',
          ],
          items: [
            {
              title: 'Limits apply before dispatch',
              body: 'Set budgets, request and token rates, concurrency, and model allowlists at the levels your workspace needs.',
            },
            {
              title: 'One account for every provider',
              body: 'Phkay connects to every provider through its own accounts, so you need no provider keys. Requests use your workspace credits; provider terms still apply.',
            },
            {
              title: 'Zero Data Retention for request content',
              body: 'Phkay never writes prompts, answers, files or debug bodies to disk. Records keep only metadata such as model, status, latency, tokens and cost. Raw metadata expires after 30 days.',
            },
            {
              title: 'Each attempt is accounted for',
              body: 'Phkay checks each request and places a hold before dispatch, then settles from valid provider-reported usage.',
            },
          ],
        },
      ],
    },
    seo: {
      homeTitle: 'Phkay | AI Gateway & Agent Platform',
      homeDescription:
        'Phkay gives teams one clear place to connect AI models, manage access, and understand usage.',
      ogAlt: 'Phkay — One API. More ways to build.',
      faqTitle: 'Frequently asked questions',
    },
  },
  km: {
    localeLabel: 'ខ្មែរ',
    switchLanguageAria: 'ប្តូរភាសាទៅជាភាសាអង់គ្លេស',
    nav: {
      homeAria: 'ទំព័រដើម Phkay',
      mainNavAria: 'ម៉ឺនុយចម្បង',
      models: 'ម៉ូដែល',
      api: 'API',
      signIn: 'ចូលប្រើ',
      getStarted: 'ចាប់ផ្តើម',
      comingSoon: 'នឹងមកដល់ឆាប់ៗ',
    },
    hero: {
      headlineLine1: 'API តែមួយ',
      headlinePrefix: 'វិធីច្រើនទៀត ',
      headlineAccent: 'ដើម្បីបង្កើត',
      description:
        'Phkay ភ្ជាប់ក្រុមការងារ និងផលិតផលទៅម៉ូដែល AI ឈានមុខតាមរយៈវេទិកាតែមួយដ៏គួរឱ្យទុកចិត្ត—បង្កើនល្បឿន សន្សំថ្លៃដើម និងធានាស្ថិរភាពពេលអាជីវកម្មរីកចម្រើន។',
      readApiDocs: 'អានឯកសារ API',
      providersAria: 'អ្នកផ្តល់សេវា AI លេចធ្លោ',
    },
    agentic: {
      sectionAria: 'ព័ត៌មានលម្អិតវេទិកា Agentic',
      titleLine1: 'វេទិកា Agentic តែមួយ',
      titlePrefix: 'លើ',
      titleAccent: 'ច្រកចូលស្អាត។',
      rows: {
        models: {
          title: 'ច្រកចូលតែមួយសម្រាប់ភ្នាក់ងារ multi-model',
          body: 'ជ្រើសរើសតួនាទីភ្នាក់ងារ ដើម្បីមើលថាម៉ូដែលណាដោះស្រាយការងារ និងរបៀបដែល Phkay បញ្ជូនវាតាមច្រកចូលតែមួយ។',
        },
        guards: {
          title: 'អនុវត្តកំណត់ចំណាយ និងវិសាលភាពមុនពេលដំណើរការ',
          body: 'កែសម្រួលវិធានការពារ ដើម្បីមើលថាសំណើណាដែល Phkay ទប់ស្កាត់មុនពេលហៅម៉ូដែល។',
        },
        audit: {
          title: 'តាមដានរាល់ការហៅឧបករណ៍ ដោយមិនរក្សាទុកមាតិកា',
          body: 'តាមដានពេលវេលា តូខឹន និងថ្លៃដើមចាប់ពីការត្រួតពិនិត្យសិទ្ធិដំបូងរហូតដល់ចម្លើយចុងក្រោយ។ ក្រោម Zero Data Retention prompt និងចម្លើយមិនត្រូវបានរក្សាទុកក្នុងកំណត់ហេតុ ឬការតាមដានណាមួយទេ។',
        },
      },
    },
    requestPath: {
      title: 'រាល់សំណើដើរតាមផ្លូវច្បាស់លាស់តែមួយ',
      description:
        'Phkay ពិនិត្យសិទ្ធិកូនសោ ការចូលប្រើម៉ូដែល ដែនកំណត់អត្រា និងថវិកា មុនពេលបញ្ជូនសំណើទៅម៉ូដែលរបស់វា។',
      boardAria: 'ទិដ្ឋភាពផ្លូវសំណើ',
      checks: [
        {
          name: 'សិទ្ធិកូនសោ',
          short: 'សិទ្ធិចូល',
          sub: 'គោលនយោបាយកន្លែងការងារ',
          detail: 'ផ្ទៀងផ្ទាត់សិទ្ធិកូនសោក្នុងកន្លែងការងារ។',
        },
        {
          name: 'ម៉ូដែលអនុញ្ញាត',
          short: 'ម៉ូដែល',
          sub: 'បញ្ជីអនុញ្ញាតកូនសោ',
          detail: 'ពិនិត្យម៉ូដែលធៀបនឹងបញ្ជីអនុញ្ញាតរបស់កូនសោ។',
        },
        {
          name: 'កំណត់ចំណាយ និងអត្រា',
          short: 'ដែនកំណត់អត្រា',
          sub: 'ថវិកា · RPM · TPM',
          detail: 'ពិនិត្យដែនកំណត់សំណើ និងតូខឹន។',
        },
        {
          name: 'ពិនិត្យថវិកា',
          short: 'ថវិកា',
          sub: 'ការកក់ទុកមុនដំណើរការ',
          detail: 'កក់ទុកថ្លៃដើមប៉ាន់ស្មាននៃសំណើ។',
        },
      ],
      runs: {
        'billing-sync': {
          name: 'ធ្វើសមកាលកម្មវិក័យប័ត្រ',
          status: 'កំពុងដំណើរការ',
        },
        'privacy-check': {
          name: 'ពិនិត្យឯកជនភាព',
          status: 'រួចរាល់',
        },
        'search-rerank': {
          name: 'រៀបចំលទ្ធផលស្វែងរកឡើងវិញ',
          status: 'កំពុងដំណើរការ',
        },
      },
    },
    modelMap: {
      boardAria: 'ផ្លូវភ្នាក់ងារ',
      routes: {
        planner: {
          name: 'អ្នករៀបចំផែនការ',
          task: 'បំបែកសំណើជាជំហានៗ និងជ្រើសរើសសកម្មភាពបន្ទាប់។',
        },
        router: {
          name: 'ឧបករណ៍',
          task: 'ជ្រើសរើសឧបករណ៍ដែលអាចប្រើបាន និងរៀបចំអាគុយម៉ង់របស់វា។',
        },
        context: {
          name: 'បរិបទ',
          task: 'អានឃ្លាំងកូដ និងកំណត់ឯកសារពាក់ព័ន្ធ។',
        },
        failover: {
          name: 'បម្រុង',
          task: 'ព្យាយាមសំណើឡើងវិញ នៅពេលម៉ូដែលចម្បងមិនអាចប្រើបាន។',
        },
      },
    },
    preflight: {
      panelAria: 'កម្មវិធីក្លែងធ្វើមុនដំណើរការ',
      guards: {
        allow: 'បញ្ជីម៉ូដែលអនុញ្ញាត',
        cap: 'កំណត់ចំណាយ $1.00',
        sandbox: 'ប្រអប់ខ្សាច់ឧបករណ៍',
        logs: 'Zero Data Retention',
      },
      estimatedHold: 'ការកក់ទុកប៉ាន់ស្មាន',
      noRunCap: 'គ្មានកំណត់ចំណាយ',
      overCap: (amount: string) => `$${amount} លើសកំណត់`,
      remaining: (amount: string) => `នៅសល់ $${amount}`,
      verdicts: {
        clearedTitle: 'ឆ្លងការត្រួតពិនិត្យមុនដំណើរការ',
        blockedTitle: 'ត្រូវបានទប់ស្កាត់មុនដំណើរការ',
        researchWithCap:
          'ការកក់ $0.31 សមនឹងកំណត់ $1.00 ក្នុងមួយដំណើរការ — ការពិនិត្យប្រអប់ខ្សាច់ និងបញ្ជីអនុញ្ញាតបានជាប់។',
        researchNoCap:
          'គ្មានកំណត់ចំណាយ — ការកក់ $0.31 ត្រូវបានអនុវត្ត ជាមួយការពិនិត្យប្រអប់ខ្សាច់ និងបញ្ជីអនុញ្ញាតដែលបានជាប់។',
        unlistedBlocked: (model: string) =>
          `${model} មិនមានក្នុងបញ្ជីម៉ូដែលអនុញ្ញាតរបស់កូនសោនេះទេ។`,
        unlistedCleared:
          'បញ្ជីម៉ូដែលអនុញ្ញាតត្រូវបានបិទ — ម៉ូដែលក្រៅបញ្ជីត្រូវបានបញ្ជូនដោយគ្មានការត្រួតពិនិត្យ។',
        runawayBlocked:
          'ការកក់ប៉ាន់ស្មាន ($4.20) លើសពីកំណត់ថវិកា $1.00 ក្នុងមួយដំណើរការ។',
        runawayCleared:
          'កំណត់ចំណាយត្រូវបានបិទ — ការផ្ទុះ $4.20 ត្រូវបានទូទាត់ពីសមតុល្យកន្លែងការងារ។',
        toolBlocked:
          'shell ដែលគ្មានវិសាលភាពមិនឆ្លងកាត់ប្រអប់ខ្សាច់ឧបករណ៍ដែលកំពុងដំណើរការទេ។',
        toolCleared:
          'ប្រអប់ខ្សាច់ឧបករណ៍ត្រូវបានបិទ — shell គ្មានវិសាលភាពដំណើរការដោយគ្មានការការពារ។',
        capLogged: 'បានកត់ត្រាការសម្រេចកំណត់ចំណាយ',
        decisionLogged: 'បានកត់ត្រាការសម្រេច',
        payloadDiscarded: 'មិនរក្សាទុកមាតិកា',
        payloadKept: 'អនុញ្ញាតផ្លូវដែលមិនមែន ZDR',
      },
    },
    agentTrace: {
      figureAria: 'កំណត់ត្រាប្រតិបត្តិការភ្នាក់ងារ',
      stages: [
        'ច្រកចូលត្រួតពិនិត្យសិទ្ធិ',
        'ភ្នាក់ងាររៀបចំផែនការ',
        'ស្វែងរកឃ្លាំងកូដ',
        'ភ្នាក់ងារឆ្លើយតប',
      ],
      tokensLabel: 'តូខឹន',
      stepValues: {
        'step-01': { budgetHold: 'បានកក់ទុក $0.12' },
        'step-03': { matchedFiles: 'បាន Index ឯកសារយោង 4' },
      },
      checks: {
        apiKey: 'សោ API',
        budget: 'ថវិកា',
        accessScope: 'វិសាលភាពចូលប្រើ',
      },
      planActions: {
        analyze: 'វិភាគសំណើ',
        selectRepo: 'ជ្រើសរើសឃ្លាំងកូដ',
        prepare: 'រៀបចំ',
      },
      readOnlySandbox: 'ប្រអប់ខ្សាច់អានបានតែប៉ុណ្ណោះ',
      input: (count: number) => `បញ្ចូល ${count}`,
      output: (count: number) => `បង្ហាញ ${count}`,
      delivered: 'បានផ្តល់ចម្លើយ',
    },
    apiLanes: {
      title: 'រក្សាទ្រង់ទ្រាយ API ដែលអ្នកប្រើ។',
      description:
        'Phkay ផ្តល់ផ្លូវ JSON និង SSE ដើម។ វាមិនបកប្រែពិធីការអ្នកផ្តល់សេវាមួយទៅជាមួយផ្សេងទៀតទេ។',
      endpointsAria: 'ចំណុចបញ្ចប់ API ដែលគាំទ្រ',
      copyAria: 'ចម្លងកូដ curl',
      copy: 'ចម្លង',
      copied: 'បានចម្លង',
      copyBlocked:
        'មិនអាចចម្លងដោយស្វ័យប្រវត្តិបានទេ។ សូមជ្រើសរើសអត្ថបទដើម្បីចម្លង។',
      note: 'ជំនួសតម្លៃឧទាហរណ៍ដោយ URL ច្រកចូលរបស់អ្នក កូនសោដែលបានចេញ និងម៉ូដែលដែលអាចប្រើបាន។ បញ្ជីម៉ូដែលត្រូវបានកំណត់តាមកូនសោ។',
      lanes: {
        chat: {
          title: 'Chat ដែលស៊ីគ្នានឹង OpenAI',
          subtitle: 'JSON និង server-sent events',
        },
        responses: {
          title: 'OpenAI Responses',
          subtitle: 'JSON និង server-sent events',
        },
        anthropic: {
          title: 'Anthropic Messages',
          subtitle: 'JSON និង server-sent events',
        },
      },
    },
    usage: {
      title: 'គ្រប់គ្រងការប្រើប្រាស់, ដឹងពីអ្វីដែលត្រូវបានកត់ត្រា',
      description:
        'មើលពីរបៀបដែលការចូលប្រើ វិក័យប័ត្រអ្នកផ្តល់សេវា និងកំណត់ត្រាសំណើដំណើរការ មុនពេលអ្នកភ្ជាប់។',
      cards: [
        {
          title: 'ដែនកំណត់ត្រូវបាន\nអនុវត្តមុនពេលបញ្ជូន',
          highlight: 'មុនពេល',
          body: 'កំណត់ថវិកា អត្រាសំណើ និងតូខឹន ចំនួនស្របគ្នា និងបញ្ជីម៉ូដែលអនុញ្ញាតតាមកម្រិតដែលកន្លែងការងាររបស់អ្នកត្រូវការ។',
        },
        {
          title: 'គណនីតែមួយសម្រាប់\nអ្នកផ្តល់សេវាទាំងអស់',
          highlight: 'អ្នកផ្តល់សេវាទាំងអស់',
          body: 'Phkay ភ្ជាប់ទៅអ្នកផ្តល់សេវាគ្រប់រូបតាមរយៈគណនីរបស់ខ្លួន ដូច្នេះអ្នកមិនត្រូវការកូនសោរបស់អ្នកផ្តល់សេវាទេ។ សំណើប្រើឥណទានកន្លែងការងាររបស់អ្នក ហើយលក្ខខណ្ឌអ្នកផ្តល់សេវានៅតែអនុវត្ត។',
        },
        {
          title: 'Zero Data Retention\nសម្រាប់មាតិកាសំណើ',
          highlight: 'Zero Data Retention',
          body: 'Phkay មិនដែលសរសេរ prompt ចម្លើយ ឯកសារ ឬមាតិកាកែកំហុស ទៅក្នុងឌីសទេ។ កំណត់ត្រារក្សាតែទិន្នន័យមេតា ដូចជាម៉ូដែល ស្ថានភាព ភាពយឺត តូខឹន និងថ្លៃដើម។ ទិន្នន័យមេតាឆៅផុតកំណត់ក្រោយ 30 ថ្ងៃ។',
        },
        {
          title: 'រាល់ការព្យាយាម\nមានគណនេយ្យ',
          highlight: 'ការព្យាយាម',
          body: 'Phkay ពិនិត្យរាល់សំណើ និងកក់ទុកមុនពេលបញ្ជូន បន្ទាប់មកទូទាត់តាមការប្រើប្រាស់ដែលអ្នកផ្តល់សេវារាយការណ៍ដែលមានសុពលភាព។',
        },
      ],
      faqAria: 'សំណួរទូទៅ',
      faqs: [
        {
          id: 'convert',
          question: 'តើ Phkay បម្លែងរវាងទ្រង់ទ្រាយ API ទេ?',
          answer:
            'ទេ។ សំណើនីមួយៗប្រើផ្លូវ និងទ្រង់ទ្រាយដើមដែលបានជ្រើសរើសរបស់វា។',
        },
        {
          id: 'prompt-privacy',
          question:
            'ជាមួយ Zero Data Retention តើអ្នកផ្តល់សេវានៅតែទទួល prompt របស់ខ្ញុំឬទេ?',
          answer:
            'ទទួល។ អ្នកផ្តល់សេវាដែលដំណើរការសំណើទទួលវា។ Phkay មិនរក្សាទុកមាតិកាសំណើទេ ហើយគោលការណ៍ឯកជនភាពបង្ហាញថាអ្នកផ្តល់សេវានីមួយៗរក្សាទុកវារយៈពេលប៉ុន្មាន។',
        },
      ],
    },
    footer: {
      closingTitle: 'ត្រៀមភ្ជាប់ម៉ូដែលដំបូងរបស់អ្នកហើយឬនៅ?',
      navAria: 'ម៉ឺនុយចុងក្រោយ',
      comingSoon: 'Phkay នឹងមានឆាប់ៗ។',
      registerCopy:
        'បង្កើតគណនី រៀបចំកន្លែងការងារ បន្ទាប់មកចេញកូនសោដែលមានវិសាលភាព។',
      platform: 'វេទិកា',
      resources: 'ធនធាន',
      models: 'ម៉ូដែល',
      requestPath: 'ផ្លូវសំណើ',
      usageAndData: 'ការប្រើប្រាស់ និងទិន្នន័យ',
      apiDocs: 'ឯកសារ API',
      commonQuestions: 'សំណួរទូទៅ',
      terms: 'លក្ខខណ្ឌ',
      privacy: 'ឯកជនភាព',
      acceptableUse: 'គោលការណ៍ប្រើប្រាស់',
      contact: 'ទំនាក់ទំនង',
      legalAria: 'ឯកសារច្បាប់',
    },
    earlyAccess: {
      inputLabel: 'អាសយដ្ឋានអ៊ីមែលសម្រាប់ស្នើសុំប្រើប្រាស់ Phkay មុនគេ',
      placeholder: 'name@company.com',
      submitButton: 'ស្នើសុំប្រើមុន',
      submitting: 'កំពុងផ្ញើ…',
      confirmedTitle: 'អ្នកបានចុះឈ្មោះក្នុងបញ្ជីប្រើប្រាស់មុនរួចរាល់ហើយ។',
      useAnother: 'ប្រើអ៊ីមែលផ្សេង',
      errorEmpty: 'សូមបញ្ចូលអ៊ីមែលរបស់អ្នក ដើម្បីស្នើសុំប្រើប្រាស់មុន។',
      errorInvalid: 'សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ (ឧ. name@company.com)។',
      errorDuplicate: 'អ៊ីមែលនេះមានក្នុងបញ្ជីស្នើសុំរបស់ Phkay រួចហើយ។',
      errorFailed: 'មិនអាចរក្សាទុកសំណើរបស់អ្នកបានទេ។ សូមព្យាយាមម្តងទៀត ឬសរសេរមក hi@phkayai.com។',
      privacyNote: 'យើងប្រើអ៊ីមែលរបស់អ្នក ដើម្បីទាក់ទងអំពីការប្រើប្រាស់មុនតែប៉ុណ្ណោះ។',
      privacyLink: 'គោលការណ៍ឯកជនភាព',
    },
    content: {
      sections: [
        {
          id: 'request-path',
          title: 'រាល់សំណើដើរតាមផ្លូវច្បាស់លាស់តែមួយ',
          paragraphs: [
            'Phkay ពិនិត្យសិទ្ធិកូនសោ ការចូលប្រើម៉ូដែល ដែនកំណត់អត្រា និងថវិកា មុនពេលបញ្ជូនសំណើទៅម៉ូដែលរបស់វា។',
          ],
          items: [
            {
              title: 'សិទ្ធិកូនសោ',
              body: 'ផ្ទៀងផ្ទាត់សិទ្ធិកូនសោក្នុងកន្លែងការងារ។',
            },
            {
              title: 'ម៉ូដែលអនុញ្ញាត',
              body: 'ពិនិត្យម៉ូដែលធៀបនឹងបញ្ជីអនុញ្ញាតរបស់កូនសោ។',
            },
            {
              title: 'កំណត់ចំណាយ និងអត្រា',
              body: 'ពិនិត្យដែនកំណត់សំណើ និងតូខឹន។',
            },
            {
              title: 'ពិនិត្យថវិកា',
              body: 'កក់ទុកថ្លៃដើមប៉ាន់ស្មាននៃសំណើ។',
            },
          ],
        },
        {
          id: 'about',
          title: 'វេទិកា Agentic តែមួយ លើច្រកចូលស្អាតតែមួយ។',
          paragraphs: [
            'ជ្រើសរើសតួនាទីភ្នាក់ងារ ដើម្បីមើលថាម៉ូដែលណាដោះស្រាយការងារ និងរបៀបដែល Phkay បញ្ជូនវាតាមច្រកចូលតែមួយ។',
          ],
          items: [
            {
              title: 'ច្រកចូលតែមួយសម្រាប់ភ្នាក់ងារ multi-model',
              body: 'បញ្ជូនតួនាទីរៀបចំផែនការ ឧបករណ៍ បរិបទ និងបម្រុង តាមច្រកចូលតែមួយ។',
            },
            {
              title: 'អនុវត្តកំណត់ចំណាយ និងវិសាលភាពមុនពេលដំណើរការ',
              body: 'កែសម្រួលវិធានការពារ ដើម្បីមើលថាសំណើណាដែល Phkay ទប់ស្កាត់មុនពេលហៅម៉ូដែល។',
            },
            {
              title: 'តាមដានរាល់ការហៅឧបករណ៍ ដោយមិនរក្សាទុកមាតិកា',
              body: 'តាមដានពេលវេលា តូខឹន និងថ្លៃដើមចាប់ពីការត្រួតពិនិត្យសិទ្ធិដំបូងរហូតដល់ចម្លើយចុងក្រោយ។ ក្រោម Zero Data Retention prompt និងចម្លើយមិនត្រូវបានរក្សាទុកក្នុងកំណត់ហេតុ ឬការតាមដានណាមួយទេ។',
            },
          ],
        },
        {
          id: 'apis',
          title: 'រក្សាទ្រង់ទ្រាយ API ដែលអ្នកប្រើ។',
          paragraphs: [
            'Phkay ផ្តល់ផ្លូវ JSON និង SSE ដើម។ វាមិនបកប្រែពិធីការអ្នកផ្តល់សេវាមួយទៅជាមួយផ្សេងទៀតទេ។',
          ],
          items: [
            {
              title: 'OpenAI-compatible Chat',
              body: 'POST /v1/chat/completions · JSON និង server-sent events។',
            },
            {
              title: 'OpenAI Responses',
              body: 'POST /v1/responses · JSON និង server-sent events។',
            },
            {
              title: 'Anthropic Messages',
              body: 'POST /v1/messages · JSON និង server-sent events។',
            },
          ],
        },
        {
          id: 'usage',
          title: 'គ្រប់គ្រងការប្រើប្រាស់, ដឹងពីអ្វីដែលត្រូវបានកត់ត្រា',
          paragraphs: [
            'មើលពីរបៀបដែលការចូលប្រើ វិក័យប័ត្រអ្នកផ្តល់សេវា និងកំណត់ត្រាសំណើដំណើរការ មុនពេលអ្នកភ្ជាប់។',
          ],
          items: [
            {
              title: 'ដែនកំណត់ត្រូវបានអនុវត្តមុនពេលបញ្ជូន',
              body: 'កំណត់ថវិកា អត្រាសំណើ និងតូខឹន ចំនួនស្របគ្នា និងបញ្ជីម៉ូដែលអនុញ្ញាតតាមកម្រិតដែលកន្លែងការងាររបស់អ្នកត្រូវការ។',
            },
            {
              title: 'គណនីតែមួយសម្រាប់អ្នកផ្តល់សេវាទាំងអស់',
              body: 'Phkay ភ្ជាប់ទៅអ្នកផ្តល់សេវាគ្រប់រូបតាមរយៈគណនីរបស់ខ្លួន ដូច្នេះអ្នកមិនត្រូវការកូនសោរបស់អ្នកផ្តល់សេវាទេ។ សំណើប្រើឥណទានកន្លែងការងាររបស់អ្នក ហើយលក្ខខណ្ឌអ្នកផ្តល់សេវានៅតែអនុវត្ត។',
            },
            {
              title: 'Zero Data Retention សម្រាប់មាតិកាសំណើ',
              body: 'Phkay មិនដែលសរសេរ prompt ចម្លើយ ឯកសារ ឬមាតិកាកែកំហុស ទៅក្នុងឌីសទេ។ កំណត់ត្រារក្សាតែទិន្នន័យមេតា ដូចជាម៉ូដែល ស្ថានភាព ភាពយឺត តូខឹន និងថ្លៃដើម។ ទិន្នន័យមេតាឆៅផុតកំណត់ក្រោយ 30 ថ្ងៃ។',
            },
            {
              title: 'រាល់ការព្យាយាមមានគណនេយ្យ',
              body: 'Phkay ពិនិត្យរាល់សំណើ និងកក់ទុកមុនពេលបញ្ជូន បន្ទាប់មកទូទាត់តាមការប្រើប្រាស់ដែលអ្នកផ្តល់សេវារាយការណ៍ដែលមានសុពលភាព។',
            },
          ],
        },
      ],
    },
    seo: {
      homeTitle: 'Phkay | ច្រកចូល AI និងវេទិកាភ្នាក់ងារ AI',
      homeDescription:
        'Phkay ផ្តល់ឱ្យក្រុមការងារនូវកន្លែងច្បាស់លាស់តែមួយ ដើម្បីភ្ជាប់ម៉ូដែល AI គ្រប់គ្រងការចូលប្រើ និងយល់ពីការប្រើប្រាស់។',
      ogAlt: 'Phkay — API តែមួយ។ វិធីច្រើនទៀតដើម្បីបង្កើត។',
      faqTitle: 'សំណួរដែលសួរញឹកញាប់',
    },
  },
};
