import { POLICY_ROUTES } from "@aivo/contracts";
import { useState } from "react";

export type LandingPageProps = {
  authStatus?: "loading" | "signed-out" | "signed-in" | "unavailable";
  userEmail?: string;
  onOpenLogin?: () => void;
  onOpenAccount?: () => void;
  onOpenFaq?: () => void;
  onOpenSupport?: () => void;
  onOpenPrivacyPolicy?: () => void;
  onOpenTermsOfService?: () => void;
};

type IconProps = {
  name: string;
  className?: string;
  size?: number;
};

function Icon({ name, className = "", size }: IconProps) {
  return (
    <span
      aria-hidden="true"
      className={`icon ${className}`}
      style={size ? { fontSize: `${size}px` } : undefined}
    >
      {name}
    </span>
  );
}

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "AI Coach", href: "#ai-coach" },
  { label: "Nutrition", href: "#nutrition" },
  { label: "Price", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

const features = [
  {
    icon: "calendar_month",
    title: "Personalized Fitness Plans",
    description:
      "Adaptive weekly workout schedules built around your fitness level, available time, and personal goals.",
    preview: (
      <div className="space-y-2 rounded-lg border border-white/5 bg-[#111317] p-3 text-xs">
        <div className="flex items-center justify-between text-[#9ca3af]">
          <span>Mon • Strength</span>
          <span className="text-[#ffb693]">Done</span>
        </div>
        <div className="flex items-center justify-between text-white">
          <span>Wed • Mobility</span>
          <span className="font-semibold text-[#ff6b00]">Today</span>
        </div>
      </div>
    ),
  },
  {
    icon: "videocam",
    title: "Real-Time AI Workout Coach",
    description:
      "Camera-based pose tracking counts repetitions automatically and provides live form guidance.",
    preview: (
      <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
        <span>Rep Counter</span>
        <span className="rounded-full bg-[#ff6b00]/20 px-2.5 py-1 font-semibold text-[#ff6b00]">
          08 / 12
        </span>
      </div>
    ),
  },
  {
    icon: "photo_camera",
    title: "Smarter Nutrition Tracking",
    description:
      "Snap a photo of your meal to get instant AI-estimated calories and macronutrient breakdowns.",
    preview: (
      <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
        <span>Meal Scan</span>
        <span className="text-[#ffb693]">~550 kcal</span>
      </div>
    ),
  },
  {
    icon: "monitoring",
    title: "Understand Your Progress",
    description:
      "Visualize your consistency, weight trends, and daily activity completion in one clear dashboard.",
    preview: (
      <div className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#111317] p-3 text-xs text-white">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#282a2d]">
          <div className="h-full w-3/4 rounded-full bg-[#ff6b00]" />
        </div>
        <span>75%</span>
      </div>
    ),
  },
];

const steps = [
  {
    title: "Create Your Profile",
    description: "Share your goals, fitness level, and preferences in minutes.",
  },
  {
    title: "Get Your AI Plan",
    description:
      "Receive a tailored workout and nutrition routine built around your day.",
  },
  {
    title: "Train & Track",
    description:
      "Follow guided workouts with live rep counting and log meals with a photo.",
  },
  {
    title: "Review & Improve",
    description:
      "Track your trends and let AIVO refine your plan as you progress.",
  },
];

const coachHighlights = [
  {
    title: "Camera-based pose tracking",
    description: "Real-time skeletal keypoint detection during your sets.",
  },
  {
    title: "Automatic rep counting",
    description: "Focus on your movement while AIVO counts every repetition.",
  },
  {
    title: "Exercise form guidance",
    description:
      "Clear visual and audio cues to help you maintain proper posture.",
  },
  {
    title: "Workout summaries & voice controls",
    description:
      "Hands-free camera and voice controls with instant post-session recaps.",
  },
];

const nutritionPoints = [
  "Photo-based meal logging",
  "Calorie estimates & macronutrient tracking",
  "Personalized meal plans & daily nutrition overview",
];

const mealFlow = [
  { label: "Food photo", accent: false },
  { label: "AI analysis", accent: true },
  { label: "Estimated nutrition", accent: false },
  { label: "User confirmation", accent: false },
  { label: "Meal log", accent: "solid" },
] as const;

const plannerItems = [
  {
    time: "07:00",
    title: "Breakfast",
    icon: "restaurant",
    status: "Completed",
    action: "View",
    current: false,
  },
  {
    time: "09:00",
    title: "Workout",
    icon: "fitness_center",
    status: "Completed",
    action: "Summary",
    current: false,
  },
  {
    time: "12:00",
    title: "Lunch",
    icon: "restaurant",
    status: "Pending",
    action: "Log Meal",
    current: true,
  },
  {
    time: "18:00",
    title: "Walking",
    icon: "directions_walk",
    status: "Pending",
    action: "Start",
    current: true,
  },
];

const privacyCards = [
  {
    icon: "privacy_tip",
    title: "User Control",
    description:
      "Review and manage your personal fitness and nutrition information at any time.",
  },
  {
    icon: "videocam",
    title: "Camera Privacy",
    description:
      "Camera-based coaching is designed around on-device pose analysis.",
  },
  {
    icon: "verified_user",
    title: "Transparent AI",
    description:
      "Nutrition estimates can be reviewed and corrected before saving to your log.",
  },
];

const plans = [
  {
    name: "Free",
    badge: "MVP",
    badgeClass: "bg-[#282a2d] text-[#9ca3af]",
    price: "0đ / tháng",
    note: "",
    description: "Start building your daily fitness and nutrition routine.",
    features: [
      "Daily activity & meal logging",
      "Basic progress overview",
      "Limited AI coach suggestions",
    ],
    cta: "Get Started Free",
    featured: false,
  },
  {
    name: "AIVO Pro",
    badge: "Gói chủ lực • Most Popular",
    badgeClass: "bg-[#ff6b00] text-white",
    price: "99.000đ / tháng",
    note: "hoặc 799.000đ / năm (Tiết kiệm 33%)",
    description: "Full AI-powered workout coaching and smart meal tracking.",
    features: [
      "Unlimited AI Workout Coach (camera pose & rep counting)",
      "AI Meal & Calorie Scanner",
      "Adaptive daily & weekly plans",
      "Full 30-day health trend analytics",
    ],
    cta: "Choose AIVO Pro",
    featured: true,
  },
  {
    name: "Premium",
    badge: "Giai đoạn tiếp theo • Coming Soon",
    badgeClass: "border border-[#ff6b00]/30 bg-[#ff6b00]/15 text-[#ffb693]",
    price: "199.000đ / tháng",
    note: "",
    description:
      "Deep personalization and next-generation AI health intelligence.",
    features: [
      "Everything in AIVO Pro",
      "Advanced recovery & biometric insights",
      "Priority AI coaching & custom meal plans",
    ],
    cta: "Notify Me",
    featured: false,
  },
];

const faqs = [
  {
    question: "1. What is AIVO?",
    answer:
      "AIVO is an AI-powered personal fitness and nutrition coach that helps you plan workouts, track form, and log meals in one place.",
  },
  {
    question: "2. How does AI workout coaching work?",
    answer:
      "Using your phone's camera, AIVO detects body keypoints in real time to guide your posture and track your workout progress.",
  },
  {
    question: "3. Can AIVO count workout repetitions?",
    answer:
      "Yes. AIVO automatically counts repetitions for supported exercises so you can stay focused on your form.",
  },
  {
    question: "4. How accurate is AI food analysis?",
    answer:
      "AI food estimates are approximate and intended as a convenient starting point. You can review and adjust portions or ingredients before saving.",
  },
  {
    question: "5. Do I need gym equipment?",
    answer:
      "No. AIVO adapts to your environment, whether you are training at home with bodyweight or at a full gym.",
  },
  {
    question: "6. Can I customize my fitness plan?",
    answer:
      "Yes. You can adjust your schedule, preferred workout days, and fitness goals at any time.",
  },
  {
    question: "7. Is AIVO a medical application?",
    answer:
      "No. AIVO is a general fitness and nutrition wellness companion and is not a medical application.",
  },
  {
    question: "8. How is my camera used?",
    answer:
      "Camera-based movement analysis is designed to work on-device to provide real-time rep counting and form feedback.",
  },
];

function StepConnectors() {
  return (
    <>
      {[25, 50, 75].map((left) => (
        <div
          key={left}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center lg:flex"
          style={{ left: `${left}%` }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]/70" />
          <span className="h-[2px] w-3 bg-[#ff6b00]/40" />
          <Icon name="arrow_forward" size={14} className="text-[#ff6b00]" />
        </div>
      ))}
    </>
  );
}

function Header({
  authStatus = "signed-out",
  onOpenLogin,
  onOpenAccount,
}: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isSignedIn = authStatus === "signed-in";
  const handleAuthAction = () => {
    setMenuOpen(false);
    if (isSignedIn) onOpenAccount?.();
    else onOpenLogin?.();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#111317]/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <a
          href="#"
          className="flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white"
          aria-label="AIVO Home"
        >
          <img
            src="/aivo-logo.svg"
            alt="AIVO"
            className="h-8 w-8 rounded-lg object-contain"
          />
          <span>AIVO</span>
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[#9ca3af] transition-colors duration-200 hover:text-[#ff6b00]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#cta"
            onClick={(event) => {
              event.preventDefault();
              handleAuthAction();
            }}
            className="hidden items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-[#9ca3af] transition-colors duration-200 hover:text-white md:inline-flex"
          >
            {isSignedIn ? "Account" : "Sign In"}
          </a>
          <a
            href="#cta"
            onClick={(event) => {
              event.preventDefault();
              handleAuthAction();
            }}
            className="inline-flex items-center justify-center rounded-full bg-[#ff6b00] px-5 py-2.5 text-sm font-semibold text-white shadow-primary-glow transition-all duration-200 hover:bg-[#e55f00] active:scale-95"
          >
            {isSignedIn ? "Account" : "Get Started"}
          </a>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-white transition-colors hover:bg-[#1a1c1f] md:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="space-y-3 border-t border-white/10 bg-[#1a1c1f] px-6 py-4 shadow-md md:hidden">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-[#9ca3af] hover:text-[#ff6b00]"
            >
              {link.label}
            </a>
          ))}
          <div className="flex items-center gap-3 pt-2">
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                handleAuthAction();
              }}
              className="flex-1 rounded-full border border-white/10 bg-[#111317] py-2.5 text-center text-sm font-semibold text-white"
            >
              {isSignedIn ? "Account" : "Sign In"}
            </a>
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                handleAuthAction();
              }}
              className="flex-1 rounded-full bg-[#ff6b00] py-2.5 text-center text-sm font-semibold text-white"
            >
              {isSignedIn ? "Account" : "Get Started"}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

function Hero({ onOpenLogin, onOpenAccount, isSignedIn }: {
  onOpenLogin?: () => void;
  onOpenAccount?: () => void;
  isSignedIn: boolean;
}) {
  return (
    <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(255,107,0,0.16),transparent_55%),radial-gradient(ellipse_at_20%_75%,rgba(255,107,0,0.09),transparent_50%)] blur-sm" />
      <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#ff6b00]/15 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -left-24 h-80 w-80 rounded-full bg-[#ff6b00]/10 blur-3xl" />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 text-center lg:col-span-6 lg:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ff6b00]/30 bg-[#ff6b00]/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#ff6b00]">
            <Icon name="auto_awesome" size={16} />
            <span>AI-Powered Fitness &amp; Nutrition</span>
          </div>
          <h1 className="font-display text-4xl font-bold leading-[1.15] tracking-[-0.02em] text-white lg:text-[56px] lg:leading-[64px]">
            Your Personal AI Fitness Coach. Built Around You.
          </h1>
          <p className="mx-auto max-w-xl text-lg leading-7 text-[#9ca3af] lg:mx-0">
            Train smarter, eat better, and understand your progress with
            personalized AI coaching.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row lg:justify-start">
            <a
              href="#cta"
              onClick={(event) => {
                event.preventDefault();
                if (isSignedIn) onOpenAccount?.();
                else onOpenLogin?.();
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ff6b00] px-7 py-3.5 text-sm font-semibold text-white shadow-primary-glow transition-all duration-200 hover:bg-[#e55f00] active:scale-95 sm:w-auto"
            >
              <span>{isSignedIn ? "View Account" : "Get Started"}</span>
              <Icon name="arrow_forward" size={18} />
            </a>
            <a
              href="#features"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/10 bg-[#1a1c1f] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#282a2d] active:scale-95 sm:w-auto"
            >
              Explore Features
            </a>
          </div>
        </div>

        <div className="relative flex min-h-[480px] items-center justify-center lg:col-span-6 sm:min-h-[540px]">
          <div className="absolute left-0 top-12 z-10 hidden w-56 -rotate-6 rounded-xl border border-white/10 bg-[#0c0e11] p-3 shadow-ambient sm:block lg:-left-4">
            <div className="space-y-3 rounded-lg bg-[#1a1c1f] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  Health Dashboard
                </span>
                <Icon name="monitoring" size={18} className="text-[#ff6b00]" />
              </div>
              <div className="space-y-1.5 rounded-lg border border-white/5 bg-[#0c0e11] p-3">
                <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                  Daily Activity
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  84%
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#282a2d]">
                  <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                  <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                    Active
                  </span>
                  <span className="font-display text-lg font-semibold text-white">
                    42m
                  </span>
                </div>
                <div className="rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                  <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                    Goal
                  </span>
                  <span className="font-display text-lg font-semibold text-[#ff6b00]">
                    On Track
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-20 w-64 rounded-xl border border-white/15 bg-[#0c0e11] p-3 shadow-ambient-lg sm:w-72">
            <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-lg bg-[#111317] p-4 text-white">
              <img
                src="/images/ai-coach-squat.jpg"
                alt="AI workout coach tracking a squat"
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full border border-white/10 bg-[#0c0e11]/70 px-2.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-md">
                  AI Coach
                </span>
                <span className="rounded-full bg-[#ff6b00] px-2.5 py-1 text-xs font-semibold tracking-wide">
                  Live
                </span>
              </div>
              <div className="relative z-10 space-y-2">
                <div className="rounded-lg border border-white/10 bg-[#0c0e11]/90 p-3 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                      Squat
                    </span>
                    <span className="font-display text-lg font-semibold text-[#ff6b00]">
                      08 / 12
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-[#ffb693]">
                    <Icon name="check_circle" size={16} />
                    <span>Keep your back neutral</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-8 right-0 z-10 hidden w-56 rotate-6 rounded-xl border border-white/10 bg-[#0c0e11] p-3 shadow-ambient sm:block lg:-right-4">
            <div className="space-y-3 rounded-lg bg-[#1a1c1f] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  AI Nutrition
                </span>
                <Icon name="restaurant" size={18} className="text-[#ff6b00]" />
              </div>
              <div className="h-24 overflow-hidden rounded-lg">
                <img
                  src="/images/meal-salmon.jpg"
                  alt="Grilled salmon quinoa bowl"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1 rounded-lg border border-white/5 bg-[#0c0e11] p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                    Est. Calories
                  </span>
                  <span className="text-sm font-semibold text-white">
                    ~550 kcal
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-xs font-semibold tracking-wide text-[#9ca3af]">
                  <span>P: 35g</span>
                  <span>C: 65g</span>
                  <span>F: 15g</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Everything You Need to Reach Your Goals
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            One intelligent companion for training, nutrition, and personal
            progress.
          </p>
        </div>
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col justify-between space-y-6 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff6b00]/15 text-[#ff6b00]">
                  <Icon name={feature.icon} />
                </div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="text-sm leading-5 text-[#9ca3af]">
                  {feature.description}
                </p>
              </div>
              {feature.preview}
            </div>
          ))}
          <StepConnectors />
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Your Fitness Journey, Simplified
          </h2>
        </div>
        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <div
              key={step.title}
              className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#ff6b00] text-sm font-semibold text-white">
                {index + 1}
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                {step.title}
              </h3>
              <p className="text-sm leading-5 text-[#9ca3af]">
                {step.description}
              </p>
            </div>
          ))}
          <StepConnectors />
        </div>
      </div>
    </section>
  );
}

function AiCoachShowcase() {
  return (
    <section id="ai-coach" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="flex justify-center lg:col-span-6">
          <div className="w-72 rounded-xl border border-white/15 bg-[#1a1c1f] p-3.5 shadow-ambient-lg sm:w-80">
            <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-lg bg-[#111317] p-4 text-white">
              <img
                src="/images/ai-coach-squat.jpg"
                alt="Camera-based AI squat coaching"
                className="absolute inset-0 h-full w-full object-cover opacity-55"
              />
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
                viewBox="0 0 200 350"
              >
                <circle cx="100" cy="80" r="5" fill="#ff6b00" />
                <circle cx="78" cy="118" r="4" fill="#ff6b00" />
                <circle cx="122" cy="118" r="4" fill="#ff6b00" />
                <circle cx="72" cy="175" r="4" fill="#ff6b00" />
                <circle cx="128" cy="175" r="4" fill="#ff6b00" />
                <circle cx="78" cy="240" r="4" fill="#ff6b00" />
                <circle cx="122" cy="240" r="4" fill="#ff6b00" />
                <path
                  d="M100 80 L78 118 L72 175 L78 240 M100 80 L122 118 L128 175 L122 240 M78 118 L122 118 M72 175 L128 175"
                  stroke="#ff6b00"
                  strokeDasharray="4 3"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="relative z-10 flex items-center justify-between">
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0c0e11]/75 px-3 py-1 text-xs font-semibold tracking-wide backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-[#ff6b00]" />
                  <span>04:18</span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0c0e11]/75 backdrop-blur-md">
                    <Icon name="volume_up" size={16} />
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#0c0e11]/75 backdrop-blur-md">
                    <Icon name="pause" size={16} />
                  </span>
                </div>
              </div>
              <div className="relative z-10 space-y-2 rounded-xl border border-white/10 bg-[#0c0e11]/95 p-4 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      Exercise
                    </span>
                    <span className="font-display text-xl font-semibold text-white">
                      Squat
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      Reps
                    </span>
                    <span className="font-display text-2xl font-semibold text-[#ff6b00]">
                      08 / 12
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 border-t border-white/10 pt-2 text-sm font-semibold text-[#ffb693]">
                  <Icon name="check_circle" size={18} />
                  <span>Keep your back neutral</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Your AI Coach. Right in Your Pocket.
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            Turn your phone into an intelligent workout companion with
            camera-based movement tracking.
          </p>
          <ul className="space-y-4 pt-2">
            {coachHighlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <Icon name="check_circle" className="mt-0.5 text-[#ff6b00]" />
                <div>
                  <span className="block text-sm font-semibold text-white">
                    {item.title}
                  </span>
                  <span className="text-sm text-[#9ca3af]">
                    {item.description}
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-4">
            <Icon name="verified_user" className="text-[#ff6b00]" />
            <p className="text-sm text-[#9ca3af]">
              Camera-based movement analysis is designed to work on-device.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function NutritionShowcase() {
  return (
    <section id="nutrition" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Know What's on Your Plate.
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            Capture your meal, review AI-estimated nutrition information, and
            stay aligned with your goals.
          </p>
          <ul className="space-y-3">
            {nutritionPoints.map((point) => (
              <li
                key={point}
                className="flex items-center gap-3 text-base text-[#e2e4e9]"
              >
                <Icon
                  name="check_circle"
                  size={20}
                  className="text-[#ff6b00]"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <div className="pt-4">
            <span className="mb-3 block text-xs font-semibold tracking-wide text-[#9ca3af]">
              How Meal Logging Works
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {mealFlow.map((item, index) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide ${
                      item.accent === "solid"
                        ? "bg-[#ff6b00] text-white"
                        : item.accent
                          ? "border border-[#ff6b00]/30 bg-[#ff6b00]/20 text-[#ff6b00]"
                          : "border border-white/10 bg-[#1a1c1f] text-[#e2e4e9]"
                    }`}
                  >
                    {item.label}
                  </span>
                  {index < mealFlow.length - 1 && (
                    <Icon
                      name="arrow_forward"
                      size={16}
                      className="text-[#9ca3af]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-6">
          <div className="w-full max-w-sm space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-4 shadow-ambient-lg">
            <div className="relative h-56 overflow-hidden rounded-lg">
              <img
                src="/images/nutrition-bowl.jpg"
                alt="Grilled chicken bowl with sweet potatoes and greens"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-[#0c0e11]/85 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur-md">
                AI Meal Analysis
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-semibold text-white">
                    Grilled Chicken Bowl
                  </h3>
                  <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                    Illustrative estimates • Review before saving
                  </span>
                </div>
                <span className="rounded-full bg-[#ff6b00]/20 px-3 py-1 text-sm font-semibold text-[#ff6b00]">
                  ~550 kcal
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[
                  { label: "Protein", value: "~35g" },
                  { label: "Carbs", value: "~65g" },
                  { label: "Fat", value: "~15g" },
                ].map((macro) => (
                  <div
                    key={macro.label}
                    className="rounded-lg border border-white/5 bg-[#111317] p-3 text-center"
                  >
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {macro.label}
                    </span>
                    <span className="font-display text-xl font-semibold text-white">
                      {macro.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HealthDashboard() {
  return (
    <section className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            See the Bigger Picture of Your Health.
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            Bring your fitness goals, daily activities, and health trends
            together in one clear view.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient md:col-span-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  30-Day Overview
                </span>
                <h3 className="font-display text-xl font-semibold text-white">
                  Body Health Trends (30 Days)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {[
                  {
                    label: "Weight",
                    value: "68.4 kg (-1.2)",
                    color: "#ff6b00",
                  },
                  { label: "Muscle", value: "42.8% (+1.4%)", color: "#10b981" },
                  {
                    label: "Body Fat",
                    value: "16.2% (-0.8%)",
                    color: "#38bdf8",
                  },
                ].map((legend) => (
                  <div
                    key={legend.label}
                    className="flex items-center gap-2 rounded-lg border border-white/5 bg-[#111317] px-2.5 py-1 text-xs"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: legend.color }}
                    />
                    <span className="text-[#e2e4e9]">{legend.label}</span>
                    <span style={{ color: legend.color }}>{legend.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative pt-2">
              <svg
                className="h-48 w-full overflow-visible"
                viewBox="0 0 600 180"
                fill="none"
              >
                <defs>
                  <linearGradient id="grad-weight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#ff6b00" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-muscle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="grad-fat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                  <filter
                    id="glow-orange"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter
                    id="glow-emerald"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <filter
                    id="glow-cyan"
                    x="-50%"
                    y="-50%"
                    width="200%"
                    height="200%"
                  >
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                <line
                  x1="40"
                  y1="25"
                  x2="580"
                  y2="25"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="65"
                  x2="580"
                  y2="65"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="105"
                  x2="580"
                  y2="105"
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
                <line
                  x1="40"
                  y1="145"
                  x2="580"
                  y2="145"
                  stroke="rgba(255,255,255,0.1)"
                />
                <text
                  x="32"
                  y="29"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  High
                </text>
                <text
                  x="32"
                  y="69"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  Mid
                </text>
                <text
                  x="32"
                  y="109"
                  fill="#9ca3af"
                  fontSize="10"
                  textAnchor="end"
                  fontFamily="Inter, sans-serif"
                >
                  Low
                </text>
                <text
                  x="55"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  Week 1
                </text>
                <text
                  x="225"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  Week 2
                </text>
                <text
                  x="395"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  Week 3
                </text>
                <text
                  x="565"
                  y="166"
                  fill="#9ca3af"
                  fontSize="11"
                  textAnchor="middle"
                  fontFamily="Inter, sans-serif"
                >
                  Week 4
                </text>
                <path
                  d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104 L 565 145 L 55 145 Z"
                  fill="url(#grad-weight)"
                />
                <path
                  d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42 L 565 145 L 55 145 Z"
                  fill="url(#grad-muscle)"
                />
                <path
                  d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128 L 565 145 L 55 145 Z"
                  fill="url(#grad-fat)"
                />
                <path
                  d="M 55 42 C 125 44, 165 56, 225 62 C 285 68, 335 76, 395 85 C 455 94, 505 98, 565 104"
                  stroke="#ff6b00"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 55 112 C 125 108, 165 98, 225 92 C 285 86, 335 74, 395 66 C 455 58, 505 48, 565 42"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 55 78 C 125 82, 165 86, 225 95 C 285 104, 335 108, 395 115 C 455 122, 505 124, 565 128"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  fill="none"
                />
                <circle
                  cx="565"
                  cy="104"
                  r="5"
                  fill="#ff6b00"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-orange)"
                />
                <circle
                  cx="565"
                  cy="42"
                  r="5"
                  fill="#10b981"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-emerald)"
                />
                <circle
                  cx="565"
                  cy="128"
                  r="5"
                  fill="#38bdf8"
                  stroke="#1a1c1f"
                  strokeWidth="2"
                  filter="url(#glow-cyan)"
                />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:col-span-5">
            <div className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  Fitness Goal Progress
                </span>
                <span className="text-sm font-semibold text-[#ff6b00]">
                  82%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#282a2d]">
                <div className="h-full w-4/5 rounded-full bg-[#ff6b00]" />
              </div>
              <p className="text-sm text-[#9ca3af]">
                4 of 5 weekly workouts completed
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1 rounded-xl border border-white/10 bg-[#1a1c1f] p-5 shadow-ambient">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  Daily Activity
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  8,420
                </div>
                <span className="text-sm text-[#ffb693]">Steps today</span>
              </div>
              <div className="space-y-1 rounded-xl border border-white/10 bg-[#1a1c1f] p-5 shadow-ambient">
                <span className="text-xs font-semibold tracking-wide text-[#9ca3af]">
                  Nutrition
                </span>
                <div className="font-display text-2xl font-semibold text-white">
                  1,950
                </div>
                <span className="text-sm text-[#9ca3af]">kcal logged</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DailyPlanner() {
  return (
    <section className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            A Plan That Fits Your Life.
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            Stay organized with personalized daily workouts, meals, and
            activities.
          </p>
        </div>
        <div className="lg:col-span-7">
          <div className="space-y-4 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient-lg">
            {plannerItems.map((item) => (
              <div
                key={item.title}
                className={`flex items-center justify-between rounded-xl p-4 ${
                  item.current
                    ? "border border-white/10 bg-[#1e2023]"
                    : "border border-white/5 bg-[#111317]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#ff6b00]/15 text-[#ff6b00]">
                    <Icon name={item.icon} />
                  </span>
                  <div>
                    <span className="block text-xs font-semibold tracking-wide text-[#9ca3af]">
                      {item.time}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {item.title}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
                      item.current
                        ? "bg-[#282a2d] text-[#9ca3af]"
                        : "bg-[#ff6b00]/15 text-[#ffb693]"
                    }`}
                  >
                    {item.status}
                  </span>
                  <button
                    type="button"
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                      item.current
                        ? "bg-[#ff6b00] text-white hover:bg-[#e55f00]"
                        : "border border-white/10 bg-[#1a1c1f] text-[#e2e4e9] hover:bg-[#282a2d]"
                    }`}
                  >
                    {item.action}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Privacy() {
  return (
    <section className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-14 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Your Health Journey Is Personal.
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            AIVO is designed to give you control over your fitness and nutrition
            information.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {privacyCards.map((card) => (
            <div
              key={card.title}
              className="space-y-3 rounded-xl border border-white/10 bg-[#1a1c1f] p-6 shadow-ambient"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ff6b00]/15 text-[#ff6b00]">
                <Icon name={card.icon} />
              </span>
              <h3 className="font-display text-xl font-semibold text-white">
                {card.title}
              </h3>
              <p className="text-sm leading-5 text-[#9ca3af]">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Pricing({ onAuthAction, isSignedIn }: {
  onAuthAction?: () => void;
  isSignedIn: boolean;
}) {
  return (
    <section id="pricing" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto mb-16 max-w-2xl space-y-3 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ff6b00]/30 bg-[#ff6b00]/15 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#ff6b00]">
            <span>PRICING</span>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Simple, Transparent Plans
          </h2>
          <p className="text-lg leading-7 text-[#9ca3af]">
            One AI Coach for Your Meals and Workouts.
          </p>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col justify-between space-y-6 rounded-xl bg-[#1a1c1f] p-6 ${
                plan.featured
                  ? "relative border-2 border-[#ff6b00] shadow-ambient-lg"
                  : "border border-white/10 shadow-ambient"
              }`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-white">
                    {plan.name}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${plan.badgeClass}`}
                  >
                    {plan.badge}
                  </span>
                </div>
                <div>
                  <div className="font-display text-2xl font-semibold text-white">
                    {plan.price}
                  </div>
                  {plan.note && (
                    <p className="mt-1 text-sm text-[#ffb693]">{plan.note}</p>
                  )}
                </div>
                <p className="text-sm leading-5 text-[#9ca3af]">
                  {plan.description}
                </p>
                <ul className="space-y-3 border-t border-white/10 pt-2">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-[#e2e4e9]"
                    >
                      <Icon
                        name="check_circle"
                        size={18}
                        className="text-[#ff6b00]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href="#cta"
                onClick={(event) => {
                  event.preventDefault();
                  onAuthAction?.();
                }}
                className={`inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-all duration-200 active:scale-95 ${
                  plan.featured
                    ? "bg-[#ff6b00] text-white shadow-primary-glow hover:bg-[#e55f00]"
                    : "border border-white/15 text-white hover:bg-white/10"
                }`}
              >
                {isSignedIn ? "View Account" : plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta({ onAuthAction, isSignedIn }: {
  onAuthAction?: () => void;
  isSignedIn: boolean;
}) {
  return (
    <section id="cta" className="bg-[#111317] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="space-y-6 rounded-xl bg-gradient-to-br from-[#ff6b00] to-[#cc5500] p-10 text-center text-white shadow-ambient-lg lg:p-16">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Ready to Build a Healthier Routine?
          </h2>
          <p className="mx-auto max-w-xl text-lg leading-7 text-white/90">
            Start your journey with personalized fitness and nutrition guidance.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row">
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                onAuthAction?.();
              }}
              className="inline-flex w-full items-center justify-center rounded-full bg-[#111317] px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#1a1c1f] active:scale-95 sm:w-auto"
            >
              {isSignedIn ? "View Account" : "Get Started with AIVO"}
            </a>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 active:scale-95 sm:w-auto"
            >
              Explore How It Works
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#0c0e11] py-20 lg:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-bold tracking-[-0.015em] text-white lg:text-5xl lg:leading-[56px]">
            Frequently Asked Questions
          </h2>
        </div>
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1c1f]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold text-white"
                >
                  <span>{faq.question}</span>
                  <Icon
                    name="expand_more"
                    className={`transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#ff6b00]" : "text-[#9ca3af]"
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm leading-5 text-[#9ca3af]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Footer({ onOpenFaq, onOpenSupport, onOpenPrivacyPolicy, onOpenTermsOfService }: Pick<LandingPageProps, "onOpenFaq" | "onOpenSupport" | "onOpenPrivacyPolicy" | "onOpenTermsOfService">) {
  const navigate = (path: string, handler?: () => void) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!handler || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.history.pushState(null, "", path);
    handler();
  };

  return (
    <footer className="w-full border-t border-white/10 bg-[#0c0e11]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 pb-10 md:grid-cols-4">
          <div className="space-y-3">
            <a href="#" className="flex items-center gap-2 font-display text-xl font-bold text-white" aria-label="AIVO Home">
              <img src="/aivo-logo.svg" alt="AIVO" className="h-7 w-7 object-contain" />
              <span>AIVO</span>
            </a>
            <p className="text-sm text-[#9ca3af]">
              Your AI-powered fitness and nutrition companion.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Product</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a
                  href="#features"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#ai-coach"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  AI Coach
                </a>
              </li>
              <li>
                <a
                  href="#nutrition"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  Nutrition
                </a>
              </li>
              <li>
                <a
                  href="#how-it-works"
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  How It Works
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Resources</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a
                  href={POLICY_ROUTES.faq}
                  onClick={navigate(POLICY_ROUTES.faq, onOpenFaq)}
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href={POLICY_ROUTES.support}
                  onClick={navigate(POLICY_ROUTES.support, onOpenSupport)}
                  className="transition-colors hover:text-[#ff6b00]"
                >
                  Support
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-white">Legal</h4>
            <ul className="space-y-2 text-sm text-[#9ca3af]">
              <li>
                <a href={POLICY_ROUTES.privacyPolicy} onClick={navigate(POLICY_ROUTES.privacyPolicy, onOpenPrivacyPolicy)} className="transition-colors hover:text-[#ff6b00]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href={POLICY_ROUTES.termsOfService} onClick={navigate(POLICY_ROUTES.termsOfService, onOpenTermsOfService)} className="transition-colors hover:text-[#ff6b00]">
                  Terms of Service
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-sm text-[#9ca3af]">
            © 2025 AIVO. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function LandingPage({
  authStatus = "signed-out",
  onOpenLogin,
  onOpenAccount,
  onOpenFaq,
  onOpenSupport,
  onOpenPrivacyPolicy,
  onOpenTermsOfService,
}: LandingPageProps) {
  const isSignedIn = authStatus === "signed-in";
  const onAuthAction = isSignedIn ? onOpenAccount : onOpenLogin;

  return (
    <>
      <Header
        authStatus={authStatus}
        onOpenLogin={onOpenLogin}
        onOpenAccount={onOpenAccount}
      />
      <main>
        <Hero
          isSignedIn={isSignedIn}
          onOpenLogin={onOpenLogin}
          onOpenAccount={onOpenAccount}
        />
        <Features />
        <HowItWorks />
        <AiCoachShowcase />
        <NutritionShowcase />
        <HealthDashboard />
        <DailyPlanner />
        <Privacy />
        <Pricing isSignedIn={isSignedIn} onAuthAction={onAuthAction} />
        <FinalCta isSignedIn={isSignedIn} onAuthAction={onAuthAction} />
        <Faq />
      </main>
      <Footer
        onOpenFaq={onOpenFaq}
        onOpenSupport={onOpenSupport}
        onOpenPrivacyPolicy={onOpenPrivacyPolicy}
        onOpenTermsOfService={onOpenTermsOfService}
      />
    </>
  );
}

export default LandingPage;
