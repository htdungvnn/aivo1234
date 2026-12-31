import { z } from 'zod';

export const POLICY_ROUTES = {
  faq: '/faq',
  support: '/support',
  privacyPolicy: '/privacy-policy',
  termsOfService: '/terms-of-service',
} as const;

export const TERMS_VERSION = 'draft-2026-12-31';
export const SUPPORT_EMAIL = 'support@aivo.app';
export const DRAFT_BANNER_TEXT =
  'Draft — not for publication. Placeholders and legal language require review before launch.';
export const TERMS_CHECKBOX_LABEL =
  'I agree to the Terms of Service and acknowledge the Privacy Policy.';

export interface PolicySection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  numbered?: string[];
  note?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSection {
  title: string;
  items: FaqItem[];
}

export const FAQ_SECTIONS: FaqSection[] = [
  {
    title: 'General',
    items: [
      {
        question: 'What is AIVO?',
        answer:
          'AIVO is an AI-powered fitness and nutrition platform designed to help users track workouts, monitor nutrition, and build healthier habits. It provides insights and recommendations based on user-provided information and AI-generated analysis.',
      },
      {
        question: 'Is AIVO a medical service?',
        answer:
          'No. AIVO is a general wellness and fitness platform. It does not provide medical advice, diagnosis, treatment, or professional healthcare services. Its information and AI-generated recommendations are for general informational and educational purposes only.',
      },
      {
        question: 'Who can use AIVO?',
        answer:
          'AIVO is designed for adults interested in improving their fitness, nutrition, and general wellness. Users with medical conditions, injuries, dietary restrictions, or other health concerns should consult a qualified healthcare professional before following recommendations.',
      },
    ],
  },
  {
    title: 'AI Fitness Coach',
    items: [
      {
        question: 'How does the AI Fitness Coach work?',
        answer:
          'AIVO uses AI to provide workout guidance, exercise insights, and fitness recommendations. Certain features may analyze movements using camera-based pose estimation, if available and enabled.',
      },
      {
        question: 'Can AIVO guarantee correct exercise form?',
        answer:
          'No. Movement analysis may be inaccurate due to camera positioning, lighting, visibility, technical limitations, and other factors. Users remain responsible for exercising safely and should seek guidance from qualified fitness professionals when needed.',
      },
      {
        question: 'Can I get injured while following AIVO workouts?',
        answer:
          'Exercise involves inherent risks, including strain, injury, and health complications. Exercise within your capabilities, stop if you experience pain or concerning symptoms, and seek professional advice when appropriate. AIVO cannot guarantee injury-free workouts.',
      },
    ],
  },
  {
    title: 'Nutrition',
    items: [
      {
        question: 'How does AI meal analysis work?',
        answer:
          'AIVO uses AI to estimate nutritional information from food images and user-provided meal details, including calories and macronutrients.',
      },
      {
        question: 'Are AI calorie estimates accurate?',
        answer:
          'They are estimates, not verified measurements. Ingredients, portion sizes, cooking methods, image quality, and missing information may affect accuracy. Review and correct estimates before saving meals.',
      },
      {
        question: 'Can AIVO replace a dietitian?',
        answer:
          'No. AIVO does not replace professional dietary or medical consultations. Users with allergies, eating disorders, medical conditions, or specialized nutrition requirements should consult qualified professionals.',
      },
    ],
  },
  {
    title: 'Account & Privacy',
    items: [
      {
        question: 'How is my personal information used?',
        answer:
          'AIVO processes information to deliver requested account, fitness, and nutrition features. See the Privacy Policy for the actual categories, purposes, recipients, and retention practices.',
      },
      {
        question: 'Can I delete my account?',
        answer:
          'You may request deletion using available account controls or by contacting Support. Requests are handled subject to applicable law and any legally required retention.',
      },
    ],
  },
  {
    title: 'Billing',
    items: [
      {
        question: 'Does AIVO offer free and paid features?',
        answer:
          'AIVO may offer free and subscription-based features. The current plans, prices, and included features are displayed before purchase.',
      },
      {
        question: 'Can I cancel my subscription?',
        answer:
          'You can cancel through the applicable billing provider or account controls where supported. Cancellation, renewal, and refund eligibility follow the disclosed purchase terms, platform policies, and applicable law.',
      },
    ],
  },
];

export const SUPPORT_CATEGORIES = [
  {
    category: 'Account & Login',
    description: 'Registration, authentication, account access',
  },
  {
    category: 'AI Fitness Coach',
    description: 'Workout tracking and exercise analysis',
  },
  {
    category: 'Nutrition',
    description: 'Meal logging and calorie estimates',
  },
  {
    category: 'Subscription & Billing',
    description: 'Plans, payments, cancellations',
  },
  {
    category: 'Privacy & Data',
    description: 'Access, correction, deletion requests',
  },
  {
    category: 'Technical Issues',
    description: 'Bugs, crashes, unexpected behavior',
  },
];

export const SUPPORT_NOTICES = {
  privacy:
    'Please do not submit passwords, payment card details, medical records, or other highly sensitive information through Support.',
  emergency:
    'AIVO does not provide emergency medical assistance. If you experience a medical emergency, stop using the application and contact local emergency services immediately.',
  disclaimer:
    'AIVO Support helps with platform functionality and technical issues. Support responses do not constitute medical, nutritional, legal, or other professional advice.',
};

export const PRIVACY_META = {
  title: 'Privacy Policy',
  effectiveDate: '[PUBLICATION DATE]',
  lastUpdated: '[LAST UPDATED DATE]',
  controller: '[LEGAL ENTITY NAME AND CONTACT DETAILS]',
};

export const PRIVACY_SECTIONS: PolicySection[] = [
  {
    heading: '1. Introduction',
    paragraphs: [
      'AIVO ("AIVO," "we," "us," or "our") respects your privacy. This Privacy Policy explains how we collect, use, store, disclose, and protect personal information when you access our website, applications, and services.',
      'By using AIVO, you acknowledge that this Policy has been made available. Where required by law, we request consent for specific processing activities; merely using the service does not constitute blanket consent.',
    ],
  },
  {
    heading: '2. Information We Collect',
    paragraphs: ['Depending on the features you use, we may process:'],
    bullets: [
      'Account information: name or display name, email, authentication details, preferences.',
      'Fitness information: workout history, exercise records, goals, physical measurements you provide.',
      'Nutrition information: meal records, food images, estimated nutritional values, dietary preferences and goals.',
      'Camera and image information: images or movement-related information needed for enabled AI features, subject to device permissions.',
      'Technical information: device and usage data, diagnostic information, error logs, and security events.',
      'Billing information: subscription status and transaction identifiers supplied by the payment processor; [CONFIRM WHETHER ANY OTHER PAYMENT DATA IS HANDLED].',
    ],
    note: 'Verification required: Confirm which data is collected, transmitted, stored, or processed only on-device before publishing.',
  },
  {
    heading: '3. How We Use Information',
    paragraphs: ['We may process information to:'],
    numbered: [
      'Provide and maintain requested services.',
      'Authenticate and manage accounts.',
      'Analyze meals and estimate nutritional information.',
      'Provide workout tracking and AI-generated insights.',
      'Personalize requested experiences.',
      'Process subscriptions and payments.',
      'Prevent abuse, fraud, and unauthorized access.',
      'Diagnose and resolve technical problems.',
      'Meet applicable legal obligations.',
    ],
    note: 'Processing requires an appropriate legal basis under applicable law. Any optional purpose, including analytics or AI model training, must be disclosed accurately and supported by the required controls or consent.',
  },
  {
    heading: '4. AI Processing',
    paragraphs: [
      'AIVO may use AI systems to process meal images, fitness records, and other information users submit for AI-enabled features. Outputs can be inaccurate or incomplete and should be reviewed before use.',
    ],
    note: 'Before publication: Identify each AI provider, data categories transferred, processing locations, retention terms, and whether provider training is disabled or enabled. Do not claim data is never used for training without verification.',
  },
  {
    heading: '5. Health-Related Information',
    paragraphs: [
      'Fitness, health, body measurement, and related information may qualify as sensitive personal data. We apply safeguards and seek any additional consent required by law. We do not use sensitive information for unrelated purposes without an appropriate legal basis.',
    ],
  },
  {
    heading: '6. Sharing Information',
    paragraphs: [
      'Where necessary, information may be shared with authorized providers of cloud infrastructure, AI processing, authentication, payments, monitoring, and support, subject to applicable safeguards and contractual requirements.',
    ],
    note: 'Statement to verify before publication: We do not sell personal health information. List actual provider categories and any legally required named recipients.',
  },
  {
    heading: '7. Data Security',
    paragraphs: [
      'We implement reasonable technical and organizational safeguards against unauthorized access, loss, misuse, and disclosure. No online service can guarantee absolute security.',
    ],
  },
  {
    heading: '8. Data Retention',
    paragraphs: [
      'We retain information only as long as necessary for disclosed purposes or legal obligations. Actual retention periods and deletion procedures will be documented by data category: [INSERT RETENTION SCHEDULE].',
    ],
  },
  {
    heading: '9. Your Privacy Rights',
    paragraphs: [
      'Subject to applicable law, you may request access, correction, deletion, restriction, objection, withdrawal of consent, or other available rights. Requests may require identity verification and may be limited by lawful exceptions.',
    ],
    note: 'Request channel: [PRIVACY EMAIL OR IN-APP PROCESS].',
  },
  {
    heading: '10. International Data Processing',
    paragraphs: [
      'Providers may process information across borders. Where applicable, AIVO will use required safeguards and comply with cross-border transfer requirements. [IDENTIFY ACTUAL PROCESSING COUNTRIES AND TRANSFER MECHANISMS].',
    ],
  },
  {
    heading: '11. Children\'s Privacy',
    paragraphs: [
      'AIVO is intended for adults aged 18 and older. We do not knowingly permit accounts for younger users. If we discover such an account, we will take appropriate steps consistent with applicable law.',
    ],
  },
  {
    heading: '12. Changes to This Policy',
    paragraphs: [
      'We may update this Policy as services or legal requirements change. Material changes will be communicated where required by law.',
    ],
  },
  {
    heading: '13. Contact Us',
    paragraphs: ['AIVO Privacy Team', 'Email: [PRIVACY CONTACT EMAIL]', 'Operator address: [BUSINESS ADDRESS IF REQUIRED]'],
  },
];

export const TERMS_META = {
  title: 'Terms of Service',
  effectiveDate: '[PUBLICATION DATE]',
  lastUpdated: '[LAST UPDATED DATE]',
  contractingParty: '[LEGAL ENTITY NAME]',
};

export const TERMS_SECTIONS: PolicySection[] = [
  {
    heading: '1. Acceptance of Terms',
    paragraphs: [
      'These Terms govern access to and use of AIVO. By creating an account or using AIVO, you agree to these Terms. If you do not agree, do not use the services. Separate consent will be requested where legally required.',
    ],
  },
  {
    heading: '2. Description of Services',
    paragraphs: [
      'AIVO offers AI-powered fitness, workout tracking, nutritional analysis, and general wellness tools. Features may vary by platform, plan, and availability. We may modify, suspend, or discontinue features in accordance with applicable law and these Terms.',
    ],
  },
  {
    heading: '3. Not Medical Advice',
    paragraphs: [
      'IMPORTANT HEALTH DISCLAIMER: AIVO is a general wellness platform, not a healthcare provider. It does not offer medical diagnosis, treatment, physical therapy, emergency care, or licensed medical or nutritional counseling. Content is informational and educational, not a substitute for professional advice. Do not disregard professional medical advice because of AIVO content. Consult a qualified healthcare professional about medical conditions or injuries.',
    ],
  },
  {
    heading: '4. AI-Generated Content Disclaimer',
    paragraphs: [
      'AI outputs may contain incorrect information, inaccurate calorie estimates, incorrect exercise analysis, incomplete nutritional information, or unsuitable recommendations. AIVO does not guarantee their accuracy, completeness, reliability, or suitability. Users should review outputs and exercise independent judgment before acting on them.',
    ],
  },
  {
    heading: '5. Physical Activity Risks',
    paragraphs: [
      'Exercise carries inherent risks, including strains, joint injuries, falls, overexertion, cardiovascular complications, and other injuries. Exercise within your abilities; stop if you experience pain, dizziness, or concerning symptoms; consult a qualified professional when appropriate.',
      "To the maximum extent permitted by law, AIVO is not responsible for injuries resulting from users' independent exercise decisions, except where liability cannot lawfully be excluded.",
    ],
  },
  {
    heading: '6. Nutrition Disclaimer',
    paragraphs: [
      'AI nutrition estimates are approximate. Actual values depend on ingredients, portion sizes, preparation methods, brands, image quality, and missing information. AIVO does not guarantee nutritional accuracy or specific dietary outcomes. Seek qualified advice for allergies, medical conditions, or specialized diets.',
    ],
  },
  {
    heading: '7. User Responsibilities',
    paragraphs: [
      'You agree to provide reasonably accurate information, use the platform lawfully, review AI outputs, exercise within your capabilities, protect your account, and avoid interfering with the service or other users.',
    ],
  },
  {
    heading: '8. No Guaranteed Results',
    paragraphs: [
      'AIVO does not guarantee weight loss, muscle gain, health improvements, or other outcomes. Results vary with individual circumstances and behavior.',
    ],
  },
  {
    heading: '9. Subscriptions and Payments',
    paragraphs: [
      'Paid features may require a subscription. Prices, billing intervals, renewal terms, and material restrictions will be disclosed before purchase. Subscriptions may automatically renew only under the terms disclosed at checkout. Cancellation and refunds follow applicable law, purchase terms, and the relevant payment platform\'s rules. [CONFIRM PROVIDERS, REFUND TERMS, AND CANCELLATION PATH].',
    ],
  },
  {
    heading: '10. Intellectual Property',
    paragraphs: [
      "AIVO's software, branding, designs, and proprietary materials are protected by applicable intellectual property laws. Users receive a limited, non-exclusive, non-transferable right to use the service under these Terms. Users retain ownership of content they lawfully submit, subject to limited rights needed to operate the requested services.",
    ],
  },
  {
    heading: '11. Service Availability',
    paragraphs: [
      'We aim to provide reliable services but cannot guarantee uninterrupted or error-free availability. Maintenance, technical failures, security incidents, or circumstances beyond reasonable control may interrupt service.',
    ],
  },
  {
    heading: '12. Disclaimer of Warranties',
    paragraphs: [
      'To the maximum extent permitted by applicable law, AIVO is provided "AS IS" and "AS AVAILABLE." Implied warranties are disclaimed only to the extent legally permissible. Mandatory consumer rights remain unaffected.',
    ],
  },
  {
    heading: '13. Limitation of Liability',
    paragraphs: [
      'To the maximum extent permitted by applicable law, AIVO and its operators are not liable for indirect, incidental, special, consequential, or punitive damages arising from use of the service.',
      'Where legally permitted, aggregate liability for claims arising from the service will not exceed the greater of (a) amounts paid by the user to AIVO in the preceding 12 months or (b) USD 100. This cap does not apply to liabilities that cannot legally be limited, including where applicable fraud, willful misconduct, or other non-excludable obligations.',
    ],
    note: 'Legal review required: The enforceability of this cap and the USD 100 fallback depends on jurisdiction and consumer protection law; do not treat it as automatically enforceable.',
  },
  {
    heading: '14. Indemnification',
    paragraphs: [
      'To the extent permitted by applicable law, users agree to indemnify AIVO against third-party claims arising from unlawful use, infringement of third-party rights, or material violation of these Terms. This does not apply where prohibited by consumer protection law.',
    ],
  },
  {
    heading: '15. Suspension and Termination',
    paragraphs: [
      'We may suspend or terminate accounts where reasonably necessary to address material violations, fraud, security threats, unlawful conduct, or misuse. Notice and an opportunity to remedy will be provided where appropriate and required. Users may request account deletion through available controls or Support.',
    ],
  },
  {
    heading: '16. Governing Law',
    paragraphs: [
      'These Terms are governed by the laws of [APPLICABLE JURISDICTION], without prejudice to mandatory consumer rights. Disputes are handled by courts or other mechanisms having jurisdiction under applicable law. [LEGAL REVIEW REQUIRED].',
    ],
  },
  {
    heading: '17. Changes to Terms',
    paragraphs: [
      'We may revise these Terms and will communicate material changes where required. Continued use may indicate acceptance only where legally permissible.',
    ],
  },
  {
    heading: '18. Contact',
    paragraphs: [
      'AIVO Legal Team',
      'Email: [LEGAL CONTACT EMAIL]',
      'Contracting entity: [LEGAL ENTITY AND ADDRESS]',
    ],
  },
];

export const CONTEXTUAL_NOTICES = {
  aiOutput: {
    title: 'AI-Generated Information',
    body: 'This content is generated by artificial intelligence and may contain inaccuracies. It is intended for informational purposes only and should not replace professional medical, fitness, or nutritional advice.',
  },
  workoutSafety: {
    title: 'Exercise Safety Notice',
    body: 'Physical exercise involves inherent risks. AI-generated movement analysis may not detect all errors or unsafe movements. Exercise within your abilities, stop if you experience pain or discomfort, and consult a qualified professional when necessary.',
    checkbox:
      'I understand the risks associated with physical exercise and the limitations of AI-generated guidance.',
    button: 'Continue',
  },
  nutritionEstimate: {
    title: 'Nutrition Estimate',
    body: 'Calories and nutritional values are AI-generated estimates and may not reflect actual values. Please review and adjust the information before saving.',
  },
};

export const recordTermsAcceptanceRequestSchema = z.object({
  termsVersion: z.string().min(1).max(64),
  evidence: z.string().min(1).max(500),
});

export type RecordTermsAcceptanceRequest = z.infer<typeof recordTermsAcceptanceRequestSchema>;

export const termsAcceptanceSchema = z.object({
  userId: z.string(),
  termsVersion: z.string(),
  acceptedAt: z.string().datetime(),
  evidence: z.string(),
});

export type TermsAcceptance = z.infer<typeof termsAcceptanceSchema>;

export const recordTermsAcceptanceResponseSchema = z.object({
  acceptance: termsAcceptanceSchema,
});

export type RecordTermsAcceptanceResponse = z.infer<typeof recordTermsAcceptanceResponseSchema>;
