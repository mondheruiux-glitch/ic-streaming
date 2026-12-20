import * as React from "react";
import { onAuthStateChanged, sendEmailVerification, type User } from "firebase/auth";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  BookOpen,
  Check,
  Download,
  Film,
  HeartHandshake,
  Loader2,
  Newspaper,
  Radio,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  auth,
  deleteUserPledge,
  fetchUserPledges,
  saveDonationPledge,
  type DonationCurrency,
  type DonationFrequency,
  type DonationPledgeRecord,
} from "../../lib/firebase";

const DRAFT_STORAGE_KEY = "ic_donate_draft_v2";
const HERO_BACKDROP_SRC = "/src/assets/images/donate_sanctuary_backdrop_1796743849935.jpg";
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

type DonateStep = "cadence" | "amount" | "focus" | "review" | "done";

const FLOW_STEPS: Array<{ id: Exclude<DonateStep, "done">; label: string }> = [
  { id: "cadence", label: "Cadence" },
  { id: "amount", label: "Amount" },
  { id: "focus", label: "Focus" },
  { id: "review", label: "Confirm" },
];

interface FocusPillar {
  id: string;
  label: string;
  detail: string;
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const BROADCAST_PILLARS: FocusPillar[] = [
  {
    id: "most-needed",
    label: "All Broadcasts",
    detail: "Where most needed",
    icon: HeartHandshake,
  },
  {
    id: "quran-seerah",
    label: "Quran & Seerah",
    detail: "Recitations & tafsir",
    icon: BookOpen,
  },
  {
    id: "news-analysis",
    label: "News & Analysis",
    detail: "Independent reporting",
    icon: Newspaper,
  },
  {
    id: "documentaries",
    label: "Documentaries",
    detail: "Heritage & culture",
    icon: Film,
  },
  {
    id: "kids-family",
    label: "Kids & Family",
    detail: "Values for young viewers",
    icon: Users,
  },
  {
    id: "live-haramain",
    label: "Live Makkah",
    detail: "24/7 Haramain feeds",
    icon: Radio,
  },
];

interface CurrencyConfig {
  code: DonationCurrency;
  symbol: string;
  monthlyPresets: number[];
  oneTimePresets: number[];
}

const CURRENCIES: Record<DonationCurrency, CurrencyConfig> = {
  GBP: {
    code: "GBP",
    symbol: "£",
    monthlyPresets: [5, 10, 20, 50],
    oneTimePresets: [25, 50, 100, 250],
  },
  USD: {
    code: "USD",
    symbol: "$",
    monthlyPresets: [7, 15, 25, 65],
    oneTimePresets: [30, 65, 125, 300],
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    monthlyPresets: [6, 12, 25, 60],
    oneTimePresets: [30, 60, 115, 275],
  },
};

const CURRENCY_ORDER: DonationCurrency[] = ["GBP", "USD", "EUR"];

interface DonateDraft {
  step: Exclude<DonateStep, "done">;
  frequency: DonationFrequency;
  currency: DonationCurrency;
  amountInput: string;
  isCustomAmount: boolean;
  focusId: string;
  giftAid: boolean;
  dedicationNote: string;
}

function loadDraft(): DonateDraft {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DonateDraft>;
      const frequency: DonationFrequency = parsed.frequency === "one-time" ? "one-time" : "monthly";
      const currency: DonationCurrency =
        parsed.currency === "USD" || parsed.currency === "EUR" ? parsed.currency : "GBP";
      const presets =
        frequency === "monthly" ? CURRENCIES[currency].monthlyPresets : CURRENCIES[currency].oneTimePresets;
      const amountInput =
        typeof parsed.amountInput === "string" && parsed.amountInput.trim() !== ""
          ? parsed.amountInput
          : String(presets[1]);
      const validStep = FLOW_STEPS.some((s) => s.id === parsed.step)
        ? (parsed.step as Exclude<DonateStep, "done">)
        : "amount";
      const validFocus = BROADCAST_PILLARS.some((p) => p.id === parsed.focusId)
        ? String(parsed.focusId)
        : "most-needed";

      return {
        step: validStep,
        frequency,
        currency,
        amountInput,
        isCustomAmount: Boolean(parsed.isCustomAmount),
        focusId: validFocus,
        giftAid: typeof parsed.giftAid === "boolean" ? parsed.giftAid : currency === "GBP",
        dedicationNote: typeof parsed.dedicationNote === "string" ? parsed.dedicationNote.slice(0, 180) : "",
      };
    }
  } catch {
    // Ignore storage read errors
  }

  return {
    step: "amount",
    frequency: "monthly",
    currency: "GBP",
    amountInput: "10",
    isCustomAmount: false,
    focusId: "most-needed",
    giftAid: true,
    dedicationNote: "",
  };
}

function formatMoney(amount: number, currency: DonationCurrency): string {
  const symbol = CURRENCIES[currency].symbol;
  const fixed = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  return `${symbol}${fixed}`;
}

function formatMoneyDetailed(amount: number, currency: DonationCurrency): string {
  const symbol = CURRENCIES[currency].symbol;
  return `${symbol}${amount.toFixed(2)}`;
}

function formatReceiptDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(ms));
  } catch {
    return "Today";
  }
}

function downloadReceiptText(pledge: DonationPledgeRecord) {
  const totalImpact = pledge.amount + pledge.giftAidBonus;
  const lines = [
    "ISLAM CHANNEL — SUPPORTER PLEDGE RECEIPT",
    "========================================",
    `Reference:       ${pledge.referenceCode}`,
    `Date:            ${formatReceiptDate(pledge.createdAtMs)}`,
    `Cadence:         ${pledge.frequency === "monthly" ? "Monthly Sustainer" : "One-Time Gift"}`,
    `Currency:        ${pledge.currency}`,
    `Base Amount:     ${formatMoneyDetailed(pledge.amount, pledge.currency)}`,
    `UK Gift Aid:     ${
      pledge.giftAid
        ? `Yes (+${formatMoneyDetailed(pledge.giftAidBonus, pledge.currency)})`
        : "Not applied"
    }`,
    ...(pledge.note ? [`Focus / Note:    ${pledge.note}`] : []),
    `Total Impact:    ${formatMoneyDetailed(totalImpact, pledge.currency)}`,
    "",
    "Thank you for keeping independent Muslim broadcasting free worldwide.",
    "islamchannel.tv",
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${pledge.referenceCode}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}


interface DonateViewProps {
  onRequireAuth: (mode: "signin" | "signup") => void;
}

export default function DonateView({ onRequireAuth }: DonateViewProps) {
  const initialDraft = React.useMemo(() => loadDraft(), []);

  const [step, setStep] = React.useState<DonateStep>(initialDraft.step);
  const [frequency, setFrequency] = React.useState<DonationFrequency>(initialDraft.frequency);
  const [currency, setCurrency] = React.useState<DonationCurrency>(initialDraft.currency);
  const [amountInput, setAmountInput] = React.useState<string>(initialDraft.amountInput);
  const [isCustomAmount, setIsCustomAmount] = React.useState<boolean>(initialDraft.isCustomAmount);
  const [focusId, setFocusId] = React.useState<string>(initialDraft.focusId);
  const [giftAid, setGiftAid] = React.useState<boolean>(initialDraft.giftAid);
  const [dedicationNote, setDedicationNote] = React.useState<string>(initialDraft.dedicationNote);

  const customInputRef = React.useRef<HTMLInputElement | null>(null);

  const [user, setUser] = React.useState<User | null>(null);
  const [authReady, setAuthReady] = React.useState(false);

  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [receipt, setReceipt] = React.useState<DonationPledgeRecord | null>(null);

  const [pledges, setPledges] = React.useState<DonationPledgeRecord[]>([]);
  const [loadingPledges, setLoadingPledges] = React.useState(false);
  const [historyError, setHistoryError] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const [verificationFeedback, setVerificationFeedback] = React.useState<string | null>(null);
  const [checkingVerify, setCheckingVerify] = React.useState(false);
  const [backdropBroken, setBackdropBroken] = React.useState(false);

  React.useEffect(() => {
    try {
      const persistedStep: Exclude<DonateStep, "done"> =
        step === "done" ? "amount" : step;
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          step: persistedStep,
          frequency,
          currency,
          amountInput,
          isCustomAmount,
          focusId,
          giftAid,
          dedicationNote,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [step, frequency, currency, amountInput, isCustomAmount, focusId, giftAid, dedicationNote]);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadAccountPledges = React.useCallback(async (activeUser: User) => {
    if (!activeUser.emailVerified) {
      setPledges([]);
      return;
    }
    setLoadingPledges(true);
    setHistoryError(null);
    try {
      const items = await fetchUserPledges(activeUser);
      setPledges(items);
    } catch {
      setHistoryError("Unable to load your saved pledges right now.");
    } finally {
      setLoadingPledges(false);
    }
  }, []);

  React.useEffect(() => {
    if (!authReady) return;
    if (user && user.emailVerified) {
      void loadAccountPledges(user);
    } else {
      setPledges([]);
      setLoadingPledges(false);
    }
  }, [authReady, user, loadAccountPledges]);

  const currencyCfg = CURRENCIES[currency];
  const presets = frequency === "monthly" ? currencyCfg.monthlyPresets : currencyCfg.oneTimePresets;
  const parsedAmount = Number.parseFloat(amountInput);
  const isValidAmount = Number.isFinite(parsedAmount) && parsedAmount >= 1 && parsedAmount <= 100000;
  const normalizedAmount = isValidAmount ? Math.round(parsedAmount * 100) / 100 : 0;

  const isGiftAidApplicable = currency === "GBP";
  const effectiveGiftAid = isGiftAidApplicable && giftAid;
  const giftAidBonus =
    effectiveGiftAid && normalizedAmount > 0
      ? Math.round(normalizedAmount * 0.25 * 100) / 100
      : 0;
  const totalImpact = Math.round((normalizedAmount + giftAidBonus) * 100) / 100;

  const selectedFocus =
    BROADCAST_PILLARS.find((p) => p.id === focusId) ?? BROADCAST_PILLARS[0];


  const handleFrequencyChange = (nextFreq: DonationFrequency) => {
    setFrequency(nextFreq);
    setFormError(null);
    const oldPresets = nextFreq === "monthly" ? currencyCfg.oneTimePresets : currencyCfg.monthlyPresets;
    const newPresets = nextFreq === "monthly" ? currencyCfg.monthlyPresets : currencyCfg.oneTimePresets;
    const matchedIdx = oldPresets.indexOf(Number(amountInput));
    if (matchedIdx !== -1 && !isCustomAmount) {
      setAmountInput(String(newPresets[matchedIdx]));
    } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setAmountInput(String(newPresets[1]));
      setIsCustomAmount(false);
    }
  };

  const handleCurrencyChange = (nextCurrency: DonationCurrency) => {
    const oldPresets =
      frequency === "monthly" ? CURRENCIES[currency].monthlyPresets : CURRENCIES[currency].oneTimePresets;
    const nextCfg = CURRENCIES[nextCurrency];
    const nextPresets = frequency === "monthly" ? nextCfg.monthlyPresets : nextCfg.oneTimePresets;
    const matchedIdx = oldPresets.indexOf(Number(amountInput));

    setCurrency(nextCurrency);
    setFormError(null);
    if (!isCustomAmount) {
      if (matchedIdx !== -1) {
        setAmountInput(String(nextPresets[matchedIdx]));
      } else {
        setAmountInput(String(nextPresets[1]));
      }
    }
  };

  const handleSelectPreset = (preset: number) => {
    setIsCustomAmount(false);
    setAmountInput(String(preset));
    setFormError(null);
  };

  const handleSelectOther = () => {
    setIsCustomAmount(true);
    setFormError(null);
    requestAnimationFrame(() => {
      customInputRef.current?.focus();
    });
  };

  const goToStep = (next: DonateStep) => {
    setFormError(null);
    setStep(next);
  };

  const handleAmountNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidAmount) {
      setFormError(`Please enter an amount between ${currencyCfg.symbol}1 and ${currencyCfg.symbol}100,000.`);
      customInputRef.current?.focus();
      return;
    }
    goToStep("focus");
  };

  const handleConfirmPledge = async () => {
    setFormError(null);

    if (!isValidAmount) {
      goToStep("amount");
      setFormError(`Please enter an amount between ${currencyCfg.symbol}1 and ${currencyCfg.symbol}100,000.`);
      return;
    }

    const formattedNote = [selectedFocus.label, dedicationNote.trim()]
      .filter(Boolean)
      .join(" — ")
      .slice(0, 280);

    if (!user || !user.emailVerified) {
      const year = new Date().getFullYear();
      const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
      const guestReceipt: DonationPledgeRecord = {
        id: `plg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        uid: user?.uid || "guest",
        frequency,
        currency,
        amount: normalizedAmount,
        giftAid: effectiveGiftAid,
        giftAidBonus,
        referenceCode: `IC-${year}-${suffix}`,
        note: formattedNote,
        status: "pledged",
        createdAtMs: Date.now(),
      };
      setReceipt(guestReceipt);
      setStep("done");
      return;
    }

    setSubmitting(true);
    try {
      const saved = await saveDonationPledge(user, {
        frequency,
        currency,
        amount: normalizedAmount,
        giftAid: effectiveGiftAid,
        note: formattedNote,
      });
      setReceipt(saved);
      setPledges((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)].slice(0, 25));
      setStep("done");
    } catch (err) {
      setFormError(
        err instanceof Error && !err.message.startsWith("{")
          ? err.message
          : "Could not save your pledge right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePledge = async (pledgeId: string) => {
    if (!user || !user.emailVerified) return;
    setDeletingId(pledgeId);
    setHistoryError(null);
    try {
      await deleteUserPledge(user, pledgeId);
      setPledges((prev) => prev.filter((item) => item.id !== pledgeId));
      if (receipt?.id === pledgeId) {
        setReceipt(null);
      }
    } catch {
      setHistoryError("Could not remove that pledge entry. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setVerificationFeedback(null);
    try {
      await sendEmailVerification(user);
      setVerificationFeedback("Verification link sent. Check your inbox, then refresh status.");
    } catch {
      setVerificationFeedback("Unable to send verification email right now. Please try again shortly.");
    }
  };

  const handleRefreshVerification = async () => {
    if (!user) return;
    setCheckingVerify(true);
    setVerificationFeedback(null);
    try {
      await user.reload();
      const refreshed = auth.currentUser;
      setUser(refreshed ? ({ ...refreshed } as User) : null);
      if (refreshed?.emailVerified) {
        setFormError(null);
        void loadAccountPledges(refreshed);
      } else {
        setVerificationFeedback("Email is not verified yet. Open the link in your inbox and check again.");
      }
    } catch {
      setVerificationFeedback("Could not refresh account status. Please try again.");
    } finally {
      setCheckingVerify(false);
    }
  };

  const annualEquivalent =
    frequency === "monthly" && isValidAmount
      ? Math.round(normalizedAmount * 12 * 100) / 100
      : 0;

  const showHistorySection = Boolean(
    authReady &&
      user &&
      user.emailVerified &&
      (loadingPledges || historyError || pledges.length > 0)
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-hidden bg-[#131015] text-white">
        {/* Atmospheric Sanctuary Flow Stage */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col justify-between overflow-hidden pt-24 pb-14 sm:pt-28 sm:pb-16">
          {/* Atmospheric Sanctuary Sky, Lantern Light & Architectural Backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden bg-[#131015]"
          >
            {!backdropBroken ? (
              <motion.div
                initial={{ opacity: 0, scale: 1.07 }}
                animate={{
                  opacity: 0.68,
                  scale: [1.02, 1.07],
                  x: [0, -14],
                  y: [0, -6],
                }}
                transition={{
                  opacity: { duration: 1.2, ease: EASE_OUT_EXPO },
                  scale: { duration: 30, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                  x: { duration: 30, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                  y: { duration: 30, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
                }}
                className="absolute inset-[-3%] will-change-transform"
              >
                <img
                  src={HERO_BACKDROP_SRC}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setBackdropBroken(true)}
                  className="h-full w-full object-cover object-[66%_center] brightness-[0.86] contrast-[1.06] saturate-[1.05]"
                />
              </motion.div>
            ) : null}

            {/* Breathing Warm Amber Lantern & Window Bloom */}
            <motion.div
              animate={{
                opacity: [0.45, 0.78, 0.45],
                scale: [0.95, 1.05, 0.95],
              }}
              transition={{
                duration: 11,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute -top-16 right-[-6%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,rgba(223,177,27,0.22)_0%,rgba(223,177,27,0.06)_45%,transparent_72%)] blur-2xl will-change-transform"
            />

            {/* Soft Warm Horizon Uplight */}
            <motion.div
              animate={{ opacity: [0.4, 0.68, 0.4] }}
              transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-x-0 bottom-[-14%] mx-auto h-[420px] w-[92%] max-w-[1100px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(223,177,27,0.16)_0%,transparent_68%)] blur-2xl"
            />

            {/* Subtle Rotating Geometric Lattice Accent */}
            <motion.svg
              viewBox="0 0 600 600"
              fill="none"
              animate={{ rotate: 360 }}
              transition={{ duration: 180, repeat: Infinity, ease: "linear" }}
              className="absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 text-[#dfb11b] opacity-[0.04] will-change-transform"
            >
              <circle cx="300" cy="300" r="270" stroke="currentColor" strokeWidth="0.7" />
              <circle cx="300" cy="300" r="204" stroke="currentColor" strokeWidth="0.7" strokeDasharray="4 9" />
              <rect x="116" y="116" width="368" height="368" stroke="currentColor" strokeWidth="0.7" />
              <rect
                x="116"
                y="116"
                width="368"
                height="368"
                transform="rotate(45 300 300)"
                stroke="currentColor"
                strokeWidth="0.7"
              />
            </motion.svg>

            {/* Delicate Drifting Sunlit Motes */}
            {[
              { left: "14%", top: "68%", size: 2, dur: 11, delay: 0 },
              { left: "24%", top: "36%", size: 1.5, dur: 14, delay: 1.4 },
              { left: "33%", top: "78%", size: 2, dur: 12, delay: 0.7 },
              { left: "44%", top: "24%", size: 1.5, dur: 15, delay: 2.1 },
              { left: "58%", top: "74%", size: 2, dur: 13, delay: 1.1 },
              { left: "68%", top: "32%", size: 2.5, dur: 10, delay: 0.4 },
              { left: "74%", top: "58%", size: 2, dur: 14, delay: 2.6 },
              { left: "82%", top: "42%", size: 2.5, dur: 11, delay: 1.8 },
              { left: "88%", top: "66%", size: 1.5, dur: 13, delay: 0.9 },
            ].map((mote, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 0 }}
                animate={{
                  opacity: [0.08, 0.55, 0.08],
                  y: [-16, 10, -16],
                }}
                transition={{
                  duration: mote.dur,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{
                  left: mote.left,
                  top: mote.top,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                }}
                className="absolute rounded-full bg-[#f4d878] shadow-[0_0_8px_rgba(244,216,120,0.6)] will-change-transform"
              />
            ))}

            {/* Sculpted Center Contrast Cushion + Top/Bottom Edge Vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_66%_64%_at_50%_48%,rgba(19,16,21,0.74)_0%,rgba(19,16,21,0.48)_54%,rgba(19,16,21,0.28)_100%),linear-gradient(180deg,rgba(19,16,21,0.78)_0%,rgba(19,16,21,0.1)_28%,rgba(19,16,21,0.16)_72%,#131015_100%)]" />

            {/* Subtle Bottom Horizon Edge */}
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-1 flex-col px-5 sm:px-8">
            {/* Centered Step Stage */}
            <div className="mx-auto flex w-full flex-1 flex-col items-center justify-center py-6 text-center sm:py-8">
              <AnimatePresence mode="wait" initial={false}>
                {/* STEP 1: CADENCE & CURRENCY */}
                {step === "cadence" ? (
                  <motion.div
                    key="step-cadence"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="flex min-h-[380px] w-full flex-col items-center"
                  >
                    <p className="mb-2.5 font-sans text-[12.5px] font-medium tracking-[0.04em] text-[#dfb11b]">
                      Support Islam Channel
                    </p>
                    <h1 className="m-0 max-w-[18ch] font-['Cormorant_Garamond',Georgia,serif] text-[clamp(2.25rem,4.4vw,3.45rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-white [text-wrap:balance]">
                      How would you like to stand with us?
                    </h1>

                    <div
                      role="radiogroup"
                      aria-label="Contribution cadence"
                      className="mt-7 grid w-full max-w-[640px] grid-cols-1 gap-3.5 sm:grid-cols-2"
                    >
                      {(
                        [
                          {
                            value: "monthly" as const,
                            title: "Monthly sustainer",
                            desc: "Steady support each month keeping 24/7 programmes free worldwide.",
                          },
                          {
                            value: "one-time" as const,
                            title: "Single gift",
                            desc: "A one-time contribution toward independent journalism and Quran series.",
                          },
                        ] as const
                      ).map((opt) => {
                        const selected = frequency === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => handleFrequencyChange(opt.value)}
                            className={cn(
                              "flex min-h-[104px] flex-col justify-center rounded-xl border px-5 py-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
                              selected
                                ? "border-white bg-white text-[#070b0d] shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                                : "border-white/15 bg-white/[0.05] text-white hover:border-white/30 hover:bg-white/[0.09]"
                            )}
                          >
                            <span className="font-sans text-[15.5px] font-semibold">
                              {opt.title}
                            </span>
                            <span
                              className={cn(
                                "mt-1.5 font-sans text-[13px] leading-[1.45]",
                                selected ? "text-[#070b0d]/75" : "text-white/68"
                              )}
                            >
                              {opt.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Clean Unboxed Currency Selector */}
                    <div
                      role="group"
                      aria-label="Currency"
                      className="mt-6 flex items-center justify-center gap-3 font-sans text-[13px]"
                    >
                      <span className="text-white/70">Currency</span>
                      <div className="flex items-center gap-1.5">
                        {CURRENCY_ORDER.map((code, idx) => {
                          const active = currency === code;
                          return (
                            <React.Fragment key={code}>
                              {idx > 0 ? (
                                <span aria-hidden="true" className="text-white/30 select-none">
                                  ·
                                </span>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => handleCurrencyChange(code)}
                                aria-pressed={active}
                                className={cn(
                                  "relative px-2 py-1 font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
                                  active ? "text-[#dfb11b]" : "text-white/72 hover:text-white"
                                )}
                              >
                                {code} ({CURRENCIES[code].symbol})
                              </button>
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-auto pt-8">
                      <button
                        type="button"
                        onClick={() => goToStep("amount")}
                        className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full bg-white px-8 font-sans text-[15px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        Next
                      </button>
                    </div>
                  </motion.div>
                ) : null}

                {/* STEP 2: AMOUNT (THE SIGNATURE #amount SCREEN) */}
                {step === "amount" ? (
                  <motion.form
                    key="step-amount"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    onSubmit={handleAmountNext}
                    noValidate
                    className="flex min-h-[380px] w-full flex-col items-center"
                  >
                    <h1 className="m-0 max-w-[17ch] font-['Cormorant_Garamond',Georgia,serif] text-[clamp(2rem,3.9vw,3.05rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-white [text-wrap:balance]">
                      Keep our voice{" "}
                      <span className="italic text-[#f4d878]">alive in every home</span>
                    </h1>
                    <p className="mt-3 max-w-[42ch] font-sans text-[14.5px] leading-[1.55] text-white/75 [text-wrap:balance]">
                      Every gift keeps Quran, Seerah, and truth free worldwide.
                    </p>

                    {/* Tactile Amount Chips + Inline Other Amount Input */}
                    <div
                      role="radiogroup"
                      aria-label="Contribution amount"
                      className="mt-7 flex flex-wrap items-center justify-center gap-3"
                    >
                      {presets.map((preset) => {
                        const isSelected = !isCustomAmount && Number(amountInput) === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => handleSelectPreset(preset)}
                            className={cn(
                              "inline-flex h-12 min-w-[82px] items-center justify-center rounded-xl border px-5 font-sans text-[15.5px] font-semibold whitespace-nowrap tabular-nums transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
                                isSelected
                                  ? "border-white bg-white text-[#070b0d] shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
                                  : "border-white/28 bg-white/[0.08] text-white hover:border-white/50 hover:bg-white/[0.14]"
                            )}
                          >
                            {formatMoney(preset, currency)}
                          </button>
                        );
                      })}

                      {!isCustomAmount ? (
                        <button
                          type="button"
                          role="radio"
                          aria-checked={false}
                          onClick={handleSelectOther}
                          className="inline-flex h-12 min-w-[152px] items-center justify-center rounded-xl border border-white/28 bg-white/[0.08] px-5 font-sans text-[15px] font-semibold whitespace-nowrap text-white transition-all duration-150 hover:border-white/50 hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                        >
                          Other amount
                        </button>
                      ) : (
                        <div className="inline-flex h-12 w-[160px] items-center gap-1.5 rounded-xl bg-white px-4 font-sans text-[#070b0d] shadow-[0_10px_28px_rgba(0,0,0,0.45)] ring-2 ring-[#dfb11b]">
                          <span aria-hidden="true" className="text-[16px] font-semibold text-[#070b0d]/70">
                            {currencyCfg.symbol}
                          </span>
                          <input
                            ref={customInputRef}
                            id="donate-custom-amount"
                            type="number"
                            inputMode="decimal"
                            min="1"
                            max="100000"
                            step="any"
                            aria-label="Other contribution amount"
                            value={amountInput}
                            onChange={(e) => {
                              setAmountInput(e.target.value);
                              setFormError(null);
                            }}
                            placeholder="0"
                            className="w-full min-w-0 bg-transparent font-sans text-[16px] font-semibold text-[#070b0d] tabular-nums placeholder:text-[#070b0d]/35 focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Quick Cadence / Currency Inline Switcher */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-sans text-[13px] text-white/75">
                      <button
                        type="button"
                        onClick={() =>
                          handleFrequencyChange(frequency === "monthly" ? "one-time" : "monthly")
                        }
                        className="underline decoration-white/40 underline-offset-4 transition-colors hover:text-[#dfb11b]"
                      >
                        {frequency === "monthly" ? "Switch to single gift" : "Switch to monthly"}
                      </button>
                      <span aria-hidden="true" className="text-white/35">
                        ·
                      </span>
                      <div className="inline-flex items-center gap-1.5" role="group" aria-label="Currency">
                        {CURRENCY_ORDER.map((code, idx) => (
                          <React.Fragment key={code}>
                            {idx > 0 ? (
                              <span aria-hidden="true" className="text-white/35">
                                /
                              </span>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => handleCurrencyChange(code)}
                              aria-pressed={currency === code}
                              className={cn(
                                "font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
                                currency === code ? "text-[#dfb11b]" : "text-white/72 hover:text-white"
                              )}
                            >
                              {code}
                            </button>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    {/* Live Impact Line */}
                    <p
                      aria-live="polite"
                      className="mt-6 max-w-[46ch] font-sans text-[17px] leading-[1.45] text-white [text-wrap:balance] tabular-nums"
                    >
                      {isValidAmount ? (
                        frequency === "monthly" ? (
                          <>
                            <span className="font-semibold text-[#f4d878]">
                              {formatMoneyDetailed(normalizedAmount, currency)}
                            </span>{" "}
                            a month{" "}
                            <span className="text-white/70">·</span>{" "}
                            <span className="text-white/90">
                              {formatMoneyDetailed(annualEquivalent, currency)} a year keeping broadcasts free
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-[#f4d878]">
                              {formatMoneyDetailed(normalizedAmount, currency)}
                            </span>{" "}
                            single gift supporting independent Muslim broadcasting
                          </>
                        )
                      ) : (
                        "Enter an amount from 1 to 100,000 to see your broadcast impact."
                      )}
                    </p>

                    <p className="mt-3 max-w-[50ch] font-sans text-[13.5px] leading-[1.55] text-white/75 [text-wrap:balance]">
                      100% viewer-funded television, streaming, and news open to every home at zero cost.
                    </p>

                    {formError ? (
                      <p role="alert" className="mt-3 font-sans text-[13px] text-rose-300">
                        {formError}
                      </p>
                    ) : null}

                    {/* Anchored Bottom Actions */}
                    <div className="mt-auto grid justify-items-center gap-2.5 pt-8">
                      <button
                        type="submit"
                        className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full bg-white px-8 font-sans text-[15px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        onClick={() => goToStep("cadence")}
                        className="inline-flex h-9 items-center px-3 font-sans text-[13.5px] font-medium text-white/70 transition-colors hover:text-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        ‹ Back
                      </button>
                    </div>
                  </motion.form>
                ) : null}

                {/* STEP 3: PROGRAMME FOCUS & GIFT AID */}
                {step === "focus" ? (
                  <motion.div
                    key="step-focus"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="flex min-h-[380px] w-full flex-col items-center"
                  >
                    <h1 className="m-0 max-w-[18ch] font-['Cormorant_Garamond',Georgia,serif] text-[clamp(2.2rem,4.3vw,3.35rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-white [text-wrap:balance]">
                      Where should your support focus?
                    </h1>

                    <div
                      role="radiogroup"
                      aria-label="Broadcast focus area"
                      className="mt-7 grid w-full max-w-[600px] grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3"
                    >
                      {BROADCAST_PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        const active = focusId === pillar.id;
                        return (
                          <button
                            key={pillar.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setFocusId(pillar.id)}
                            className={cn(
                              "flex min-h-[68px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
                                active
                                  ? "border-white bg-white text-[#070b0d] shadow-[0_10px_28px_rgba(0,0,0,0.42)]"
                                  : "border-white/25 bg-white/[0.07] text-white hover:border-white/45 hover:bg-white/[0.12]"
                            )}
                          >
                            <Icon
                              aria-hidden={true}
                              className={cn(
                                "h-4.5 w-4.5 shrink-0",
                                active ? "text-[#070b0d]" : "text-[#dfb11b]"
                              )}
                            />
                            <span className="min-w-0">
                              <span className="block truncate font-sans text-[13.5px] font-semibold">
                                {pillar.label}
                              </span>
                              <span
                                className={cn(
                                  "block truncate font-sans text-[11.5px]",
                                  active ? "text-[#070b0d]/75" : "text-white/70"
                                )}
                              >
                                {pillar.detail}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Optional Dedication & UK Gift Aid */}
                    <div className="mt-5 w-full max-w-[600px] space-y-3 text-left">
                      <div>
                        <label
                          htmlFor="donate-dedication-note"
                          className="mb-1.5 block font-sans text-[12.5px] font-medium text-white/80"
                        >
                          Optional dedication or message{" "}
                          <span className="font-normal text-white/65">(appears on receipt)</span>
                        </label>
                        <input
                          id="donate-dedication-note"
                          type="text"
                          maxLength={180}
                          value={dedicationNote}
                          onChange={(e) => setDedicationNote(e.target.value)}
                          placeholder="e.g. For family & community barakah"
                          className="h-11 w-full rounded-xl border border-white/25 bg-white/[0.07] px-4 font-sans text-[14px] text-white placeholder:text-white/55 transition-colors hover:border-white/40 focus:border-[#dfb11b] focus:outline-none"
                        />
                      </div>

                      {isGiftAidApplicable ? (
                        <button
                          type="button"
                          role="switch"
                          aria-checked={effectiveGiftAid}
                          onClick={() => setGiftAid((prev) => !prev)}
                          className="flex w-full items-center justify-between gap-4 rounded-xl border border-white/25 bg-white/[0.06] px-4 py-3 text-left transition-colors hover:border-white/40 hover:bg-white/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                        >
                          <span className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                                effectiveGiftAid
                                  ? "border-[#dfb11b] bg-[#dfb11b] text-[#070b0d]"
                                  : "border-white/45 bg-transparent text-transparent"
                              )}
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                            <span>
                              <span className="block font-sans text-[13.5px] font-medium text-white">
                                Add UK Gift Aid (+25%)
                              </span>
                              <span className="block font-sans text-[12px] text-white/70 tabular-nums">
                                {effectiveGiftAid && normalizedAmount > 0
                                  ? `HMRC adds ${formatMoneyDetailed(giftAidBonus, "GBP")} at zero extra cost`
                                  : "Boost your pledge by 25p per £1 if you pay UK tax"}
                              </span>
                            </span>
                          </span>
                          <span
                            className={cn(
                              "shrink-0 font-sans text-[13px] font-semibold tabular-nums",
                              effectiveGiftAid ? "text-[#dfb11b]" : "text-white/70"
                            )}
                          >
                            {effectiveGiftAid && normalizedAmount > 0
                              ? `+${formatMoneyDetailed(giftAidBonus, "GBP")}`
                              : "+25%"}
                          </span>
                        </button>
                      ) : null}
                    </div>

                    <div className="mt-auto grid justify-items-center gap-2.5 pt-8">
                      <button
                        type="button"
                        onClick={() => goToStep("review")}
                        className="inline-flex h-12 min-w-[200px] items-center justify-center rounded-full bg-white px-8 font-sans text-[15px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        Next
                      </button>
                      <button
                        type="button"
                        onClick={() => goToStep("amount")}
                        className="inline-flex h-9 items-center px-3 font-sans text-[13.5px] font-medium text-white/70 transition-colors hover:text-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        ‹ Back
                      </button>
                    </div>
                  </motion.div>
                ) : null}

                {/* STEP 4: REVIEW & CONFIRM PLEDGE */}
                {step === "review" ? (
                  <motion.div
                    key="step-review"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="flex min-h-[380px] w-full flex-col items-center"
                  >
                    <h1 className="m-0 font-['Cormorant_Garamond',Georgia,serif] text-[clamp(2.35rem,4.6vw,3.55rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-white tabular-nums [text-wrap:balance]">
                      {formatMoneyDetailed(normalizedAmount, currency)}{" "}
                      <span className="font-normal text-white/75">
                        {frequency === "monthly" ? "every month" : "one-time"}
                      </span>
                    </h1>

                    <div className="mt-8 grid w-full max-w-[780px] grid-cols-1 items-start gap-8 text-left md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] md:gap-12">
                      {/* Left Column: Clean Hairline Summary Ledger */}
                      <dl className="m-0 divide-y divide-white/[0.14] border-t border-white/[0.14] font-sans text-[14.5px]">
                        <div className="flex items-center justify-between gap-4 py-3.5">
                          <dt className="text-white/70">Goes to</dt>
                          <dd className="m-0 font-semibold text-white">Islam Channel</dd>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-3.5">
                          <dt className="text-white/70">Focus</dt>
                          <dd className="m-0 font-semibold text-white">{selectedFocus.label}</dd>
                        </div>
                        <div className="flex items-center justify-between gap-4 py-3.5">
                          <dt className="text-white/70">Cadence</dt>
                          <dd className="m-0 font-semibold text-white">
                            {frequency === "monthly" ? "Monthly sustainer" : "Single gift"}
                          </dd>
                        </div>

                        {isGiftAidApplicable ? (
                          <div className="flex items-center justify-between gap-4 py-3.5">
                            <dt className="text-white/70">
                              UK Gift Aid
                              <span className="block text-[12px] text-white/65">
                                25p per £1 at zero cost
                              </span>
                            </dt>
                            <dd className="m-0 flex items-center gap-3">
                              {effectiveGiftAid ? (
                                <span className="font-semibold text-[#dfb11b] tabular-nums">
                                  +{formatMoneyDetailed(giftAidBonus, "GBP")}
                                </span>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => setGiftAid((prev) => !prev)}
                                className="font-sans text-[13px] font-semibold text-white/90 underline decoration-white/40 underline-offset-4 hover:text-[#dfb11b]"
                              >
                                {effectiveGiftAid ? "Remove" : "Add"}
                              </button>
                            </dd>
                          </div>
                        ) : null}

                        {dedicationNote.trim() ? (
                          <div className="flex items-baseline justify-between gap-4 py-3.5">
                            <dt className="shrink-0 text-white/70">Dedication</dt>
                            <dd className="m-0 min-w-0 break-words text-right text-white/90">
                              {dedicationNote.trim()}
                            </dd>
                          </div>
                        ) : null}

                        <div className="flex items-center justify-between gap-4 py-4">
                          <dt className="font-medium text-white/90">Total channel impact</dt>
                          <dd className="m-0 text-[18px] font-semibold text-[#dfb11b] tabular-nums">
                            {formatMoneyDetailed(totalImpact, currency)}
                          </dd>
                        </div>
                      </dl>

                      {/* Right Column: Supporter Account & Confirm Action */}
                      <div className="space-y-4 border-t border-white/[0.1] pt-4 md:border-t-0 md:pt-0">
                        <h2 className="m-0 font-sans text-[15px] font-semibold text-white">
                          Record to your account
                        </h2>

                        {!authReady ? (
                          <p className="m-0 font-sans text-[13.5px] text-white/60">
                            Checking supporter session...
                          </p>
                        ) : !user ? (
                          <div className="space-y-3">
                            <p className="m-0 font-sans text-[13.5px] leading-[1.55] text-white/75">
                              Confirm now to view and download your pledge receipt immediately—no sign-in required.
                            </p>
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => void handleConfirmPledge()}
                              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-white px-6 font-sans text-[14.5px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                            >
                              <span>
                                Confirm {formatMoneyDetailed(normalizedAmount, currency)}
                                {frequency === "monthly" ? " / month" : " pledge"}
                              </span>
                            </button>
                            <p className="m-0 text-center font-sans text-[12.5px] text-white/72">
                              Want to save to your account?{" "}
                              <button
                                type="button"
                                onClick={() => onRequireAuth("signin")}
                                className="font-medium text-white underline underline-offset-4 hover:text-[#dfb11b]"
                              >
                                Sign in
                              </button>
                            </p>
                          </div>
                        ) : !user.emailVerified ? (
                          <div className="space-y-3">
                            <p className="m-0 font-sans text-[13.5px] leading-[1.55] text-[#dfb11b]">
                              Verify <span className="font-semibold">{user.email}</span> to save your pledge receipt.
                            </p>
                            <div className="flex flex-wrap items-center gap-4">
                              <button
                                type="button"
                                onClick={handleResendVerification}
                                className="font-sans text-[13px] font-semibold text-white underline underline-offset-4 hover:text-[#dfb11b]"
                              >
                                Resend link
                              </button>
                              <button
                                type="button"
                                onClick={handleRefreshVerification}
                                disabled={checkingVerify}
                                className="font-sans text-[13px] font-medium text-white/70 hover:text-white disabled:opacity-50"
                              >
                                {checkingVerify ? "Checking..." : "Refresh status"}
                              </button>
                            </div>
                            {verificationFeedback ? (
                              <p className="m-0 font-sans text-[12.5px] text-white/70">
                                {verificationFeedback}
                              </p>
                            ) : null}
                          </div>
                        ) : (
                          <div className="space-y-4">
                            <p className="m-0 font-sans text-[13.5px] leading-[1.55] text-white/68">
                              Signed in as{" "}
                              <span className="break-all font-medium text-white">{user.email}</span>. Your receipt and Giving History update immediately.
                            </p>

                            {formError ? (
                              <p role="alert" className="m-0 font-sans text-[13px] text-rose-300">
                                {formError}
                              </p>
                            ) : null}

                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => void handleConfirmPledge()}
                              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-6 font-sans text-[14.5px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                            >
                              {submitting ? (
                                <>
                                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                  <span>Recording Pledge...</span>
                                </>
                              ) : (
                                <span>
                                  Confirm {formatMoneyDetailed(normalizedAmount, currency)}
                                  {frequency === "monthly" ? " / month" : " pledge"}
                                </span>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-auto pt-8">
                      <button
                        type="button"
                        onClick={() => goToStep("focus")}
                        className="inline-flex h-9 items-center px-3 font-sans text-[13.5px] font-medium text-white/70 transition-colors hover:text-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        ‹ Back
                      </button>
                    </div>
                  </motion.div>
                ) : null}

                {/* STEP 5: PLEDGE RECEIPT CONFIRMATION */}
                {step === "done" && receipt ? (
                  <motion.div
                    key="step-done"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="flex w-full max-w-[540px] flex-col items-center py-4 text-center"
                  >
                    <p className="m-0 inline-flex items-center gap-2 font-sans text-[13px] font-medium text-[#dfb11b]">
                      <Check className="h-4 w-4 stroke-[2.2]" aria-hidden="true" />
                      <span>Pledge confirmed</span>
                    </p>

                    <h1 className="mt-3 mb-0 font-['Cormorant_Garamond',Georgia,serif] text-[clamp(2.15rem,4.1vw,3.15rem)] leading-[1.06] font-semibold tracking-[-0.015em] text-white [text-wrap:balance]">
                      JazakAllahu Khayran for standing with us
                    </h1>

                    <p className="mt-3 mb-0 max-w-[44ch] font-sans text-[14.5px] leading-[1.55] text-white/75 [text-wrap:balance]">
                      Your support keeps independent broadcasting, Quran recitations, and journalism free to every home.
                    </p>

                    <dl className="mt-8 m-0 w-full divide-y divide-white/[0.12] border-y border-white/[0.12] text-left font-sans text-[14px]">
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-white/65">Reference</dt>
                        <dd className="m-0 font-semibold text-[#f4d878] tabular-nums">
                          {receipt.referenceCode}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-white/65">Date</dt>
                        <dd className="m-0 font-medium text-white tabular-nums">
                          {formatReceiptDate(receipt.createdAtMs)}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-white/65">Cadence</dt>
                        <dd className="m-0 font-medium text-white">
                          {receipt.frequency === "monthly" ? "Monthly sustainer" : "Single gift"}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-4 py-3.5">
                        <dt className="text-white/65">Contribution</dt>
                        <dd className="m-0 font-medium text-white tabular-nums">
                          {formatMoneyDetailed(receipt.amount, receipt.currency)}
                        </dd>
                      </div>
                      {receipt.giftAid ? (
                        <div className="flex items-center justify-between gap-4 py-3.5">
                          <dt className="text-white/65">UK Gift Aid</dt>
                          <dd className="m-0 font-medium text-[#dfb11b] tabular-nums">
                            +{formatMoneyDetailed(receipt.giftAidBonus, receipt.currency)}
                          </dd>
                        </div>
                      ) : null}
                      {receipt.note ? (
                        <div className="flex items-baseline justify-between gap-4 py-3.5">
                          <dt className="shrink-0 text-white/65">Focus</dt>
                          <dd className="m-0 min-w-0 break-words text-right text-white/90">
                            {receipt.note}
                          </dd>
                        </div>
                      ) : null}
                      <div className="flex items-center justify-between gap-4 py-4">
                        <dt className="font-medium text-white/90">Total channel impact</dt>
                        <dd className="m-0 text-[17px] font-semibold text-[#dfb11b] tabular-nums">
                          {formatMoneyDetailed(receipt.amount + receipt.giftAidBonus, receipt.currency)}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => downloadReceiptText(receipt)}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-7 font-sans text-[14.5px] font-semibold whitespace-nowrap text-[#070b0d] transition-colors duration-150 hover:bg-[#dfb11b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        <span>Download Receipt</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setReceipt(null);
                          goToStep("amount");
                        }}
                        className="inline-flex h-12 items-center justify-center rounded-full border border-white/20 bg-white/[0.04] px-6 font-sans text-[14px] font-medium whitespace-nowrap text-white transition-colors duration-150 hover:border-white/40 hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                      >
                        <span>New Pledge</span>
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* Account Giving History — only rendered for verified signed-in supporters */}
        {showHistorySection ? (
          <section
            aria-labelledby="donate-history-heading"
            className="mx-auto w-full max-w-[920px] border-t border-white/[0.09] px-5 pt-12 pb-20 sm:px-8 sm:pb-24"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="donate-history-heading"
                  className="m-0 font-sans text-[19px] font-semibold tracking-[-0.02em] text-white"
                >
                  Your Giving History
                </h2>
                <p className="mt-1 mb-0 break-all font-sans text-[13.5px] text-white/70">
                  Saved pledges for {user?.email}
                </p>
              </div>

              {pledges.length > 0 ? (
                <span className="font-sans text-[13px] font-medium text-white/70 tabular-nums">
                  {pledges.length} {pledges.length === 1 ? "pledge" : "pledges"}
                </span>
              ) : null}
            </div>

            {historyError ? (
              <p className="mt-4 font-sans text-[13.5px] text-rose-300">{historyError}</p>
            ) : null}

            {loadingPledges ? (
              <p className="mt-6 font-sans text-[13.5px] text-white/50">Loading saved pledges...</p>
            ) : (
              <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                <AnimatePresence initial={false}>
                  {pledges.map((item) => {
                    const total = item.amount + item.giftAidBonus;
                    return (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                        className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 font-sans text-[14.5px] font-semibold text-white tabular-nums">
                            <span>{formatMoneyDetailed(item.amount, item.currency)}</span>
                            <span aria-hidden="true" className="text-white/30">
                              ·
                            </span>
                            <span className="font-medium text-white/80">
                              {item.frequency === "monthly" ? "Monthly" : "One-Time"}
                            </span>
                            {item.giftAid ? (
                              <>
                                <span aria-hidden="true" className="text-white/30">
                                  ·
                                </span>
                                <span className="text-[13px] font-medium text-[#dfb11b]">
                                  +{formatMoneyDetailed(item.giftAidBonus, item.currency)} Gift Aid (
                                  {formatMoneyDetailed(total, item.currency)} total)
                                </span>
                              </>
                            ) : null}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 font-sans text-[12.5px] text-white/50 tabular-nums">
                            <span>{item.referenceCode}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatReceiptDate(item.createdAtMs)}</span>
                            {item.note ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="max-w-full break-words text-white/65">{item.note}</span>
                              </>
                            ) : null}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => downloadReceiptText(item)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 px-3.5 font-sans text-[12px] font-medium whitespace-nowrap shrink-0 text-white/85 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Receipt</span>
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDeletePledge(item.id)}
                            aria-label={`Remove pledge ${item.referenceCode}`}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white/45 transition-colors hover:bg-rose-500/15 hover:text-rose-200 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]"
                          >
                            {deletingId === item.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </MotionConfig>
  );
}
