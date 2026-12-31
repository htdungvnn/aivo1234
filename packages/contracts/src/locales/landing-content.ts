import type { Locale } from './types';

const FEATURES = [
  {
    icon: 'calendar_month',
    titleKey: 'landing.features.plansTitle',
    descriptionKey: 'landing.features.plansDescription',
    preview: 'plans',
  },
  {
    icon: 'videocam',
    titleKey: 'landing.features.coachTitle',
    descriptionKey: 'landing.features.coachDescription',
    preview: 'coach',
  },
  {
    icon: 'photo_camera',
    titleKey: 'landing.features.nutritionTitle',
    descriptionKey: 'landing.features.nutritionDescription',
    preview: 'nutrition',
  },
  {
    icon: 'monitoring',
    titleKey: 'landing.features.progressTitle',
    descriptionKey: 'landing.features.progressDescription',
    preview: 'progress',
  },
] as const;

const STEPS = [
  { titleKey: 'landing.steps.profileTitle', descriptionKey: 'landing.steps.profileDescription' },
  { titleKey: 'landing.steps.planTitle', descriptionKey: 'landing.steps.planDescription' },
  { titleKey: 'landing.steps.trainTitle', descriptionKey: 'landing.steps.trainDescription' },
  { titleKey: 'landing.steps.reviewTitle', descriptionKey: 'landing.steps.reviewDescription' },
] as const;

const COACH_HIGHLIGHTS = [
  { titleKey: 'landing.coach.poseTitle', descriptionKey: 'landing.coach.poseDescription' },
  { titleKey: 'landing.coach.repCountTitle', descriptionKey: 'landing.coach.repCountDescription' },
  { titleKey: 'landing.coach.formTitle', descriptionKey: 'landing.coach.formDescription' },
  { titleKey: 'landing.coach.summaryTitle', descriptionKey: 'landing.coach.summaryDescription' },
] as const;

const NUTRITION_POINTS = [
  'landing.nutrition.photoLogging',
  'landing.nutrition.calorieEstimates',
  'landing.nutrition.personalizedPlans',
] as const;

const MEAL_FLOW = [
  { labelKey: 'landing.nutrition.flowPhoto', accent: false },
  { labelKey: 'landing.nutrition.flowAnalysis', accent: true },
  { labelKey: 'landing.nutrition.flowEstimated', accent: false },
  { labelKey: 'landing.nutrition.flowConfirm', accent: false },
  { labelKey: 'landing.nutrition.flowLog', accent: 'solid' },
] as const;

const PLANNER_ITEMS = [
  { time: '07:00', titleKey: 'landing.planner.breakfast', icon: 'restaurant', statusKey: 'landing.planner.completed', actionKey: 'landing.planner.view', current: false },
  { time: '09:00', titleKey: 'landing.planner.workout', icon: 'fitness_center', statusKey: 'landing.planner.completed', actionKey: 'landing.planner.summary', current: false },
  { time: '12:00', titleKey: 'landing.planner.lunch', icon: 'restaurant', statusKey: 'landing.planner.pending', actionKey: 'landing.planner.logMeal', current: true },
  { time: '18:00', titleKey: 'landing.planner.walking', icon: 'directions_walk', statusKey: 'landing.planner.pending', actionKey: 'landing.planner.start', current: true },
] as const;

const PRIVACY_CARDS = [
  { icon: 'privacy_tip', titleKey: 'landing.privacy.controlTitle', descriptionKey: 'landing.privacy.controlDescription' },
  { icon: 'videocam', titleKey: 'landing.privacy.cameraTitle', descriptionKey: 'landing.privacy.cameraDescription' },
  { icon: 'verified_user', titleKey: 'landing.privacy.transparentTitle', descriptionKey: 'landing.privacy.transparentDescription' },
] as const;

const PLANS = [
  {
    nameKey: 'landing.plans.freeName',
    badgeKey: 'landing.plans.freeBadge',
    badgeClass: 'bg-[#282a2d] text-[#9ca3af]',
    priceKey: 'landing.plans.freePrice',
    noteKey: null,
    descriptionKey: 'landing.plans.freeDescription',
    featureKeys: [
      'landing.plans.freeFeature1',
      'landing.plans.freeFeature2',
      'landing.plans.freeFeature3',
    ],
    ctaKey: 'landing.plans.freeCta',
    featured: false,
  },
  {
    nameKey: 'landing.plans.proName',
    badgeKey: 'landing.plans.proBadge',
    badgeClass: 'bg-[#ff6b00] text-white',
    priceKey: 'landing.plans.proPrice',
    noteKey: 'landing.plans.proNote',
    descriptionKey: 'landing.plans.proDescription',
    featureKeys: [
      'landing.plans.proFeature1',
      'landing.plans.proFeature2',
      'landing.plans.proFeature3',
      'landing.plans.proFeature4',
    ],
    ctaKey: 'landing.plans.proCta',
    featured: true,
  },
  {
    nameKey: 'landing.plans.premiumName',
    badgeKey: 'landing.plans.premiumBadge',
    badgeClass: 'border border-[#ff6b00]/30 bg-[#ff6b00]/15 text-[#ffb693]',
    priceKey: 'landing.plans.premiumPrice',
    noteKey: null,
    descriptionKey: 'landing.plans.premiumDescription',
    featureKeys: [
      'landing.plans.premiumFeature1',
      'landing.plans.premiumFeature2',
      'landing.plans.premiumFeature3',
    ],
    ctaKey: 'landing.plans.premiumCta',
    featured: false,
  },
] as const;

const FAQS = [
  { questionKey: 'landing.faq.q1', answerKey: 'landing.faq.a1' },
  { questionKey: 'landing.faq.q2', answerKey: 'landing.faq.a2' },
  { questionKey: 'landing.faq.q3', answerKey: 'landing.faq.a3' },
  { questionKey: 'landing.faq.q4', answerKey: 'landing.faq.a4' },
  { questionKey: 'landing.faq.q5', answerKey: 'landing.faq.a5' },
  { questionKey: 'landing.faq.q6', answerKey: 'landing.faq.a6' },
  { questionKey: 'landing.faq.q7', answerKey: 'landing.faq.a7' },
  { questionKey: 'landing.faq.q8', answerKey: 'landing.faq.a8' },
] as const;

const NAV_LINKS = [
  { labelKey: 'landing.nav.features', href: '#features' },
  { labelKey: 'landing.nav.howItWorks', href: '#how-it-works' },
  { labelKey: 'landing.nav.aiCoach', href: '#ai-coach' },
  { labelKey: 'landing.nav.nutrition', href: '#nutrition' },
  { labelKey: 'landing.nav.price', href: '#pricing' },
  { labelKey: 'landing.nav.faq', href: '#faq' },
] as const;

export const LANDING_CONTENT = {
  en: {
    navLinks: NAV_LINKS.map((item) => ({ label: item.labelKey, href: item.href })),
    features: FEATURES.map((item) => ({ ...item, title: item.titleKey, description: item.descriptionKey })),
    steps: STEPS.map((item) => ({ title: item.titleKey, description: item.descriptionKey })),
    coachHighlights: COACH_HIGHLIGHTS.map((item) => ({ title: item.titleKey, description: item.descriptionKey })),
    nutritionPoints: [...NUTRITION_POINTS],
    mealFlow: MEAL_FLOW.map((item) => ({ label: item.labelKey, accent: item.accent })),
    plannerItems: PLANNER_ITEMS.map((item) => ({ ...item, title: item.titleKey, status: item.statusKey, action: item.actionKey })),
    privacyCards: PRIVACY_CARDS.map((item) => ({ ...item, title: item.titleKey, description: item.descriptionKey })),
    plans: PLANS.map((item) => ({ ...item, name: item.nameKey, badge: item.badgeKey, price: item.priceKey, note: item.noteKey, description: item.descriptionKey, features: [...item.featureKeys], cta: item.ctaKey })),
    faqs: FAQS.map((item) => ({ question: item.questionKey, answer: item.answerKey })),
    legends: [
      { labelKey: 'landing.dashboard.weight', value: '68.4 kg (-1.2)', color: '#ff6b00' },
      { labelKey: 'landing.dashboard.muscle', value: '42.8% (+1.4%)', color: '#10b981' },
      { labelKey: 'landing.dashboard.bodyFat', value: '16.2% (-0.8%)', color: '#38bdf8' },
    ],
    macros: [
      { labelKey: 'landing.nutrition.protein', value: '~35g' },
      { labelKey: 'landing.nutrition.carbs', value: '~65g' },
      { labelKey: 'landing.nutrition.fat', value: '~15g' },
    ],
  },
  vi: {
    navLinks: NAV_LINKS.map((item) => ({ label: item.labelKey, href: item.href })),
    features: FEATURES.map((item) => ({ ...item, title: item.titleKey, description: item.descriptionKey })),
    steps: STEPS.map((item) => ({ title: item.titleKey, description: item.descriptionKey })),
    coachHighlights: COACH_HIGHLIGHTS.map((item) => ({ title: item.titleKey, description: item.descriptionKey })),
    nutritionPoints: [...NUTRITION_POINTS],
    mealFlow: MEAL_FLOW.map((item) => ({ label: item.labelKey, accent: item.accent })),
    plannerItems: PLANNER_ITEMS.map((item) => ({ ...item, title: item.titleKey, status: item.statusKey, action: item.actionKey })),
    privacyCards: PRIVACY_CARDS.map((item) => ({ ...item, title: item.titleKey, description: item.descriptionKey })),
    plans: PLANS.map((item) => ({ ...item, name: item.nameKey, badge: item.badgeKey, price: item.priceKey, note: item.noteKey, description: item.descriptionKey, features: [...item.featureKeys], cta: item.ctaKey })),
    faqs: FAQS.map((item) => ({ question: item.questionKey, answer: item.answerKey })),
    legends: [
      { labelKey: 'landing.dashboard.weight', value: '68.4 kg (-1.2)', color: '#ff6b00' },
      { labelKey: 'landing.dashboard.muscle', value: '42.8% (+1.4%)', color: '#10b981' },
      { labelKey: 'landing.dashboard.bodyFat', value: '16.2% (-0.8%)', color: '#38bdf8' },
    ],
    macros: [
      { labelKey: 'landing.nutrition.protein', value: '~35g' },
      { labelKey: 'landing.nutrition.carbs', value: '~65g' },
      { labelKey: 'landing.nutrition.fat', value: '~15g' },
    ],
  },
} as const satisfies Record<Locale, unknown>;

export function getLandingContent(locale: Locale) {
  return LANDING_CONTENT[locale];
}
