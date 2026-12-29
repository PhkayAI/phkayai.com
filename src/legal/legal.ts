// Terms of Service, Privacy Policy and Acceptable Use Policy for phkayai.com.
//
// DRAFT: not reviewed by a lawyer yet (Jira KAN-149). Every value in LEGAL_FACTS
// and every [[...]] marker in the text below must be filled before LEGAL_STATUS
// becomes 'published'. While the status is 'draft', the pages show a draft banner,
// are marked noindex, and stay out of the sitemap and llms.txt.

export type LegalStatus = 'draft' | 'published';

export const LEGAL_STATUS: LegalStatus = 'draft';

/** Facts the pages depend on. Decided in KAN-146 (company) and KAN-147 (data promises). */
export const LEGAL_FACTS = {
  updated: '[[date of publication]]',
  company: 'Phkay [[legal entity name once commercial registration is complete, KAN-146]]',
  registration: 'Phnom Penh, Cambodia [[registration number and full address once registered, KAN-146]]',
  contactEmail: 'hi@phkayai.com',
  privacyEmail: 'hi@phkayai.com',
  abuseEmail: 'hi@phkayai.com',
  refundRule: '[[refund rule for unused credits, KAN-147]]',
  requestRecordRetention: '30 days [[confirm, KAN-147]]',
  securityRetention: '180 days [[confirm, KAN-147]]',
  financialRetention: 'As long as Cambodian tax and accounting rules require [[confirm the years]]',
  launchProviders: 'OpenAI, Google, Anthropic, and Modal for the DeepSeek models Phkay runs [[confirm final launch list]]',
  hostingProviders: '[[hosting, database and email providers]]',
} as const;

export type LegalBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'table'; head: readonly string[]; rows: readonly (readonly string[])[] };

export interface LegalSection {
  id: string;
  title: string;
  blocks: readonly LegalBlock[];
}

export interface LegalDoc {
  slug: 'terms' | 'privacy' | 'acceptable-use';
  title: string;
  description: string;
  intro: string;
  sections: readonly LegalSection[];
}

const F = LEGAL_FACTS;
const p = (text: string): LegalBlock => ({ kind: 'p', text });
const list = (...items: string[]): LegalBlock => ({ kind: 'list', items });

export const TERMS: LegalDoc = {
  slug: 'terms',
  title: 'Terms of Service',
  description: 'The terms for using Phkay, the AI gateway and agent platform.',
  intro: `${F.company} ("Phkay", "we") runs Phkay at phkayai.com. By creating an account or using the Phkay API you accept these terms, the Acceptable Use Policy and the Privacy Policy.`,
  sections: [
    {
      id: 'service',
      title: 'The service',
      blocks: [
        p('Phkay is an API gateway. It sends your requests to AI models run by third-party providers or by us, and returns their answers. Phkay adds routing, spend limits, usage records and billing.'),
        p('Phkay does not create or check the content of model answers.'),
      ],
    },
    {
      id: 'account',
      title: 'Your account',
      blocks: [
        list(
          'Eligibility: you must be at least 18 and allowed to act for the business you sign up for.',
          'Accuracy: keep your details true and current. We may ask you to verify your identity or business before you top up or raise limits.',
          'Keys: protect your API keys; you are responsible for all use of them. Replace a leaked key at once and tell us about unauthorised use.',
        ),
      ],
    },
    {
      id: 'providers',
      title: 'Models and providers',
      blocks: [
        list(
          'Each request goes to the provider of the model you choose or that your route selects. That provider receives the request content and processes it under its own terms. The Privacy Policy lists how long each provider keeps it.',
          'When you use a provider through Phkay, you also agree to follow that provider\'s usage policies, listed in the Acceptable Use Policy.',
          'Phkay connects to each provider through its own accounts and pays the provider; you do not need an account or key with the provider, and you pay Phkay for usage. [[confirm resale rights with each provider, KAN-51]]',
          'Providers can change, limit or withdraw models. We may add or remove models and will give notice where we can.',
        ),
      ],
    },
    {
      id: 'credits',
      title: 'Credits, top-ups and fees',
      blocks: [
        list(
          'Phkay is prepaid. You buy credits in US dollars or riel, including by KHQR through CamBill.',
          'Before a request runs we may place a hold on your balance, then charge the usage the provider reports. Prices per model are shown in the console and can change; a change applies to requests made after it.',
          `Unused credits: ${F.refundRule}. Promotional credits have no cash value and can expire.`,
          'Taxes are added where the law requires.',
        ),
      ],
    },
    {
      id: 'content',
      title: 'Your content and outputs',
      blocks: [
        list(
          'You keep your rights in what you send (input) and, as between you and Phkay, in what models return (output). Provider terms may set further rules on outputs.',
          'You must have the right to send your input, including any personal data in it.',
          'Model output can be wrong, incomplete or offensive. Check it before you rely on it, especially for medical, legal, financial or safety decisions.',
          'We do not store your input or output (see Zero Data Retention in the Privacy Policy) and do not use it to train models. [[confirm, KAN-147]]',
        ),
      ],
    },
    {
      id: 'acceptable-use',
      title: 'Acceptable use',
      blocks: [
        p('Follow the Acceptable Use Policy. Do not resell raw access to Phkay, or try to probe, overload or bypass our limits and security.'),
      ],
    },
    {
      id: 'beta',
      title: 'Beta features',
      blocks: [p('Features marked beta or preview may change or stop without notice and have no uptime promise.')],
    },
    {
      id: 'termination',
      title: 'Suspension and termination',
      blocks: [
        p('You can stop using Phkay at any time. We may limit, suspend or close an account that breaks these terms, puts the service or others at risk, or that a provider or the law requires us to stop. Terms meant to last, such as liability and indemnity, continue to apply.'),
      ],
    },
    {
      id: 'liability',
      title: 'Disclaimer and liability',
      blocks: [
        p('Phkay is provided as is, without a promise that it will be uninterrupted or error-free, or that any model gives accurate output. As far as the law allows, our liability for any claim is limited to the fees you paid us in the three months before the claim arose, and we are not liable for indirect or consequential loss.'),
      ],
    },
    {
      id: 'indemnity',
      title: 'Indemnity',
      blocks: [
        p('You will cover third-party claims against us, and their reasonable costs, that arise from your input, your use of outputs, or your breach of these terms or the law, except to the extent we caused them.'),
      ],
    },
    {
      id: 'law',
      title: 'Governing law',
      blocks: [
        p('The laws of the Kingdom of Cambodia govern these terms, and its courts decide disputes. Rights that the law does not let you waive are unaffected. [[confirm once the company is registered, KAN-146]]'),
      ],
    },
    {
      id: 'changes',
      title: 'Changes and contact',
      blocks: [
        p(`We publish changes as a new version with a new date and ask you to accept material changes when you next sign in. Questions: ${F.contactEmail}. ${F.company}, ${F.registration}.`),
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  slug: 'privacy',
  title: 'Privacy Policy',
  description: 'How Phkay handles personal data.',
  intro: 'How Phkay handles personal data. We do not sell it. Under Zero Data Retention we do not store the content of your requests or model answers, and we do not use it to train models. [[confirm, KAN-147]]',
  sections: [
    {
      id: 'responsible',
      title: 'Who is responsible',
      blocks: [
        p(`${F.company} is responsible for account, billing, security and platform data. For personal data inside the requests you send, you decide what is sent and why; we process it only to deliver the request for you.`),
      ],
    },
    {
      id: 'what-we-keep',
      title: 'What we keep and how long',
      blocks: [
        {
          kind: 'table',
          head: ['What', 'Why', 'How long'],
          rows: [
            ['Early-access sign-up: your email address', 'Tell you when Phkay opens', 'Until you ask us to remove it, or 12 months after launch [[confirm]]'],
            ['Account: email, optional name, password hash or Google sign-in id, two-step secrets', 'Sign you in and protect your account', 'Account life'],
            ['Workspace: name, members, roles, limits, routing settings', 'Run your workspace', 'Account life'],
            ['API keys: a hash and the last 4 characters', 'Check requests', 'Until you delete the key'],
            ['Request records: time, workspace, API key id, model, route, status code, latency, tokens in and out, and cost. No request or answer content', 'Billing, limits and your usage dashboard', `Raw records ${F.requestRecordRetention}; daily totals for account life`],
            ['Billing: credit ledger, holds, top-ups, KHQR payment references from CamBill, invoices, balance', 'Take payment and keep financial records', F.financialRetention],
            ['Security history: sign-ins, failed attempts, key changes, rate-limit hits and blocked keys, with IP address and browser. No request content', 'Protect your account and investigate abuse', F.securityRetention],
            ['Support messages', 'Answer you', '[[retention period]]'],
          ],
        },
      ],
    },
    {
      id: 'why',
      title: 'Why we use it',
      blocks: [
        list(
          'To provide the service you asked for (contract).',
          'To keep it secure and prevent fraud and abuse (legitimate interest).',
          'To meet the law, such as keeping financial records (legal obligation).',
        ),
      ],
    },
    {
      id: 'zero-data-retention',
      title: 'Zero Data Retention',
      blocks: [
        p('Phkay does not write the content of your requests to disk. That covers:'),
        list(
          'prompts, messages, system instructions, tool calls and tool results;',
          'model answers, streamed or not;',
          'uploaded files and images;',
          'error logs, traces and debug logs, which hold no request or answer bodies and no headers that carry keys.',
        ),
        p('Content stays in our servers\' memory only while a request is in flight, and we do not cache it to disk. We do not use it to train models and do not pass it on for training.'),
        p('If you ask us to help debug a request, we see its content only after you turn on support access for a set time, which ends by itself. [[confirm how support access works, KAN-147]]'),
      ],
    },
    {
      id: 'provider-retention',
      title: 'Model providers and retention',
      blocks: [
        p('Phkay serves every model through its own provider accounts. Zero Data Retention holds end to end only where the provider that serves a request keeps no content either.'),
        list(
          'OpenAI: [[confirm zero data retention is approved on Phkay\'s account; without it, OpenAI may keep content for abuse monitoring]]',
          'Google Gemini: [[confirm the product and settings that turn off logging and caching]]',
          'Anthropic Claude: [[confirm zero data retention terms on Phkay\'s account]]',
          'DeepSeek, run by Phkay on Modal: [[confirm Modal keeps no request logs]]',
        ),
        p('A model route that cannot meet Zero Data Retention is labelled in the console, and a workspace that turns Zero Data Retention on cannot use it. [[confirm gateway behaviour, KAN-147]]'),
      ],
    },
    {
      id: 'recipients',
      title: 'Who receives data',
      blocks: [
        list(
          `Model providers that serve your requests: ${F.launchProviders}, for the request content while it is processed.`,
          'CamBill, run by Cubis, for KHQR top-ups: amount, reference and your account id.',
          `${F.hostingProviders}, to run the service and send account emails.`,
          'Google, when you choose "Continue with Google": your email address, name and account id.',
          'Authorities, where the law requires it.',
        ),
        p('These recipients may process data outside Cambodia.'),
      ],
    },
    {
      id: 'security',
      title: 'Security',
      blocks: [
        p('API keys are stored as hashes, secrets are encrypted, and sign-in attempts are limited. No system is perfectly secure: tell us at once if you suspect a problem. We will tell affected account holders about a data breach where the law requires it.'),
      ],
    },
    {
      id: 'rights',
      title: 'Your rights',
      blocks: [
        p(`You can ask to access, correct, delete or export your data, or object to its use, by writing to ${F.privacyEmail}. We reply within 30 days. Some records must be kept, as listed above. Phkay accounts are not for anyone under 18.`),
      ],
    },
    {
      id: 'cookies',
      title: 'Cookies and browser storage',
      blocks: [
        p('phkayai.com uses no advertising or analytics trackers. After an early-access sign-up, your browser remembers the email you used so the page can show that you are on the list. Signing in to the console sets one session cookie that page scripts cannot read. [[confirm before adding any analytics]]'),
      ],
    },
    {
      id: 'changes',
      title: 'Changes and contact',
      blocks: [
        p(`We publish changes as a new version with a new date and ask account holders to accept material changes when they next sign in. Questions: ${F.contactEmail}. ${F.company}, ${F.registration}.`),
      ],
    },
  ],
};

export const ACCEPTABLE_USE: LegalDoc = {
  slug: 'acceptable-use',
  title: 'Acceptable Use Policy',
  description: 'What you may not use Phkay for, and the provider policies that also apply.',
  intro: 'This policy is part of the Phkay Terms of Service. It applies to you, your team and anyone who uses a product you build on Phkay.',
  sections: [
    {
      id: 'prohibited',
      title: 'Do not use Phkay to',
      blocks: [
        list(
          'create or share sexual content involving minors, or anything that exploits or endangers children;',
          'plan or help violence, terrorism, or weapons that can cause mass harm (chemical, biological, nuclear, radiological, explosive);',
          'write malware, break into systems, or attack networks you do not own or have permission to test;',
          'commit fraud, scams, phishing, money laundering or other financial crime;',
          'impersonate a real person or organisation, or pass AI output off as human where that misleads people;',
          'harass, threaten or spread hateful content about people for who they are;',
          'collect, track or profile people without a lawful basis, including face or voice recognition of private individuals;',
          'make automated decisions about credit, jobs, housing, insurance or legal status without a human review;',
          'send spam or bulk unsolicited messages;',
          'break any law of Cambodia or of the country where you or your users are.',
        ),
      ],
    },
    {
      id: 'provider-policies',
      title: 'Provider policies also apply',
      blocks: [
        p('Requests go to third-party models, so their rules apply as well. Where a provider\'s policy is stricter than this one, the stricter rule applies.'),
        list(
          'OpenAI models: OpenAI Usage Policies.',
          'Google Gemini models: Google\'s Generative AI Prohibited Use Policy and the Gemini API terms.',
          'Anthropic Claude models: Anthropic\'s Usage Policy.',
          'Open-weight models served by Phkay, such as DeepSeek: the model\'s licence and its use restrictions.',
        ),
        p('[[link each policy once the launch provider list is final]]'),
      ],
    },
    {
      id: 'builders',
      title: 'If you build a product on Phkay',
      blocks: [
        list(
          'Tell your users when they are talking to an AI.',
          'Pass these rules on to your users, and act on reports of misuse.',
          'Do not use Phkay to build a service that resells raw model access.',
        ),
      ],
    },
    {
      id: 'security',
      title: 'Security and limits',
      blocks: [
        p('Do not share API keys outside your team, get around rate limits or spend limits, or probe or overload the service.'),
      ],
    },
    {
      id: 'enforcement',
      title: 'Reporting and enforcement',
      blocks: [
        p(`Report misuse to ${F.abuseEmail}. We may block a request, limit or suspend a key or account, or report to the authorities, depending on how serious the misuse is. A provider may also block requests on its own.`),
      ],
    },
  ],
};

export const LEGAL_DOCS: readonly LegalDoc[] = [TERMS, PRIVACY, ACCEPTABLE_USE];
