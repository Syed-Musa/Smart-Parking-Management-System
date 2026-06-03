import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Phone, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AuthGlassCard } from "@/components/auth/AuthGlassCard";
import { FormField } from "@/components/auth/FormField";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordStrength } from "@/components/auth/PasswordStrength";
import { RoleSelector } from "@/components/auth/RoleSelector";
import { useAuth } from "@/hooks/useAuth";
import { useForm } from "@/hooks/useForm";
import { validateRegister } from "@/utils/validation";
import { getApiErrorMessage } from "@/utils/apiError";
import { ROLE_IDS } from "@/utils/constants";
import { getRoleRedirectPath } from "@/utils/navigation";
import { cn } from "@/utils/cn";

export function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPasswordHints, setShowPasswordHints] = useState(false);

  const {
    values,
    setFieldValue,
    setFieldTouched,
    validateAll,
    getFieldError,
  } = useForm({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      roleId: ROLE_IDS.USER,
    },
    validate: validateRegister,
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleRedirectPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateAll();
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fix the highlighted fields");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        roleId: values.roleId,
      });

      toast.success(`Welcome, ${result.user.name}! Sign in to continue.`);
      navigate("/login", {
        replace: true,
        state: { email: result.user.email },
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Registration failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthGlassCard>
      <div className="p-6 sm:p-8">
        <div className="auth-fade-up mb-6 space-y-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/20 text-accent">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
          <p className="text-sm text-muted-foreground">
            Join the smart parking platform — validated against campus security rules
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            id="name"
            label="Full name"
            required
            error={getFieldError("name")}
            hint="3–50 characters"
          >
            {({ errorId, hasError }) => (
              <Input
                id="name"
                name="name"
                autoComplete="name"
                placeholder="John Doe"
                value={values.name}
                onChange={(e) => setFieldValue("name", e.target.value)}
                onBlur={() => setFieldTouched("name")}
                disabled={isSubmitting}
                aria-invalid={hasError}
                aria-describedby={errorId}
                className={cn(hasError && "border-destructive focus-visible:ring-destructive/40")}
              />
            )}
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="email"
              label="Email"
              required
              error={getFieldError("email")}
            >
              {({ errorId, hasError }) => (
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
                  className={cn(hasError && "border-destructive focus-visible:ring-destructive/40")}
                />
              )}
            </FormField>

            <FormField
              id="phone"
              label="Mobile"
              required
              error={getFieldError("phone")}
              hint="10-digit Indian number"
            >
              {({ errorId, hasError }) => (
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    placeholder="9876543210"
                    maxLength={10}
                    value={values.phone}
                    onChange={(e) =>
                      setFieldValue("phone", e.target.value.replace(/\D/g, ""))
                    }
                    onBlur={() => setFieldTouched("phone")}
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
          </div>

          <FormField
            id="password"
            label="Password"
            required
            error={getFieldError("password")}
          >
            {({ errorId, hasError }) => (
              <div className="space-y-3">
                <PasswordField
                  id="password"
                  value={values.password}
                  onChange={(e) => setFieldValue("password", e.target.value)}
                  onBlur={() => setFieldTouched("password")}
                  onFocus={() => setShowPasswordHints(true)}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  hasError={hasError}
                  errorId={errorId}
                  disabled={isSubmitting}
                />
                {(showPasswordHints || values.password) && (
                  <PasswordStrength password={values.password} />
                )}
              </div>
            )}
          </FormField>

          <FormField
            id="confirmPassword"
            label="Confirm password"
            required
            error={getFieldError("confirmPassword")}
          >
            {({ errorId, hasError }) => (
              <PasswordField
                id="confirmPassword"
                value={values.confirmPassword}
                onChange={(e) => setFieldValue("confirmPassword", e.target.value)}
                onBlur={() => setFieldTouched("confirmPassword")}
                autoComplete="new-password"
                placeholder="Repeat your password"
                hasError={hasError}
                errorId={errorId}
                disabled={isSubmitting}
              />
            )}
          </FormField>

          <RoleSelector
            value={values.roleId}
            onChange={(roleId) => {
              setFieldValue("roleId", roleId);
              setFieldTouched("roleId");
            }}
            error={getFieldError("roleId")}
          />

          <Button
            type="submit"
            className="group h-11 w-full text-base"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Create account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>
        </form>

        <Separator className="my-6" />

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthGlassCard>
  );
}
