"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type AuthMode = "login" | "register";

/** Единый стейт всех полей формы (оба режима). */
export interface AuthFormData {
  name: string;
  email: string;
  password: string;
  remember: boolean;
  agreeTerms?: boolean;
}

type FieldName = "name" | "email" | "password" | "agreeTerms";
type FieldErrors = Partial<Record<FieldName, string>>;

export interface AuthFormProps {
  /** Стартовий режим. */
  defaultMode?: AuthMode;
  /**
   * Точка прив'язки до API. Отримує тільки поля, релевантні режиму:
   *  login    → { email, password, remember }
   *  register → { name, email, password }
   * Якщо функція кине помилку — повідомлення з'явиться у формі.
   */
  onSubmit?: (mode: AuthMode, data: Partial<AuthFormData>) => Promise<void> | void;
  /** Куди веде «Забули пароль?». */
  forgotPasswordHref?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants & validation
// ─────────────────────────────────────────────────────────────────────────────

const TABS: { mode: AuthMode; label: string }[] = [
  { mode: "login", label: "Вхід" },
  { mode: "register", label: "Реєстрація" },
];

const COPY: Record<AuthMode, { title: string; subtitle: string; submit: string }> = {
  login: {
    title: "З поверненням",
    subtitle: "Увійдіть, щоб продовжити роботу в кабінеті",
    submit: "Увійти",
  },
  register: {
    title: "Створіть акаунт",
    subtitle: "Почніть безкоштовно — це займе менше хвилини",
    submit: "Зареєструватися",
  },
};

const INITIAL_FORM: AuthFormData = { name: "", email: "", password: "", remember: false, agreeTerms: false };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

/** Порядок ключів = порядок полів у формі (фокус переходить на перше невалідне). */
function validate(mode: AuthMode, form: AuthFormData): FieldErrors {
  const errors: FieldErrors = {};
  if (mode === "register" && form.name.trim().length < 2) {
    errors.name = "Введіть ваше ім'я (мінімум 2 символи)";
  }
  if (!EMAIL_RE.test(form.email.trim())) {
    errors.email = "Введіть коректний email";
  }
  if (mode === "login" && form.password.length === 0) {
    errors.password = "Введіть пароль";
  }
  if (mode === "register" && form.password.length < MIN_PASSWORD) {
    errors.password = `Мінімум ${MIN_PASSWORD} символів`;
  }
  if (mode === "register" && !form.agreeTerms) {
    errors.agreeTerms = "Необхідно погодитися з Умовами та Політикою конфіденційності";
  }
  return errors;
}

// ─────────────────────────────────────────────────────────────────────────────
// Building blocks
// ─────────────────────────────────────────────────────────────────────────────

/** Плавно раскрывает/скрывает блок. Учитывает prefers-reduced-motion. */
function Collapse({ show, children }: { show: boolean; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {show && (
        <motion.div
          key="collapse"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.25, ease: "easeOut" }}
          // p-1/-m-1: чтобы overflow-hidden не обрезал focus ring соседних инпутов
          className="-m-1 overflow-hidden p-1"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FieldProps {
  id: string;
  name: FieldName;
  label: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  icon: ReactNode;
  autoComplete: string;
  placeholder?: string;
  inputMode?: "email" | "text";
  error?: string;
  hint?: string;
  /** Элемент справа внутри поля (например, глаз пароля). */
  trailing?: ReactNode;
}

function Field({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  icon,
  autoComplete,
  placeholder,
  inputMode,
  error,
  hint,
  trailing,
}: FieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#1C1317]">
        {label}
      </label>

      <div className="group relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-[#7A6B72] transition-colors group-focus-within:text-[#5C1D2E]"
        >
          {icon}
        </span>

        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          inputMode={inputMode}
          placeholder={placeholder}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          // Не блокируем paste и менеджеры паролей (WCAG 3.3.8)
          spellCheck={false}
          autoCapitalize={name === "name" ? "words" : "none"}
          className={[
            "w-full rounded-xl border bg-[#FCFAF8] py-3 pl-11 text-sm text-[#1C1317]",
            trailing ? "pr-11" : "pr-4",
            "placeholder:text-[#A8989F] transition-all duration-200 motion-reduce:transition-none shadow-sm",
            "focus:outline-none focus:ring-2",
            error
              ? "border-red-500/60 focus:border-red-500 focus:ring-red-500/20"
              : "border-[#E8DCD5] hover:border-[#D48B80] focus:border-[#5C1D2E] focus:ring-[#5C1D2E]/20 bg-white",
          ].join(" ")}
        />

        {trailing}
      </div>

      <Collapse show={Boolean(hint)}>
        <p id={hintId} className="pt-1.5 text-xs text-[#7A6B72]">
          {hint}
        </p>
      </Collapse>

      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthForm
// ─────────────────────────────────────────────────────────────────────────────

export default function AuthForm({
  defaultMode = "login",
  onSubmit,
  forgotPasswordHref = "#",
}: AuthFormProps) {
  const uid = useId();
  const reduce = useReducedMotion();

  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [form, setForm] = useState<AuthFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const tabRefs = useRef<Record<AuthMode, HTMLButtonElement | null>>({ login: null, register: null });

  const isLogin = mode === "login";
  const copy = COPY[mode];
  const ids = {
    name: `${uid}-name`,
    email: `${uid}-email`,
    password: `${uid}-password`,
    agreeTerms: `${uid}-agreeTerms`,
    panel: `${uid}-panel`,
    tab: (m: AuthMode) => `${uid}-tab-${m}`,
  };

  // ── Handlers ───────────────────────────────────────────────────────────────

  function switchMode(next: AuthMode, moveFocus = false) {
    if (next === mode || loading) return;
    setMode(next);
    setErrors({});
    setSubmitError(null);
    setShowPassword(false);
    if (moveFocus) tabRefs.current[next]?.focus();
  }

  /** Роль tablist: ←/→/Home/End переключают вкладки (WAI-ARIA Authoring Practices). */
  function handleTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((t) => t.mode === mode);
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next === null) return;
    e.preventDefault();
    switchMode(TABS[next].mode, true);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (name in errors) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (submitError) setSubmitError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (loading) return;

    const found = validate(mode, form);
    setErrors(found);
    setSubmitError(null);

    const firstInvalid = (Object.keys(found) as FieldName[])[0];
    if (firstInvalid) {
      // Фокус на первое невалидное поле — скринридер сразу зачитает ошибку через aria-describedby
      (e.currentTarget.elements.namedItem(firstInvalid) as HTMLElement | null)?.focus();
      return;
    }

    const payload: Partial<AuthFormData> = isLogin
      ? { email: form.email.trim(), password: form.password, remember: form.remember }
      : { name: form.name.trim(), email: form.email.trim(), password: form.password };

    setLoading(true);
    try {
      // TODO: привязать к API, например:
      //   await fetch(isLogin ? "/api/auth/login" : "/api/auth/register", {
      //     method: "POST",
      //     headers: { "Content-Type": "application/json" },
      //     body: JSON.stringify(payload),
      //   });
      await onSubmit?.(mode, payload);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAF8F5] p-4">
      {/* Мягкое акцентное свечение */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/4 h-[360px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5C1D2E]/8 blur-[110px]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#E8DCD5] bg-white p-6 shadow-xl shadow-[#5C1D2E]/5 sm:p-8">
        {/* Переключатель режимов */}
        <div
          role="tablist"
          aria-label="Режим авторизации"
          onKeyDown={handleTabKeyDown}
          className="relative mb-8 grid grid-cols-2 rounded-xl border border-[#E8DCD5] bg-[#F5EFEB] p-1"
        >
          {TABS.map((tab) => {
            const selected = tab.mode === mode;
            return (
              <button
                key={tab.mode}
                ref={(el) => {
                  tabRefs.current[tab.mode] = el;
                }}
                type="button"
                role="tab"
                id={ids.tab(tab.mode)}
                aria-selected={selected}
                aria-controls={ids.panel}
                tabIndex={selected ? 0 : -1}
                onClick={() => switchMode(tab.mode)}
                className={[
                  "relative rounded-lg px-4 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1D2E]",
                  selected ? "text-[#1C1317]" : "text-[#7A6B72] hover:text-[#1C1317]",
                ].join(" ")}
              >
                {selected && (
                  <motion.span
                    layoutId={`${uid}-pill`}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg border border-[#E8DCD5] bg-white shadow-sm"
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 36 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div role="tabpanel" id={ids.panel} aria-labelledby={ids.tab(mode)}>
          {/* Заголовок */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: reduce ? 0 : 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -6 }}
              transition={{ duration: reduce ? 0 : 0.15 }}
              className="mb-6 text-center sm:text-left"
            >
              <h1 className="text-2xl font-serif font-bold tracking-tight text-[#1C1317]">{copy.title}</h1>
              <p className="mt-1 text-xs text-[#5C4E55]">{copy.subtitle}</p>
            </motion.div>
          </AnimatePresence>

          <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
            {submitError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                {submitError}
              </div>
            )}

            {/* Имя — только регистрация */}
            <Collapse show={!isLogin}>
              <div className="pb-4">
                <Field
                  id={ids.name}
                  name="name"
                  label="Ім'я"
                  value={form.name}
                  onChange={handleChange}
                  icon={<User className="h-[18px] w-[18px]" />}
                  autoComplete="name"
                  placeholder="Як до вас звертатися"
                  error={errors.name}
                />
              </div>
            </Collapse>

            <div className="pb-4">
              <Field
                id={ids.email}
                name="email"
                label="Email"
                type="email"
                inputMode="email"
                value={form.email}
                onChange={handleChange}
                icon={<Mail className="h-[18px] w-[18px]" />}
                autoComplete={isLogin ? "username" : "email"}
                placeholder="you@example.com"
                error={errors.email}
              />
            </div>

            <div className="pb-4">
              <Field
                id={ids.password}
                name="password"
                label="Пароль"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                icon={<Lock className="h-[18px] w-[18px]" />}
                autoComplete={isLogin ? "current-password" : "new-password"}
                placeholder="••••••••"
                hint={isLogin ? undefined : `Мінімум ${MIN_PASSWORD} символів`}
                error={errors.password}
                trailing={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Приховати пароль" : "Показати пароль"}
                    aria-controls={ids.password}
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[#7A6B72] transition-colors hover:text-[#1C1317] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5C1D2E] motion-reduce:transition-none"
                  >
                    {showPassword ? (
                      <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                    ) : (
                      <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                    )}
                  </button>
                }
              />
            </div>

            {/* Запомнить меня + Забыли пароль — только вход */}
            <Collapse show={isLogin}>
              <div className="flex items-center justify-between pb-4">
                <label className="group flex cursor-pointer select-none items-center gap-2.5 text-xs text-[#5C4E55]">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-[18px] w-[18px] items-center justify-center rounded-md border border-[#E8DCD5] bg-white text-white transition-all peer-checked:border-[#5C1D2E] peer-checked:bg-[#5C1D2E] peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C1D2E] group-hover:border-[#5C1D2E] motion-reduce:transition-none [&>svg]:scale-0 peer-checked:[&>svg]:scale-100 shadow-sm"
                  >
                    <Check className="h-3 w-3 transition-transform motion-reduce:transition-none text-white" strokeWidth={3} />
                  </span>
                  Запам&apos;ятати мене
                </label>

                <a
                  href={forgotPasswordHref}
                  className="rounded text-xs font-medium text-[#5C1D2E] transition-colors hover:text-[#8B2644] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1D2E] motion-reduce:transition-none"
                >
                  Забули пароль?
                </a>
              </div>
            </Collapse>

            {/* Згода з Умовами та Політикою конфіденційності — обов'язково для реєстрації */}
            <Collapse show={!isLogin}>
              <div className="pb-4 pt-1">
                <label className="group flex cursor-pointer select-none items-start gap-2.5 text-xs text-[#5C4E55]">
                  <input
                    type="checkbox"
                    name="agreeTerms"
                    id={ids.agreeTerms}
                    checked={Boolean(form.agreeTerms)}
                    onChange={handleChange}
                    className="peer sr-only"
                    aria-invalid={errors.agreeTerms ? true : undefined}
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border bg-white text-white transition-all peer-checked:border-[#5C1D2E] peer-checked:bg-[#5C1D2E] peer-focus-visible:ring-2 peer-focus-visible:ring-[#5C1D2E] motion-reduce:transition-none [&>svg]:scale-0 peer-checked:[&>svg]:scale-100 shadow-sm ${
                      errors.agreeTerms ? "border-red-500" : "border-[#E8DCD5] group-hover:border-[#5C1D2E]"
                    }`}
                  >
                    <Check className="h-3 w-3 transition-transform motion-reduce:transition-none text-white" strokeWidth={3} />
                  </span>
                  <span className="leading-relaxed">
                    Я погоджуюся з{" "}
                    <a
                      href="/terms"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#5C1D2E] underline hover:text-[#8B2644] font-semibold"
                    >
                      Умовами використання
                    </a>{" "}
                    та{" "}
                    <a
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#5C1D2E] underline hover:text-[#8B2644] font-semibold"
                    >
                      Політикою конфіденційності
                    </a>
                  </span>
                </label>

                {errors.agreeTerms && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.agreeTerms}
                  </p>
                )}
              </div>
            </Collapse>

            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#5C1D2E] via-[#6B1D35] to-[#8C2B45] hover:brightness-110 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#5C1D2E]/25 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1D2E] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Зачекайте…</span>
                </>
              ) : (
                <>
                  <span>{copy.submit}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none text-white"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[#7A6B72]">
            {isLogin ? "Ще не маєте акаунту?" : "Вже зареєстровані?"}{" "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "register" : "login")}
              className="rounded font-semibold text-[#5C1D2E] transition-colors hover:text-[#8B2644] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C1D2E] motion-reduce:transition-none"
            >
              {isLogin ? "Зареєструватися" : "Увійти"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
