import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { AuthCard } from "../components/AuthCard";
import { authService } from "../services/authService";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";

export const RegisterPage = () => {
  const { completeAuth, isAuthenticated } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      role: "developer",
    },
  });

  const mutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (data) => {
      completeAuth(data);
      notify("Your DevForge workspace identity is ready.");
      navigate("/app");
    },
    onError: (error) => notify(error.message, "error"),
  });

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <AuthCard
      title="Create account"
      subtitle="Start with secure identity and role-aware access."
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
      >
        <Input
          label="Name"
          error={errors.name?.message}
          {...register("name", { required: "Name is required." })}
        />
        <Input
          label="Email"
          type="email"
          error={errors.email?.message}
          {...register("email", { required: "Email is required." })}
        />
        <Input
          label="Password"
          type="password"
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required.",
            minLength: { value: 8, message: "Use at least 8 characters." },
          })}
        />
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-ink-700 dark:text-ink-100">
            Role
          </span>
          <select
            className="w-full rounded-lg border border-ink-100 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-white/5"
            {...register("role")}
          >
            <option value="developer">Developer</option>
            <option value="manager">Manager</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <p className="muted-text mt-5 text-center text-sm">
        Already have an account?{" "}
        <Link className="font-semibold text-brand-600" to="/login">
          Sign in
        </Link>
      </p>
    </AuthCard>
  );
};
