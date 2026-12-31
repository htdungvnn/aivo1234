import type { Locale } from './types';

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

export interface SupportCategory {
  category: string;
  description: string;
}

export interface PolicyMeta {
  title: string;
  effectiveDate: string;
  lastUpdated: string;
  controller: string;
  contractingParty: string;
}

export interface ContextualNotices {
  aiOutput: { title: string; body: string };
  workoutSafety: { title: string; body: string; checkbox: string; button: string };
  nutritionEstimate: { title: string; body: string };
}

export interface LocalizedPolicyContent {
  draftBannerText: string;
  termsCheckboxLabel: string;
  faqSections: FaqSection[];
  supportCategories: SupportCategory[];
  supportNotices: { privacy: string; emergency: string; disclaimer: string };
  privacyMeta: PolicyMeta;
  privacySections: PolicySection[];
  termsMeta: PolicyMeta;
  termsSections: PolicySection[];
  contextualNotices: ContextualNotices;
}

export const POLICY_CONTENT: Record<Locale, LocalizedPolicyContent> = {
  en: {
    draftBannerText:
      'Draft — not for publication. Placeholders and legal language require review before launch.',
    termsCheckboxLabel:
      'I agree to the Terms of Service and acknowledge the Privacy Policy.',
    faqSections: [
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
            question: 'How can I cancel a subscription?',
            answer:
              'Subscription terms and cancellation paths depend on the purchase platform and applicable law. Review the checkout disclosures and contact Support if you need assistance.',
          },
        ],
      },
    ],
    supportCategories: [
      { category: 'Account & Login', description: 'Registration, authentication, account access' },
      { category: 'AI Fitness Coach', description: 'Workout tracking and exercise analysis' },
      { category: 'Nutrition', description: 'Meal logging and calorie estimates' },
      { category: 'Subscription & Billing', description: 'Plans, payments, cancellations' },
      { category: 'Privacy & Data', description: 'Access, correction, deletion requests' },
      { category: 'Technical Issues', description: 'Bugs, crashes, unexpected behavior' },
    ],
    supportNotices: {
      privacy:
        'Please do not submit passwords, payment card details, medical records, or other highly sensitive information through Support.',
      emergency:
        'AIVO does not provide emergency medical assistance. If you experience a medical emergency, stop using the application and contact local emergency services immediately.',
      disclaimer:
        'AIVO Support helps with platform functionality and technical issues. Support responses do not constitute medical, nutritional, legal, or other professional advice.',
    },
    privacyMeta: {
      title: 'Privacy Policy',
      effectiveDate: '[PUBLICATION DATE]',
      lastUpdated: '[LAST UPDATED DATE]',
      controller: '[LEGAL ENTITY NAME AND CONTACT DETAILS]',
      contractingParty: '',
    },
    privacySections: [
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
        heading: "11. Children's Privacy",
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
    ],
    termsMeta: {
      title: 'Terms of Service',
      effectiveDate: '[PUBLICATION DATE]',
      lastUpdated: '[LAST UPDATED DATE]',
      contractingParty: '[LEGAL ENTITY NAME]',
      controller: '',
    },
    termsSections: [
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
    ],
    contextualNotices: {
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
    },
  },
  vi: {
    draftBannerText:
      'Bản nháp — không để công bố. Các phần giữ chỗ và ngôn ngữ pháp lý cần được rà soát trước khi phát hành.',
    termsCheckboxLabel:
      'Tôi đồng ý với Điều khoản Dịch vụ và xác nhận đã đọc Chính sách Quyền riêng tư.',
    faqSections: [
      {
        title: 'Tổng quan',
        items: [
          {
            question: 'AIVO là gì?',
            answer:
              'AIVO là nền tảng thể hình và dinh dưỡng ứng dụng AI, giúp người dùng theo dõi bài tập, giám sát dinh dưỡng và xây dựng thói quen lành mạnh. AIVO cung cấp thông tin chi tiết và gợi ý dựa trên dữ liệu người dùng cung cấp cùng phân tích do AI tạo ra.',
          },
          {
            question: 'AIVO có phải là dịch vụ y tế không?',
            answer:
              'Không. AIVO là nền tảng chăm sóc sức khỏe tổng quát và thể hình, không cung cấp lời khuyên y tế, chẩn đoán, điều trị hay dịch vụ chăm sóc sức khỏe chuyên nghiệp. Thông tin và gợi ý do AI tạo ra chỉ mang tính chất tham khảo và giáo dục.',
          },
          {
            question: 'Ai có thể sử dụng AIVO?',
            answer:
              'AIVO dành cho người trưởng thành muốn cải thiện thể lực, dinh dưỡng và sức khỏe tổng quát. Người có bệnh lý, chấn thương, chế độ ăn đặc biệt hoặc lo ngại về sức khỏe nên tham khảo chuyên gia y tế có chuyên môn trước khi làm theo gợi ý.',
          },
        ],
      },
      {
        title: 'Huấn luyện viên AI',
        items: [
          {
            question: 'Huấn luyện viên AI hoạt động như thế nào?',
            answer:
              'AIVO dùng AI để đưa ra hướng dẫn luyện tập, phân tích bài tập và gợi ý thể hình. Một số tính năng có thể phân tích chuyển động bằng nhận diện tư thế qua camera khi thiết bị hỗ trợ và người dùng bật tính năng này.',
          },
          {
            question: 'AIVO có đảm bảo tư thế tập đúng không?',
            answer:
              'Không. Phân tích chuyển động có thể sai lệch do góc đặt camera, ánh sáng, tầm nhìn, hạn chế kỹ thuật và các yếu tố khác. Người dùng vẫn chịu trách nhiệm tập luyện an toàn và nên tìm hướng dẫn từ chuyên gia thể hình có chuyên môn khi cần.',
          },
          {
            question: 'Có thể bị chấn thương khi tập theo AIVO không?',
            answer:
              'Tập luyện tiềm ẩn rủi ro, bao gồm căng cơ, chấn thương và biến chứng sức khỏe. Hãy tập trong khả năng của bản thân, dừng lại nếu đau hoặc có triệu chứng bất thường và tham khảo ý kiến chuyên gia khi cần. AIVO không thể đảm bảo bài tập không gây chấn thương.',
          },
        ],
      },
      {
        title: 'Dinh dưỡng',
        items: [
          {
            question: 'Phân tích bữa ăn bằng AI hoạt động như thế nào?',
            answer:
              'AIVO dùng AI để ước lượng thông tin dinh dưỡng từ ảnh món ăn và chi tiết bữa ăn do người dùng cung cấp, bao gồm calo và chất dinh dưỡng đa lượng.',
          },
          {
            question: 'Ước lượng calo của AI có chính xác không?',
            answer:
              'Đây là ước lượng, không phải kết quả đo lường xác thực. Nguyên liệu, khẩu phần, cách chế biến, chất lượng ảnh và thông tin thiếu có thể ảnh hưởng đến độ chính xác. Hãy xem lại và điều chỉnh trước khi lưu bữa ăn.',
          },
          {
            question: 'AIVO có thay thế được chuyên gia dinh dưỡng không?',
            answer:
              'Không. AIVO không thay thế tư vấn dinh dưỡng hay y tế chuyên nghiệp. Người bị dị ứng, rối loạn ăn uống, bệnh lý hoặc có nhu cầu dinh dưỡng đặc biệt nên tham khảo chuyên gia có chuyên môn.',
          },
        ],
      },
      {
        title: 'Tài khoản & Quyền riêng tư',
        items: [
          {
            question: 'Thông tin cá nhân của tôi được sử dụng như thế nào?',
            answer:
              'AIVO xử lý thông tin để cung cấp các tính năng tài khoản, thể hình và dinh dưỡng theo yêu cầu. Vui lòng xem Chính sách Quyền riêng tư để biết danh mục, mục đích, bên nhận và thời hạn lưu trữ thực tế.',
          },
          {
            question: 'Tôi có thể xóa tài khoản không?',
            answer:
              'Bạn có thể yêu cầu xóa qua các tính năng quản lý tài khoản hoặc liên hệ Bộ phận Hỗ trợ. Yêu cầu được xử lý theo quy định pháp luật áp dụng và nghĩa vụ lưu trữ bắt buộc.',
          },
        ],
      },
      {
        title: 'Thanh toán',
        items: [
          {
            question: 'AIVO có cả tính năng miễn phí và trả phí không?',
            answer:
              'AIVO có thể cung cấp tính năng miễn phí và gói đăng ký trả phí. Gói hiện hành, giá và tính năng đi kèm được hiển thị trước khi thanh toán.',
          },
          {
            question: 'Tôi có thể hủy đăng ký như thế nào?',
            answer:
              'Điều khoản đăng ký và cách hủy phụ thuộc vào nền tảng thanh toán và quy định pháp luật áp dụng. Xem thông tin tại bước thanh toán hoặc liên hệ Bộ phận Hỗ trợ nếu cần trợ giúp.',
          },
        ],
      },
    ],
    supportCategories: [
      { category: 'Tài khoản & Đăng nhập', description: 'Đăng ký, xác thực, truy cập tài khoản' },
      { category: 'Huấn luyện viên AI', description: 'Theo dõi bài tập và phân tích động tác' },
      { category: 'Dinh dưỡng', description: 'Ghi nhật ký bữa ăn và ước lượng calo' },
      { category: 'Gói & Thanh toán', description: 'Gói dịch vụ, thanh toán, hủy đăng ký' },
      { category: 'Quyền riêng tư & Dữ liệu', description: 'Yêu cầu truy cập, chỉnh sửa, xóa dữ liệu' },
      { category: 'Lỗi kỹ thuật', description: 'Lỗi, treo ứng dụng, hành vi bất thường' },
    ],
    supportNotices: {
      privacy:
        'Vui lòng không gửi mật khẩu, thông tin thẻ thanh toán, hồ sơ y tế hoặc thông tin nhạy cảm khác qua Bộ phận Hỗ trợ.',
      emergency:
        'AIVO không cung cấp hỗ trợ y tế khẩn cấp. Nếu bạn gặp tình huống y tế khẩn cấp, hãy ngừng sử dụng ứng dụng và liên hệ ngay dịch vụ cấp cứu tại địa phương.',
      disclaimer:
        'Bộ phận Hỗ trợ AIVO chỉ hỗ trợ chức năng nền tảng và sự cố kỹ thuật. Phản hồi của Bộ phận Hỗ trợ không phải lời khuyên y tế, dinh dưỡng, pháp lý hay chuyên môn khác.',
    },
    privacyMeta: {
      title: 'Chính sách Quyền riêng tư',
      effectiveDate: '[PUBLICATION DATE]',
      lastUpdated: '[LAST UPDATED DATE]',
      controller: '[LEGAL ENTITY NAME AND CONTACT DETAILS]',
      contractingParty: '',
    },
    privacySections: [
      {
        heading: '1. Giới thiệu',
        paragraphs: [
          'AIVO ("AIVO," "chúng tôi") tôn trọng quyền riêng tư của bạn. Chính sách Quyền riêng tư này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ, chia sẻ và bảo vệ thông tin cá nhân khi bạn truy cập trang web, ứng dụng và dịch vụ của chúng tôi.',
          'Khi sử dụng AIVO, bạn xác nhận đã được cung cấp Chính sách này. Khi pháp luật yêu cầu, chúng tôi sẽ xin sự đồng ý cho các hoạt động xử lý cụ thể; việc chỉ sử dụng dịch vụ không được hiểu là đồng ý chung chung cho mọi mục đích.',
        ],
      },
      {
        heading: '2. Thông tin chúng tôi thu thập',
        paragraphs: ['Tùy vào tính năng bạn sử dụng, chúng tôi có thể xử lý:'],
        bullets: [
          'Thông tin tài khoản: tên hoặc tên hiển thị, email, thông tin xác thực, tùy chọn cá nhân.',
          'Thông tin thể hình: lịch sử luyện tập, hồ sơ bài tập, mục tiêu, số đo cơ thể do bạn cung cấp.',
          'Thông tin dinh dưỡng: nhật ký bữa ăn, ảnh món ăn, giá trị dinh dưỡng ước tính, sở thích và mục tiêu ăn uống.',
          'Thông tin camera và hình ảnh: ảnh hoặc dữ liệu chuyển động cần thiết cho tính năng AI đã bật, tuân thủ quyền thiết bị.',
          'Thông tin kỹ thuật: dữ liệu thiết bị và sử dụng, thông tin chẩn đoán, nhật ký lỗi và sự kiện bảo mật.',
          'Thông tin thanh toán: trạng thái đăng ký và mã giao dịch do đơn vị thanh toán cung cấp; [CONFIRM WHETHER ANY OTHER PAYMENT DATA IS HANDLED].',
        ],
        note: 'Cần xác minh: Xác nhận dữ liệu nào được thu thập, truyền đi, lưu trữ hoặc chỉ xử lý trên thiết bị trước khi công bố.',
      },
      {
        heading: '3. Cách chúng tôi sử dụng thông tin',
        paragraphs: ['Chúng tôi có thể xử lý thông tin để:'],
        numbered: [
          'Cung cấp và duy trì dịch vụ theo yêu cầu.',
          'Xác thực và quản lý tài khoản.',
          'Phân tích bữa ăn và ước lượng thông tin dinh dưỡng.',
          'Theo dõi bài tập và cung cấp thông tin chi tiết do AI tạo ra.',
          'Cá nhân hóa trải nghiệm theo yêu cầu.',
          'Xử lý đăng ký và thanh toán.',
          'Ngăn chặn lạm dụng, gian lận và truy cập trái phép.',
          'Chẩn đoán và khắc phục sự cố kỹ thuật.',
          'Thực hiện nghĩa vụ pháp lý áp dụng.',
        ],
        note: 'Việc xử lý cần có cơ sở pháp lý phù hợp theo quy định pháp luật. Mục đích tùy chọn, bao gồm phân tích hoặc huấn luyện mô hình AI, phải được công bố chính xác và có cơ chế kiểm soát hoặc sự đồng ý cần thiết.',
      },
      {
        heading: '4. Xử lý bằng AI',
        paragraphs: [
          'AIVO có thể sử dụng hệ thống AI để xử lý ảnh món ăn, hồ sơ luyện tập và thông tin khác do người dùng gửi cho tính năng AI. Kết quả có thể không chính xác hoặc chưa đầy đủ và cần được xem lại trước khi sử dụng.',
        ],
        note: 'Trước khi công bố: Xác định từng nhà cung cấp AI, danh mục dữ liệu chuyển giao, vị trí xử lý, thời hạn lưu trữ và việc huấn luyện mô hình có bị tắt hay không. Không khẳng định dữ liệu không bao giờ dùng để huấn luyện khi chưa xác minh.',
      },
      {
        heading: '5. Thông tin liên quan đến sức khỏe',
        paragraphs: [
          'Thông tin thể hình, sức khỏe, số đo cơ thể và thông tin liên quan có thể được coi là dữ liệu cá nhân nhạy cảm. Chúng tôi áp dụng biện pháp bảo vệ và xin thêm sự đồng ý theo yêu cầu của pháp luật. Chúng tôi không dùng thông tin nhạy cảm cho mục đích không liên quan nếu không có cơ sở pháp lý phù hợp.',
        ],
      },
      {
        heading: '6. Chia sẻ thông tin',
        paragraphs: [
          'Khi cần thiết, thông tin có thể được chia sẻ với nhà cung cấp được ủy quyền về hạ tầng đám mây, xử lý AI, xác thực, thanh toán, giám sát và hỗ trợ, tuân thủ biện pháp bảo vệ và yêu cầu hợp đồng áp dụng.',
        ],
        note: 'Khẳng định cần xác minh trước khi công bố: Chúng tôi không bán thông tin sức khỏe cá nhân. Cần liệt kê danh mục nhà cung cấp thực tế và các bên bắt buộc phải nêu tên theo pháp luật.',
      },
      {
        heading: '7. Bảo mật dữ liệu',
        paragraphs: [
          'Chúng tôi áp dụng biện pháp kỹ thuật và tổ hợp lý để chống truy cập trái phép, mất mát, lạm dụng và tiết lộ. Không dịch vụ trực tuyến nào có thể đảm bảo an toàn tuyệt đối.',
        ],
      },
      {
        heading: '8. Thời hạn lưu trữ dữ liệu',
        paragraphs: [
          'Chúng tôi chỉ lưu trữ thông tin trong thời gian cần thiết cho mục đích đã công bố hoặc nghĩa vụ pháp lý. Thời hạn lưu trữ và quy trình xóa thực tế sẽ được ghi rõ theo từng danh mục dữ liệu: [INSERT RETENTION SCHEDULE].',
        ],
      },
      {
        heading: '9. Quyền riêng tư của bạn',
        paragraphs: [
          'Tùy theo pháp luật áp dụng, bạn có thể yêu cầu truy cập, chỉnh sửa, xóa, hạn chế xử lý, phản đối, rút lại sự đồng ý hoặc thực hiện quyền khác. Yêu cầu có thể cần xác minh danh tính và bị giới hạn bởi các ngoại lệ hợp pháp.',
        ],
        note: 'Kênh gửi yêu cầu: [PRIVACY EMAIL OR IN-APP PROCESS].',
      },
      {
        heading: '10. Xử lý dữ liệu xuyên biên giới',
        paragraphs: [
          'Nhà cung cấp có thể xử lý thông tin qua biên giới. Khi áp dụng, AIVO sẽ sử dụng biện pháp bảo vệ bắt buộc và tuân thủ yêu cầu chuyển dữ liệu xuyên biên giới. [IDENTIFY ACTUAL PROCESSING COUNTRIES AND TRANSFER MECHANISMS].',
        ],
      },
      {
        heading: '11. Quyền riêng tư của trẻ em',
        paragraphs: [
          'AIVO dành cho người từ 18 tuổi trở lên. Chúng tôi không cố ý cho phép tài khoản của người nhỏ tuổi hơn. Nếu phát hiện tài khoản như vậy, chúng tôi sẽ xử lý phù hợp với quy định pháp luật áp dụng.',
        ],
      },
      {
        heading: '12. Thay đổi Chính sách',
        paragraphs: [
          'Chúng tôi có thể cập nhật Chính sách khi dịch vụ hoặc yêu cầu pháp lý thay đổi. Thay đổi quan trọng sẽ được thông báo khi pháp luật yêu cầu.',
        ],
      },
      {
        heading: '13. Liên hệ chúng tôi',
        paragraphs: ['Đội ngũ Quyền riêng tư AIVO', 'Email: [PRIVACY CONTACT EMAIL]', 'Địa chỉ đơn vị vận hành: [BUSINESS ADDRESS IF REQUIRED]'],
      },
    ],
    termsMeta: {
      title: 'Điều khoản Dịch vụ',
      effectiveDate: '[PUBLICATION DATE]',
      lastUpdated: '[LAST UPDATED DATE]',
      contractingParty: '[LEGAL ENTITY NAME]',
      controller: '',
    },
    termsSections: [
      {
        heading: '1. Chấp nhận Điều khoản',
        paragraphs: [
          'Các Điều khoản này điều chỉnh việc truy cập và sử dụng AIVO. Bằng cách tạo tài khoản hoặc sử dụng AIVO, bạn đồng ý với các Điều khoản này. Nếu không đồng ý, vui lòng không sử dụng dịch vụ. Sự đồng ý riêng sẽ được yêu cầu khi pháp luật quy định.',
        ],
      },
      {
        heading: '2. Mô tả Dịch vụ',
        paragraphs: [
          'AIVO cung cấp công cụ thể hình, theo dõi bài tập, phân tích dinh dưỡng và chăm sóc sức khỏe tổng quát ứng dụng AI. Tính năng có thể khác biệt theo nền tảng, gói dịch vụ và phạm vi khả dụng. Chúng tôi có thể điều chỉnh, tạm ngưng hoặc ngừng tính năng phù hợp với pháp luật và các Điều khoản này.',
        ],
      },
      {
        heading: '3. Không phải lời khuyên y tế',
        paragraphs: [
          'CẢNH BÁO QUAN TRỌNG VỀ SỨC KHỎE: AIVO là nền tảng chăm sóc sức khỏe tổng quát, không phải đơn vị cung cấp dịch vụ y tế. AIVO không đưa ra chẩn đoán, điều trị, vật lý trị liệu, cấp cứu hay tư vấn y tế/dinh dưỡng có giấy phép. Nội dung chỉ mang tính thông tin và giáo dục, không thay thế lời khuyên chuyên môn. Không bỏ qua lời khuyên y tế chuyên môn vì nội dung của AIVO. Hãy tham khảo chuyên gia y tế có chuyên môn về bệnh lý hoặc chấn thương.',
        ],
      },
      {
        heading: '4. Miễn trừ nội dung do AI tạo ra',
        paragraphs: [
          'Kết quả do AI tạo ra có thể chứa thông tin sai, ước lượng calo không chính xác, phân tích động tác sai lệch, thông tin dinh dưỡng chưa đầy đủ hoặc gợi ý không phù hợp. AIVO không đảm bảo tính chính xác, đầy đủ, đáng tin cậy hoặc phù hợp. Người dùng nên xem lại kết quả và tự đánh giá trước khi hành động.',
        ],
      },
      {
        heading: '5. Rủi ro hoạt động thể chất',
        paragraphs: [
          'Tập luyện tiềm ẩn rủi ro, bao gồm căng cơ, chấn thương khớp, té ngã, quá sức, biến chứng tim mạch và các chấn thương khác. Hãy tập trong khả năng của bản thân; dừng lại nếu đau, chóng mặt hoặc có triệu chứng đáng lo ngại; tham khảo chuyên gia khi cần.',
          'Trong phạm vi tối đa được pháp luật cho phép, AIVO không chịu trách nhiệm về chấn thương phát sinh từ quyết định tập luyện độc lập của người dùng, trừ trường hợp trách nhiệm không được loại trừ theo pháp luật.',
        ],
      },
      {
        heading: '6. Miễn trừ về dinh dưỡng',
        paragraphs: [
          'Ước lượng dinh dưỡng của AI chỉ là con số xấp xỉ. Giá trị thực tế phụ thuộc vào nguyên liệu, khẩu phần, cách chế biến, thương hiệu, chất lượng ảnh và thông tin bị thiếu. AIVO không đảm bảo độ chính xác dinh dưỡng hay kết quả ăn uống cụ thể. Hãy tìm lời khuyên chuyên môn nếu bị dị ứng, bệnh lý hoặc có chế độ ăn đặc biệt.',
        ],
      },
      {
        heading: '7. Trách nhiệm của người dùng',
        paragraphs: [
          'Bạn đồng ý cung cấp thông tin tương đối chính xác, sử dụng nền tảng hợp pháp, xem lại kết quả AI, tập trong khả năng của bản thân, bảo vệ tài khoản và không cản trở dịch vụ hoặc người dùng khác.',
        ],
      },
      {
        heading: '8. Không đảm bảo kết quả',
        paragraphs: [
          'AIVO không đảm bảo giảm cân, tăng cơ, cải thiện sức khỏe hay kết quả khác. Kết quả thay đổi tùy hoàn cảnh và hành vi của từng người.',
        ],
      },
      {
        heading: '9. Đăng ký và thanh toán',
        paragraphs: [
          'Tính năng trả phí có thể yêu cầu đăng ký. Giá, chu kỳ thanh toán, điều khoản gia hạn và hạn chế trọng yếu sẽ được công bố trước khi mua. Đăng ký chỉ tự động gia hạn theo điều khoản đã hiển thị tại bước thanh toán. Việc hủy và hoàn tiền tuân thủ pháp luật áp dụng, điều khoản mua hàng và quy định của nền tảng thanh toán liên quan. [CONFIRM PROVIDERS, REFUND TERMS, AND CANCELLATION PATH].',
        ],
      },
      {
        heading: '10. Quyền sở hữu trí tuệ',
        paragraphs: [
          'Phần mềm, thương hiệu, thiết kế và tài liệu độc quyền của AIVO được bảo vệ theo luật sở hữu trí tuệ áp dụng. Người dùng nhận quyền sử dụng dịch vụ có hạn, không độc quyền và không chuyển nhượng theo các Điều khoản này. Người dùng giữ quyền sở hữu nội dung họ hợp pháp gửi lên, với các quyền hạn chế cần thiết để vận hành dịch vụ theo yêu cầu.',
        ],
      },
      {
        heading: '11. Tính sẵn sàng của dịch vụ',
        paragraphs: [
          'Chúng tôi nỗ lực cung cấp dịch vụ ổn định nhưng không thể đảm bảo hoạt động liên tục hoặc không lỗi. Bảo trì, sự cố kỹ thuật, sự kiện bảo mật hoặc hoàn cảnh ngoài tầm kiểm soát hợp lý có thể làm gián đoạn dịch vụ.',
        ],
      },
      {
        heading: '12. Miễn trừ bảo hành',
        paragraphs: [
          'Trong phạm vi tối đa được pháp luật cho phép, AIVO được cung cấp "NGUYÊN TRẠNG" và "THEO TÌNH TRẠNG HIỆN CÓ". Bảo hành ngầm định chỉ bị loại trừ trong phạm vi pháp luật cho phép. Quyền người tiêu dùng bắt buộc vẫn được giữ nguyên.',
        ],
      },
      {
        heading: '13. Giới hạn trách nhiệm',
        paragraphs: [
          'Trong phạm vi tối đa được pháp luật cho phép, AIVO và đơn vị vận hành không chịu trách nhiệm về thiệt hại gián tiếp, ngoại lệ, đặc biệt, hậu quả hoặc mang tính trừng phạt phát sinh từ việc sử dụng dịch vụ.',
          'Trong phạm vi pháp luật cho phép, tổng trách nhiệm với các yêu cầu phát sinh từ dịch vụ không vượt quá giá trị lớn hơn giữa (a) khoản tiền người dùng đã trả cho AIVO trong 12 tháng trước đó hoặc (b) 100 USD. Giới hạn này không áp dụng cho trách nhiệm không thể giới hạn theo pháp luật, bao gồm gian lận, cố ý làm sai hoặc nghĩa vụ không được loại trừ theo quy định áp dụng.',
        ],
        note: 'Cần rà soát pháp lý: Tính hiệu lực của giới hạn này và mức tối thiểu 100 USD phụ thuộc vào khu vực tài phán và luật bảo vệ người tiêu dùng; không coi là tự động có hiệu lực.',
      },
      {
        heading: '14. Bồi thường',
        paragraphs: [
          'Trong phạm vi pháp luật cho phép, người dùng đồng ý bồi thường cho AIVO trước các yêu cầu của bên thứ ba phát sinh từ sử dụng trái pháp luật, xâm phạm quyền bên thứ ba hoặc vi phạm nghiêm trọng các Điều khoản này. Điều này không áp dụng khi luật bảo vệ người tiêu dùng cấm.',
        ],
      },
      {
        heading: '15. Tạm ngưng và chấm dứt',
        paragraphs: [
          'Chúng tôi có thể tạm ngưng hoặc chấm dứt tài khoản khi cần thiết để xử lý vi phạm nghiêm trọng, gian lận, mối đe dọa bảo mật, hành vi trái pháp luật hoặc lạm dụng. Thông báo và cơ hội khắc phục sẽ được cung cấp khi phù hợp và theo yêu cầu. Người dùng có thể yêu cầu xóa tài khoản qua tính năng có sẵn hoặc Bộ phận Hỗ trợ.',
        ],
      },
      {
        heading: '16. Luật áp dụng',
        paragraphs: [
          'Các Điều khoản này chịu sự điều chỉnh của pháp luật tại [APPLICABLE JURISDICTION], không ảnh hưởng đến quyền người tiêu dùng bắt buộc. Tranh chấp được giải quyết tại tòa án hoặc cơ chế có thẩm quyền theo pháp luật áp dụng. [LEGAL REVIEW REQUIRED].',
        ],
      },
      {
        heading: '17. Thay đổi Điều khoản',
        paragraphs: [
          'Chúng tôi có thể sửa đổi các Điều khoản và thông báo thay đổi trọng yếu khi cần. Việc tiếp tục sử dụng chỉ được coi là chấp nhận khi pháp luật cho phép.',
        ],
      },
      {
        heading: '18. Liên hệ',
        paragraphs: [
          'Đội ngũ Pháp lý AIVO',
          'Email: [LEGAL CONTACT EMAIL]',
          'Đơn vị ký kết: [LEGAL ENTITY AND ADDRESS]',
        ],
      },
    ],
    contextualNotices: {
      aiOutput: {
        title: 'Thông tin do AI tạo ra',
        body: 'Nội dung này được tạo ra bởi trí tuệ nhân tạo và có thể chứa sai sót. Chỉ mang tính chất tham khảo và không thay thế lời khuyên y tế, thể hình hoặc dinh dưỡng chuyên nghiệp.',
      },
      workoutSafety: {
        title: 'Lưu ý an toàn khi tập luyện',
        body: 'Hoạt động thể chất tiềm ẩn rủi ro. Phân tích chuyển động do AI có thể không phát hiện hết lỗi hoặc động tác không an toàn. Hãy tập trong khả năng của bản thân, dừng lại nếu thấy đau hoặc khó chịu và tham khảo chuyên gia khi cần.',
        checkbox:
          'Tôi hiểu rủi ro của hoạt động thể chất và hạn chế của hướng dẫn do AI tạo ra.',
        button: 'Tiếp tục',
      },
      nutritionEstimate: {
        title: 'Ước lượng dinh dưỡng',
        body: 'Calo và giá trị dinh dưỡng là ước lượng do AI tạo ra và có thể không phản ánh giá trị thực tế. Vui lòng xem lại và điều chỉnh trước khi lưu.',
      },
    },
  },
};

export function getPolicyContent(locale: Locale): LocalizedPolicyContent {
  return POLICY_CONTENT[locale];
}
