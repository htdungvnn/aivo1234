# AIVO Resources & Legal Pages

> **Status:** Approved v1 implementation scope (2026-12-31); legal copy remains a draft pending legal review. Do not publish until the placeholders, actual data flows, billing practices, and applicable jurisdiction are verified. This document is not legal advice.
>
> **Product:** AIVO, AI-powered fitness and nutrition companion  
> **Language for public pages:** English  
> **Scope:** FAQ, Support, Privacy Policy, Terms of Service, contextual AI and safety notices, Terms acceptance persistence.

## Approved v1 decisions (2026-12-31)

- **Scope:** Web implementation only for the four public routes, footer/login link rewiring, and contextual notices. Mobile is unchanged: `apps/mobile` has no AI Coach or Nutrition screens yet, and its login screen has no legal link block.
- **Legal copy:** Preserve all `[PLACEHOLDER]` values verbatim and display a visible **Draft — not for publication** banner on `/privacy-policy` and `/terms-of-service`. No placeholder is invented or silently replaced.
- **Support form:** Provide the specified support contact channel only (`mailto:support@aivo.app`), without a submission form, attachment upload, or backend ticket endpoint.
- **Terms acceptance:** Registration acceptance uses an unchecked checkbox on the Web login screen plus server-side persistence of acceptance evidence in D1 (`userId`, `termsVersion`, `acceptedAt`, `evidence`) upon successful OTP sign-in. Terms acceptance is separate from any legally required granular consent.

## Navigation

| Footer group | Page | Route |
|---|---|---|
| Resources | FAQ | `/faq` |
| Resources | Support | `/support` |
| Legal | Privacy Policy | `/privacy-policy` |
| Legal | Terms of Service | `/terms-of-service` |

---

# 1. FAQ

**Route:** `/faq`  
**Title:** Frequently Asked Questions  
**Subtitle:** Everything you need to know about AIVO, your AI-powered fitness and nutrition companion.

## General

### What is AIVO?
AIVO is an AI-powered fitness and nutrition platform designed to help users track workouts, monitor nutrition, and build healthier habits. It provides insights and recommendations based on user-provided information and AI-generated analysis.

### Is AIVO a medical service?
No. AIVO is a general wellness and fitness platform. It does not provide medical advice, diagnosis, treatment, or professional healthcare services. Its information and AI-generated recommendations are for general informational and educational purposes only.

### Who can use AIVO?
AIVO is designed for adults interested in improving their fitness, nutrition, and general wellness. Users with medical conditions, injuries, dietary restrictions, or other health concerns should consult a qualified healthcare professional before following recommendations.

## AI Fitness Coach

### How does the AI Fitness Coach work?
AIVO uses AI to provide workout guidance, exercise insights, and fitness recommendations. Certain features may analyze movements using camera-based pose estimation, if available and enabled.

### Can AIVO guarantee correct exercise form?
No. Movement analysis may be inaccurate due to camera positioning, lighting, visibility, technical limitations, and other factors. Users remain responsible for exercising safely and should seek guidance from qualified fitness professionals when needed.

### Can I get injured while following AIVO workouts?
Exercise involves inherent risks, including strain, injury, and health complications. Exercise within your capabilities, stop if you experience pain or concerning symptoms, and seek professional advice when appropriate. AIVO cannot guarantee injury-free workouts.

## Nutrition

### How does AI meal analysis work?
AIVO uses AI to estimate nutritional information from food images and user-provided meal details, including calories and macronutrients.

### Are AI calorie estimates accurate?
They are estimates, not verified measurements. Ingredients, portion sizes, cooking methods, image quality, and missing information may affect accuracy. Review and correct estimates before saving meals.

### Can AIVO replace a dietitian?
No. AIVO does not replace professional dietary or medical consultations. Users with allergies, eating disorders, medical conditions, or specialized nutrition requirements should consult qualified professionals.

## Account & Privacy

### How is my personal information used?
AIVO processes information to deliver requested account, fitness, and nutrition features. See the [Privacy Policy](/privacy-policy) for the actual categories, purposes, recipients, and retention practices.

### Can I delete my account?
You may request deletion using available account controls or by contacting Support. Requests are handled subject to applicable law and any legally required retention.

## Billing

### Does AIVO offer free and paid features?
AIVO may offer free and subscription-based features. The current plans, prices, and included features are displayed before purchase.

### Can I cancel my subscription?
You can cancel through the applicable billing provider or account controls where supported. Cancellation, renewal, and refund eligibility follow the disclosed purchase terms, platform policies, and applicable law.

---

# 2. Support

**Route:** `/support`  
**Title:** How Can We Help?  
**Subtitle:** Get help with your account, workouts, nutrition tracking, and subscriptions.

## Support categories

| Category | Description |
|---|---|
| Account & Login | Registration, authentication, account access |
| AI Fitness Coach | Workout tracking and exercise analysis |
| Nutrition | Meal logging and calorie estimates |
| Subscription & Billing | Plans, payments, cancellations |
| Privacy & Data | Access, correction, deletion requests |
| Technical Issues | Bugs, crashes, unexpected behavior |

## Contact Support

**Heading:** Still Need Help?  
**Description:** Can't find what you're looking for? Contact our support team at [support@aivo.app](mailto:support@aivo.app).

**Privacy notice:** Please do not submit passwords, payment card details, medical records, or other highly sensitive information through Support.

**Medical Emergency Notice:** AIVO does not provide emergency medical assistance. If you experience a medical emergency, stop using the application and contact local emergency services immediately.

**Support Disclaimer:** AIVO Support helps with platform functionality and technical issues. Support responses do not constitute medical, nutritional, legal, or other professional advice.

**Implementation notes:** Provide a real support contact/channel; publish actual response expectations only if operationally supported.

---

# 3. Privacy Policy

**Route:** `/privacy-policy`  
**Title:** Privacy Policy  
**Effective Date:** [PUBLICATION DATE]  
**Last Updated:** [LAST UPDATED DATE]  
**Controller/Operator:** [LEGAL ENTITY NAME AND CONTACT DETAILS]

## 1. Introduction
AIVO ("AIVO," "we," "us," or "our") respects your privacy. This Privacy Policy explains how we collect, use, store, disclose, and protect personal information when you access our website, applications, and services.

By using AIVO, you acknowledge that this Policy has been made available. Where required by law, we request consent for specific processing activities; merely using the service does not constitute blanket consent.

## 2. Information We Collect
Depending on the features you use, we may process:

- **Account information:** name or display name, email, authentication details, preferences.
- **Fitness information:** workout history, exercise records, goals, physical measurements you provide.
- **Nutrition information:** meal records, food images, estimated nutritional values, dietary preferences and goals.
- **Camera and image information:** images or movement-related information needed for enabled AI features, subject to device permissions.
- **Technical information:** device and usage data, diagnostic information, error logs, and security events.
- **Billing information:** subscription status and transaction identifiers supplied by the payment processor; [CONFIRM WHETHER ANY OTHER PAYMENT DATA IS HANDLED].

**Verification required:** Confirm which data is collected, transmitted, stored, or processed only on-device before publishing.

## 3. How We Use Information
We may process information to:
1. Provide and maintain requested services.
2. Authenticate and manage accounts.
3. Analyze meals and estimate nutritional information.
4. Provide workout tracking and AI-generated insights.
5. Personalize requested experiences.
6. Process subscriptions and payments.
7. Prevent abuse, fraud, and unauthorized access.
8. Diagnose and resolve technical problems.
9. Meet applicable legal obligations.

Processing requires an appropriate legal basis under applicable law. Any optional purpose, including analytics or AI model training, must be disclosed accurately and supported by the required controls or consent.

## 4. AI Processing
AIVO may use AI systems to process meal images, fitness records, and other information users submit for AI-enabled features. Outputs can be inaccurate or incomplete and should be reviewed before use.

**Before publication:** Identify each AI provider, data categories transferred, processing locations, retention terms, and whether provider training is disabled or enabled. Do not claim data is never used for training without verification.

## 5. Health-Related Information
Fitness, health, body measurement, and related information may qualify as sensitive personal data. We apply safeguards and seek any additional consent required by law. We do not use sensitive information for unrelated purposes without an appropriate legal basis.

## 6. Sharing Information
Where necessary, information may be shared with authorized providers of cloud infrastructure, AI processing, authentication, payments, monitoring, and support, subject to applicable safeguards and contractual requirements.

**Statement to verify before publication:** We do not sell personal health information. List actual provider categories and any legally required named recipients.

## 7. Data Security
We implement reasonable technical and organizational safeguards against unauthorized access, loss, misuse, and disclosure. No online service can guarantee absolute security.

## 8. Data Retention
We retain information only as long as necessary for disclosed purposes or legal obligations. Actual retention periods and deletion procedures will be documented by data category: [INSERT RETENTION SCHEDULE].

## 9. Your Privacy Rights
Subject to applicable law, you may request access, correction, deletion, restriction, objection, withdrawal of consent, or other available rights. Requests may require identity verification and may be limited by lawful exceptions.

**Request channel:** [PRIVACY EMAIL OR IN-APP PROCESS].

## 10. International Data Processing
Providers may process information across borders. Where applicable, AIVO will use required safeguards and comply with cross-border transfer requirements. [IDENTIFY ACTUAL PROCESSING COUNTRIES AND TRANSFER MECHANISMS].

## 11. Children's Privacy
AIVO is intended for adults aged 18 and older. We do not knowingly permit accounts for younger users. If we discover such an account, we will take appropriate steps consistent with applicable law.

## 12. Changes to This Policy
We may update this Policy as services or legal requirements change. Material changes will be communicated where required by law.

## 13. Contact Us
**AIVO Privacy Team**  
Email: [PRIVACY CONTACT EMAIL]  
Operator address: [BUSINESS ADDRESS IF REQUIRED]

---

# 4. Terms of Service

**Route:** `/terms-of-service`  
**Title:** Terms of Service  
**Effective Date:** [PUBLICATION DATE]  
**Last Updated:** [LAST UPDATED DATE]  
**Contracting Party:** [LEGAL ENTITY NAME]

## 1. Acceptance of Terms
These Terms govern access to and use of AIVO. By creating an account or using AIVO, you agree to these Terms. If you do not agree, do not use the services. Separate consent will be requested where legally required.

## 2. Description of Services
AIVO offers AI-powered fitness, workout tracking, nutritional analysis, and general wellness tools. Features may vary by platform, plan, and availability. We may modify, suspend, or discontinue features in accordance with applicable law and these Terms.

## 3. Not Medical Advice
**IMPORTANT HEALTH DISCLAIMER:** AIVO is a general wellness platform, not a healthcare provider. It does not offer medical diagnosis, treatment, physical therapy, emergency care, or licensed medical or nutritional counseling. Content is informational and educational, not a substitute for professional advice. Do not disregard professional medical advice because of AIVO content. Consult a qualified healthcare professional about medical conditions or injuries.

## 4. AI-Generated Content Disclaimer
AI outputs may contain incorrect information, inaccurate calorie estimates, incorrect exercise analysis, incomplete nutritional information, or unsuitable recommendations. AIVO does not guarantee their accuracy, completeness, reliability, or suitability. Users should review outputs and exercise independent judgment before acting on them.

## 5. Physical Activity Risks
Exercise carries inherent risks, including strains, joint injuries, falls, overexertion, cardiovascular complications, and other injuries. Exercise within your abilities; stop if you experience pain, dizziness, or concerning symptoms; consult a qualified professional when appropriate.

To the maximum extent permitted by law, AIVO is not responsible for injuries resulting from users' independent exercise decisions, except where liability cannot lawfully be excluded.

## 6. Nutrition Disclaimer
AI nutrition estimates are approximate. Actual values depend on ingredients, portion sizes, preparation methods, brands, image quality, and missing information. AIVO does not guarantee nutritional accuracy or specific dietary outcomes. Seek qualified advice for allergies, medical conditions, or specialized diets.

## 7. User Responsibilities
You agree to provide reasonably accurate information, use the platform lawfully, review AI outputs, exercise within your capabilities, protect your account, and avoid interfering with the service or other users.

## 8. No Guaranteed Results
AIVO does not guarantee weight loss, muscle gain, health improvements, or other outcomes. Results vary with individual circumstances and behavior.

## 9. Subscriptions and Payments
Paid features may require a subscription. Prices, billing intervals, renewal terms, and material restrictions will be disclosed before purchase. Subscriptions may automatically renew only under the terms disclosed at checkout. Cancellation and refunds follow applicable law, purchase terms, and the relevant payment platform's rules. [CONFIRM PROVIDERS, REFUND TERMS, AND CANCELLATION PATH].

## 10. Intellectual Property
AIVO's software, branding, designs, and proprietary materials are protected by applicable intellectual property laws. Users receive a limited, non-exclusive, non-transferable right to use the service under these Terms. Users retain ownership of content they lawfully submit, subject to limited rights needed to operate the requested services.

## 11. Service Availability
We aim to provide reliable services but cannot guarantee uninterrupted or error-free availability. Maintenance, technical failures, security incidents, or circumstances beyond reasonable control may interrupt service.

## 12. Disclaimer of Warranties
To the maximum extent permitted by applicable law, AIVO is provided "AS IS" and "AS AVAILABLE." Implied warranties are disclaimed only to the extent legally permissible. Mandatory consumer rights remain unaffected.

## 13. Limitation of Liability
To the maximum extent permitted by applicable law, AIVO and its operators are not liable for indirect, incidental, special, consequential, or punitive damages arising from use of the service.

Where legally permitted, aggregate liability for claims arising from the service will not exceed the greater of (a) amounts paid by the user to AIVO in the preceding 12 months or (b) USD 100. This cap does not apply to liabilities that cannot legally be limited, including where applicable fraud, willful misconduct, or other non-excludable obligations.

**Legal review required:** The enforceability of this cap and the USD 100 fallback depends on jurisdiction and consumer protection law; do not treat it as automatically enforceable.

## 14. Indemnification
To the extent permitted by applicable law, users agree to indemnify AIVO against third-party claims arising from unlawful use, infringement of third-party rights, or material violation of these Terms. This does not apply where prohibited by consumer protection law.

## 15. Suspension and Termination
We may suspend or terminate accounts where reasonably necessary to address material violations, fraud, security threats, unlawful conduct, or misuse. Notice and an opportunity to remedy will be provided where appropriate and required. Users may request account deletion through available controls or Support.

## 16. Governing Law
These Terms are governed by the laws of [APPLICABLE JURISDICTION], without prejudice to mandatory consumer rights. Disputes are handled by courts or other mechanisms having jurisdiction under applicable law. [LEGAL REVIEW REQUIRED].

## 17. Changes to Terms
We may revise these Terms and will communicate material changes where required. Continued use may indicate acceptance only where legally permissible.

## 18. Contact
**AIVO Legal Team**  
Email: [LEGAL CONTACT EMAIL]  
Contracting entity: [LEGAL ENTITY AND ADDRESS]

---

# 5. Contextual Safety & Consent UX

## AI output disclaimer
**Placement:** Under AI Coach and Nutrition results.

> **AI-Generated Information**  
> This content is generated by artificial intelligence and may contain inaccuracies. It is intended for informational purposes only and should not replace professional medical, fitness, or nutritional advice.

## Workout safety warning
**Placement:** Before first use of camera-based AI Coach; record acknowledgement separately from consent to process sensitive data.

> **Exercise Safety Notice**  
> Physical exercise involves inherent risks. AI-generated movement analysis may not detect all errors or unsafe movements. Exercise within your abilities, stop if you experience pain or discomfort, and consult a qualified professional when necessary.

- Checkbox: **I understand the risks associated with physical exercise and the limitations of AI-generated guidance.**
- Button: **Continue**

## Nutrition estimate notice
**Placement:** Below AI food analysis, before Save.

> **Nutrition Estimate**  
> Calories and nutritional values are AI-generated estimates and may not reflect actual values. Please review and adjust the information before saving.

## Registration acceptance
- Unchecked checkbox: **I agree to the [Terms of Service](/terms-of-service) and acknowledge the [Privacy Policy](/privacy-policy).**
- Store Terms version, timestamp, and evidence of acceptance.
- Use separate, appropriately granular consent for processing activities that legally require it. Do not bundle all data processing into Terms acceptance.

---

# 6. Production Checklist

- [ ] Identify the actual AIVO operator, legal entity, address, and contact emails.
- [ ] Determine supported countries, governing law, age eligibility, and applicable consumer rights.
- [ ] Verify camera processing: on-device vs server; image/video retention; permissions.
- [ ] Verify AI providers, transmitted data, training usage, storage location, and retention.
- [ ] Map health-related/sensitive data and implement legally required notices and consent.
- [ ] Document retention and account deletion behavior for each data category.
- [ ] Verify actual payment provider, auto-renewal disclosures, cancellation, and refunds.
- [ ] Implement real Support and privacy request workflows.
- [ ] Add contextual AI, workout, and nutrition notices.
- [x] Record versioned Terms acceptance evidence in D1 (Web OTP login; migration `0002_terms_acceptance.sql` applied to `aivo-db`).
- [ ] Publish versioned legal documents after counsel review.
- [ ] Have qualified counsel review the final language for each launch market.

## Regulatory review pointers

- **Vietnam:** Law on Personal Data Protection No. 91/2025/QH15, effective January 1, 2026: https://chinhphu.vn/?pageid=27160&docid=214590&classid=1&typegroupid=3
- **Vietnam:** Decree 356/2025/ND-CP on implementing personal data protection requirements: https://congbaocdn.chinhphu.vn/180507251028987904/2026/1/17/356-17686380851731953534236.docx?download=1
- **United States:** FDA General Wellness guidance: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices
- **United States:** FTC Health Breach Notification Rule guidance: https://www.ftc.gov/business-guidance/resources/complying-ftcs-health-breach-notification-rule-0

**Principle:** Disclaimers reduce ambiguity but do not replace safe product design, truthful claims, privacy compliance, incident response, or mandatory legal obligations.
