import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { AuthCard } from "../components/AuthCard";
import { authService } from "../services/authService";
import { useAuth } from "../../../context/AuthContext";
import { useToast } from "../../../context/ToastContext";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";

export const LoginPage = () => {
  const { completeAuth, isAuthenticated } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "owner@devforge.ai",
      password: "Password123",
    },
  });

  const mutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      completeAuth(data);
      notify("Welcome back to DevForge AI.");
      navigate("/app");
    },
    onError: (error) => notify(error.message, "error"),
  });

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <AuthCard title="Sign in" subtitle="Use your DevForge account to continue.">
      <form
        className="space-y-4"
        onSubmit={handleSubmit((values) => mutation.mutate(values))}
      >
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
          {...register("password", { required: "Password is required." })}
        />
        <Button type="submit" className="w-full" disabled={mutation.isPending}>
          {mutation.isPending ? "Signing in..." : "Sign in"}
        </Button>
      </form>
      <p className="muted-text mt-5 text-center text-sm">
        New here?{" "}
        <Link className="font-semibold text-brand-600" to="/register">
          Create an account
        </Link>
      </p>
    </AuthCard>
  );
};
