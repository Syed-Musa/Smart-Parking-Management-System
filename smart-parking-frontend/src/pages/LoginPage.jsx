import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, LockKeyhole, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AuthGlassCard } from "@/components/auth/AuthGlassCard";
import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "@/hooks/useForm";
import { validateLogin } from "@/utils/validation";
import { getApiErrorMessage } from "@/utils/apiError";
import { getRoleRedirectPath } from "@/utils/navigation";
import { STORAGE_KEYS } from "@/utils/constants";
import { getItem, setItem, removeItem } from "@/utils/storage";
import { cn } from "@/utils/cn";

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const prefilledEmail = location.state?.email ?? "";

  const [rememberEmail, setRememberEmail] = useState(
    () => Boolean(getItem(STORAGE_KEYS.REMEMBER_EMAIL))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    values,
    setFieldValue,
    setFieldTouched,
    validateAll,
    getFieldError,
    setValues,
  } = useForm({
    initialValues: {
      email: prefilledEmail || getItem(STORAGE_KEYS.REMEMBER_EMAIL) || "",
      password: "",
    },
    validate: validateLogin,
  });

  useEffect(() => {
    if (prefilledEmail) {
      setValues((prev) => ({ ...prev, email: prefilledEmail }));
    }
  }, [prefilledEmail, setValues]);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleRedirectPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll();
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await login({
        email: values.email.trim(),
        password: values.password,
      });

      if (rememberEmail) {
        setItem(STORAGE_KEYS.REMEMBER_EMAIL, values.email.trim());
      } else {
        removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
      }

      toast.success(result.message ?? "Welcome back!");

      const from = location.state?.from?.pathname;
      const destination =
        from && from !== "/login" && from !== "/register"
          ? from
          : getRoleRedirectPath(result.user.role);

      navigate(destination, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Login failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGlassCard>
      <div className="p-6 sm:p-8">
        <div className="auth-fade-up mb-8 space-y-2" style={{ animationDelay: "60ms" }}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <LockKeyhole className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to access your smart parking dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <FormField
            id="email"
            label="Email address"
            required
            error={getFieldError("email")}
            className="auth-fade-up"
          >
            {({ errorId, hasError }) => (
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={values.email}
                  onChange={(e) => setFieldValue("email", e.target.value)}
                  onBlur={() => setFieldTouched("email")}
                  disabled={isSubmitting}
                  aria-invalid={hasError}
                  aria-describedby={errorId}
                  className={cn(
                    "pl-9",
                    hasError && "border-destructive focus-visible:ring-destructive/40"
                  )}
                />
              </div>
            )}
          </FormField>

          <FormField
            id="password"
            label="Password"
            required
            error={getFieldError("password")}
            className="auth-fade-up [animation-delay:120ms]"
          >
            {({ errorId, hasError }) => (
              <PasswordField
                id="password"
                value={values.password}
                onChange={(e) => setFieldValue("password", e.target.value)}
                onBlur={() => setFieldTouched("password")}
                autoComplete="current-password"
                placeholder="Enter your password"
                hasError={hasError}
                errorId={errorId}
                disabled={isSubmitting}
              />
            )}
          </FormField>

          <div className="auth-fade-up flex items-center justify-between gap-3 [animation-delay:180ms]">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              Remember email
            </label>
            <span className="text-xs text-muted-foreground">JWT secured session</span>
          </div>

          <Button
            type="submit"
            className="auth-fade-up group h-11 w-full text-base [animation-delay:240ms]"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>
        </form>

        <Separator className="auth-fade-up my-6 [animation-delay:300ms]" />

        <p className="auth-fade-up text-center text-sm text-muted-foreground [animation-delay:360ms]">
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create one free
          </Link>
        </p>
      </div>
    </AuthGlassCard>
  );
}
