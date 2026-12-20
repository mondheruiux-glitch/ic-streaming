import * as React from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { CheckCircle2, Eye, EyeOff, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { auth, googleProvider, syncUserProfile } from "../../lib/firebase";

export type AuthMode = "signup" | "signin";

interface PosterTile {
  title: string;
  src: string;
}

const POSTER_ROWS: PosterTile[][] = [
  [
    { title: "Commanders of the Faithful", src: "/assets/islamchannel/shows/commanders-of-the-faithful.jpg" },
    { title: "Omar", src: "/assets/islamchannel/shows/omar.jpg" },
    { title: "Footsteps of Ibrahim", src: "/assets/islamchannel/shows/footsteps-of-ibrahim-2026.jpg" },
    { title: "The Final Legacy", src: "/assets/islamchannel/shows/the-final-legacy.jpg" },
    { title: "Mosques Around The World", src: "/assets/islamchannel/shows/mosques-around-the-world.jpg" },
    { title: "Islamic Civilisation", src: "/assets/islamchannel/shows/islamic-civilisation.jpg" },
    { title: "The Holy Quran", src: "/assets/islamchannel/shows/the-holy-quran.jpg" },
  ],
  [
    { title: "The Conquest of Makkah", src: "/assets/islamchannel/shows/the-conquest-of-makkah.jpg" },
    { title: "Bilal: A New Breed of Hero", src: "/assets/islamchannel/shows/bilal-a-new-breed-of-hero.jpg" },
    { title: "The Chronicles of Ibrahim", src: "/assets/islamchannel/shows/the-chronicles-of-ibrahim.jpg" },
    { title: "Ramadan Journeys", src: "/assets/islamchannel/shows/ramadan-journeys.jpg" },
    { title: "Ibn Battuta", src: "/assets/islamchannel/shows/ibn-battuta.jpg" },
    { title: "The Cities of Faith", src: "/assets/islamchannel/shows/the-cities-of-faith.jpg" },
    { title: "Hajj: Journey of a Lifetime", src: "/assets/islamchannel/shows/hajj-journey-of-a-lifetime.jpg" },
  ],
  [
    { title: "The Battle of Badr", src: "/assets/islamchannel/shows/the-battle-of-badr.jpg" },
    { title: "Conversations in the Quran", src: "/assets/islamchannel/shows/conversations-in-the-quran.jpg" },
    { title: "The Chronicles of Musa", src: "/assets/islamchannel/shows/the-chronicles-of-musa.jpg" },
    { title: "Food in the Quran", src: "/assets/islamchannel/shows/food-in-the-quran.jpg" },
    { title: "Oriental Scholars", src: "/assets/islamchannel/shows/oriental-scholars.jpg" },
    { title: "Travel With Me", src: "/assets/islamchannel/shows/travel-with-me.jpg" },
    { title: "The Name I Need", src: "/assets/islamchannel/shows/the-name-i-need.jpg" },
  ],
  [
    { title: "The Salahuddin Generation", src: "/assets/islamchannel/shows/the-salahuddin-generation.jpg" },
    { title: "Men Around the Prophet", src: "/assets/islamchannel/shows/men-around-the-prophet.jpg" },
    { title: "The Halal Money Show", src: "/assets/islamchannel/shows/the-halal-money-show.jpg" },
    { title: "Places in the Quran", src: "/assets/islamchannel/shows/places-in-the-quran.jpg" },
    { title: "Exploring the Quran", src: "/assets/islamchannel/shows/exploring-the-quran.jpg" },
    { title: "Ramadan in the Islamic World", src: "/assets/islamchannel/shows/ramadan-in-the-islamic-world.jpg" },
    { title: "The Great Judges", src: "/assets/islamchannel/shows/the-great-judges.jpg" },
  ],
];

function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: string }).code)
      : "";

  switch (code) {
    case "auth/operation-not-allowed":
      return "Email/password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method). Use Continue with Google below or enable Email/Password.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password. Please check your details and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment before trying again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before finishing.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Please allow popups for this site and try again.";
    default:
      return error instanceof Error
        ? error.message.replace(/^Firebase:\s*/i, "")
        : "Authentication failed. Please try again.";
  }
}

interface NetflixAuthViewProps {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onExit: (targetView?: "home" | "mylist") => void;
}

export default function NetflixAuthView({
  mode,
  onModeChange,
  onExit,
}: NetflixAuthViewProps) {
  const [user, setUser] = React.useState<User | null>(() => auth.currentUser);
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(true);
  const [showResetHelp, setShowResetHelp] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [infoMsg, setInfoMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
    });
    return unsubscribe;
  }, []);

  React.useEffect(() => {
    setErrorMsg(null);
    setInfoMsg(null);
    setShowResetHelp(false);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (mode === "signup" && trimmedName.length < 1) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Your password must contain at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );

      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        await updateProfile(cred.user, {
          displayName: trimmedName.slice(0, 80),
        });
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Non-blocking if email dispatch is rate-limited
        }
        if (cred.user.emailVerified) {
          await syncUserProfile(cred.user, {
            rememberMe,
            provider: "password",
            displayNameOverride: trimmedName,
          });
        }
        setInfoMsg(
          `Account created for ${trimmedName}. Check ${trimmedEmail} for your verification link.`
        );
      } else {
        const cred = await signInWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        if (cred.user.emailVerified) {
          await syncUserProfile(cred.user, {
            rememberMe,
            provider: "password",
          });
        }
        setInfoMsg("Signed in to Islam Channel.");
      }
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      await setPersistence(
        auth,
        rememberMe ? browserLocalPersistence : browserSessionPersistence
      );
      const cred = await signInWithPopup(auth, googleProvider);
      await syncUserProfile(cred.user, {
        rememberMe,
        provider: "google",
      });
      setInfoMsg("Welcome to Islam Channel.");
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMsg("Enter your email address above, then select Send Reset Link.");
      return;
    }
    setIsSubmitting(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setInfoMsg(`Password reset email sent to ${trimmedEmail}.`);
      setShowResetHelp(false);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      await sendEmailVerification(user);
      setInfoMsg(`Verification link sent to ${user.email}.`);
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);
    try {
      await signOut(auth);
      setInfoMsg("You have been signed out.");
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#131015] text-white">
      {/* Tilted Netflix-Style Programme Poster Collage */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#131015] select-none"
      >
        <div className="netflix-collage-grid absolute -inset-[22%] flex flex-col justify-center gap-3.5 sm:gap-4">
          {POSTER_ROWS.map((row, rowIndex) => {
            const trackClasses = [
              "netflix-row-track-left-slow",
              "netflix-row-track-right-slow",
              "netflix-row-track-left-med",
              "netflix-row-track-right-med",
            ];
            const trackClass = trackClasses[rowIndex % trackClasses.length];
            const loopedRow = [...row, ...row];
            return (
              <div key={rowIndex} className="overflow-visible">
                <div className={cn("flex gap-3.5 sm:gap-4", trackClass)}>
                  {loopedRow.map((tile, tileIdx) => (
                    <div
                      key={`${rowIndex}-${tile.title}-${tileIdx}`}
                      className="relative aspect-[16/10] w-[220px] shrink-0 overflow-hidden rounded-[6px] border border-white/10 bg-zinc-900 shadow-2xl sm:w-[270px] lg:w-[310px]"
                    >
                      <img
                        src={tile.src}
                        alt=""
                        loading="eager"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover brightness-[0.84] contrast-[1.06]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                      <span className="absolute inset-x-2.5 bottom-2 truncate text-[11px] font-semibold tracking-wide text-white/85 drop-shadow">
                        {tile.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Subtle Breathing Warm Ambient Glow */}
        <div className="auth-ambient-glow absolute left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(223,177,27,0.13)_0%,rgba(223,177,27,0.03)_45%,transparent_72%)] blur-2xl" />

        {/* Netflix Vignette Contrast Scrim */}
        <div className="absolute inset-0 bg-[#131015]/38" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(19,16,21,0.18)_0%,rgba(19,16,21,0.82)_68%,rgba(19,16,21,0.96)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#131015]/90 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#131015]/95 to-transparent" />
      </div>

      {/* Top Minimal Brand Header (Matching Home Nav Logo) */}
      <div className="relative z-20 mx-auto flex h-16 w-full max-w-[1440px] items-center px-[clamp(20px,3.4vw,52px)]">
        <button
          type="button"
          onClick={() => onExit("home")}
          aria-label="Return to Islam Channel home"
          className="inline-flex h-[28px] items-center transition-opacity hover:opacity-85 md:h-[30px]"
        >
          <img
            src="/assets/aistudio/Image_8b61a9cc.png"
            alt="Islam Channel"
            referrerPolicy="no-referrer"
            className="h-[21px] w-auto object-contain md:h-[24px]"
          />
        </button>
      </div>

      {/* Centered Islam Channel Apple Glass Auth Card */}
      <div className="relative z-20 mx-auto flex w-full flex-1 items-center justify-center px-4 pb-12 pt-2 sm:px-6">
        <div
          className="apple-auth-glass relative w-full max-w-[448px] overflow-hidden rounded-[26px] px-5 py-7 min-[380px]:px-7 min-[380px]:py-9 sm:px-11 sm:py-11"
        >
          {user ? (
            <div className="flex flex-col gap-5">
              <div>
                <p className="text-xs font-medium tracking-[0.04em] text-white/75">
                  Islam Channel Member
                </p>
                <h1 className="mt-1.5 break-words text-[26px] sm:text-[28px] font-semibold tracking-[-0.03em] text-white [text-wrap:balance]">
                  Welcome back, {user.displayName || "Member"}
                </h1>
              </div>

              <div className="rounded-2xl border border-white/22 bg-white/[0.06] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {user.displayName || "Islam Channel Member"}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-white/75">
                      {user.email}
                    </p>
                  </div>
                  <CheckCircle2
                    className={cn(
                      "size-5 shrink-0",
                      user.emailVerified ? "text-emerald-400" : "text-[#dfb11b]"
                    )}
                    aria-hidden="true"
                  />
                </div>

                {!user.emailVerified ? (
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <p className="text-xs leading-relaxed text-[#f3d977]">
                      Verify your email address to sync your profile across devices.
                    </p>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleResendVerification()}
                      className="mt-2.5 inline-flex min-h-[36px] items-center rounded-full border border-white/20 bg-white/[0.08] px-4 text-xs font-medium text-white transition-colors hover:bg-white/[0.15]"
                    >
                      Resend verification email
                    </button>
                  </div>
                ) : null}
              </div>

              {errorMsg ? (
                <div
                  role="alert"
                  className="rounded-xl border border-[#dfb11b]/40 bg-[#dfb11b]/10 px-3.5 py-2.5 text-[13px] leading-snug text-[#f5d76e]"
                >
                  {errorMsg}
                </div>
              ) : null}

              {infoMsg ? (
                <div
                  role="status"
                  className="rounded-xl border border-white/20 bg-white/[0.08] px-3.5 py-2.5 text-[13px] leading-snug text-white/90"
                >
                  {infoMsg}
                </div>
              ) : null}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => onExit("home")}
                  className="h-12 w-full rounded-full bg-white px-5 text-[14.5px] font-semibold text-black transition-all hover:bg-[#e5e7eb] active:scale-[0.99]"
                >
                  Start Watching
                </button>
                <button
                  type="button"
                  onClick={() => onExit("mylist")}
                  className="h-12 w-full rounded-full border border-white/22 bg-[linear-gradient(160deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.06)_100%)] px-5 text-sm font-medium text-white/95 transition-colors hover:border-white/35 hover:bg-white/[0.14]"
                >
                  Open My List
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void handleSignOut()}
                  className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-medium text-white/65 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Display Heading */}
              <div>
                <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.03em] text-white [text-wrap:balance]">
                  {mode === "signup" ? "Create Account" : "Sign In"}
                </h1>
              </div>

              {errorMsg ? (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-[#dfb11b]/40 bg-[#dfb11b]/10 px-3.5 py-3 text-[13px] leading-relaxed text-[#f5d76e]"
                >
                  {errorMsg}
                </div>
              ) : null}

              {infoMsg ? (
                <div
                  role="status"
                  className="mt-4 rounded-xl border border-white/20 bg-white/[0.08] px-3.5 py-3 text-[13px] leading-relaxed text-white/90"
                >
                  {infoMsg}
                </div>
              ) : null}

              <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 flex flex-col gap-3.5" noValidate>
                {mode === "signup" ? (
                  <div>
                    <label htmlFor="auth-fullname" className="sr-only">
                      Full name
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      maxLength={80}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="h-12 w-full rounded-xl border border-white/28 bg-white/[0.1] px-4 text-[15px] text-white placeholder:text-white/65 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] transition-colors focus:border-white/60 focus:bg-white/[0.15] focus:outline-none"
                    />
                  </div>
                ) : null}

                <div>
                  <label htmlFor="auth-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="h-12 w-full rounded-xl border border-white/28 bg-white/[0.1] px-4 text-[15px] text-white placeholder:text-white/65 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] transition-colors focus:border-white/60 focus:bg-white/[0.15] focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="auth-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      mode === "signup" ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "signup"
                        ? "Create password (min. 6 characters)"
                        : "Password"
                    }
                    className="h-12 w-full rounded-xl border border-white/28 bg-white/[0.1] pl-4 pr-11 text-[15px] text-white placeholder:text-white/65 shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)] transition-colors focus:border-white/60 focus:bg-white/[0.15] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/[0.1] hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-2 h-12 w-full rounded-full bg-white px-5 text-[15px] font-semibold text-black transition-all hover:bg-[#e5e7eb] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? mode === "signup"
                      ? "Creating Account..."
                      : "Signing In..."
                    : mode === "signup"
                      ? "Create Account"
                      : "Sign In"}
                </button>

                {/* Remember Me + Need Help Row */}
                <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2 text-[13px] text-white/75">
                  <label className="inline-flex cursor-pointer items-center gap-2 select-none transition-colors hover:text-white">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="h-4 w-4 rounded border border-white/35 bg-white/12 accent-[#dfb11b]"
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowResetHelp((prev) => !prev)}
                    className="text-white/80 transition-colors hover:text-white hover:underline"
                  >
                    Need help?
                  </button>
                </div>
              </form>

              {showResetHelp ? (
                <div className="mt-3.5 rounded-xl border border-white/12 bg-white/[0.05] p-3.5 text-xs text-white/80">
                  <p className="leading-relaxed">
                    Enter your email address above to receive a password reset link.
                  </p>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void handlePasswordReset()}
                    className="mt-2.5 inline-flex min-h-[34px] items-center rounded-full border border-white/20 bg-white/[0.1] px-3.5 font-medium text-white transition-colors hover:bg-white/[0.18]"
                  >
                    Send Reset Link
                  </button>
                </div>
              ) : null}

              {/* OR Divider + Continue with Google Glass Pill */}
              <div className="my-5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.14em] text-white/65">
                <span className="h-px flex-1 bg-white/18" />
                <span>or</span>
                <span className="h-px flex-1 bg-white/18" />
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleGoogleSignIn()}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-full border border-white/26 bg-[linear-gradient(160deg,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.06)_100%)] px-5 text-sm font-medium text-white/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-colors hover:border-white/40 hover:bg-white/[0.15] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12Z"
                  />
                  <path
                    fill="#34A853"
                    d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-3.9 0-5.2-2.6-5.5-3.9l-3.2 2.5C4.8 19.3 8.1 21.5 12 21.5Z"
                  />
                  <path
                    fill="#4285F4"
                    d="M21.1 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.6 2.7-4.1 2.7-7.9Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              {/* Mode Switch Footer */}
              <div className="mt-6 text-[14px] text-white/75">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => onModeChange("signin")}
                      className="font-semibold text-[#dfb11b] hover:underline"
                    >
                      Sign in now.
                    </button>
                  </>
                ) : (
                  <>
                    New to Islam Channel?{" "}
                    <button
                      type="button"
                      onClick={() => onModeChange("signup")}
                      className="font-semibold text-[#dfb11b] hover:underline"
                    >
                      Sign up now.
                    </button>
                  </>
                )}
              </div>

              <p className="mt-3 text-[12px] leading-relaxed text-white/68">
                Syncs your My List watchlist and preferences across devices.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Subtle Bottom Spacer */}
      <div className="relative z-20 h-4" />
    </div>
  );
}
