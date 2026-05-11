"use client";

import {
  LockOutlined,
  LoginOutlined,
  MailOutlined,
  PhoneOutlined,
  UserAddOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button, ConfigProvider, Input, Segmented, Typography, theme } from "antd";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Controller,
  type Control,
  type FieldError,
  type FieldValues,
  type Path,
  useForm,
} from "react-hook-form";
import { z } from "zod";

import { ApiError, apiRequest } from "@/lib/api";

import {
  AuthAlert,
  AuthCard,
  AuthCopy,
  AuthForm,
  AuthFormGrid,
  AuthShell,
  Field,
  FieldErrorText,
  FieldLabel,
  Kicker,
} from "./AuthPanel.styles";

const emailSchema = z.string().trim().email("Введите корректный email");
const passwordSchema = z
  .string()
  .min(5, "Минимум 5 символов")
  .max(50, "Максимум 50 символов");
const nameSchema = z
  .string()
  .trim()
  .min(3, "Минимум 3 символа")
  .max(50, "Максимум 50 символов");
const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+\d{5,15}$/, "Формат: + и 5-15 цифр");

const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

const registerSchema = loginSchema
  .extend({
    first_name: nameSchema,
    last_name: nameSchema,
    phone_number: phoneSchema,
    confirm_password: passwordSchema,
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Пароли должны совпадать",
    path: ["confirm_password"],
  });

type AuthMode = "login" | "register";
type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

type LoginResponse = {
  ok: boolean;
  message: string;
  user: {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    role_name: string;
  };
};

type RegisterResponse = {
  message: string;
};

type TextFieldProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  error?: FieldError;
  label: string;
  name: Path<TValues>;
  placeholder: string;
  prefix: React.ReactNode;
  autoComplete?: string;
  type?: "email" | "password" | "text";
};

function getSubmitError(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof TypeError) {
    return "Не удалось подключиться к backend. Проверьте, что FastAPI запущен на http://localhost:8005";
  }

  return "Что-то пошло не так. Попробуйте еще раз";
}

function TextField<TValues extends FieldValues>({
  control,
  error,
  label,
  name,
  placeholder,
  prefix,
  autoComplete,
  type = "text",
}: TextFieldProps<TValues>) {
  const inputStatus: "error" | undefined = error ? "error" : undefined;

  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Controller
        control={control}
        name={name}
        render={({ field }) => {
          const commonProps = {
            id: name,
            name: field.name,
            value: field.value ?? "",
            onBlur: field.onBlur,
            onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
              field.onChange(event.target.value);
            },
            size: "large" as const,
            status: inputStatus,
            autoComplete,
            prefix,
            placeholder,
          };

          return type === "password" ? (
            <Input.Password {...commonProps} />
          ) : (
            <Input {...commonProps} type={type} />
          );
        }}
      />
      <FieldErrorText>{error?.message}</FieldErrorText>
    </Field>
  );
}

function login(values: LoginValues) {
  return apiRequest<LoginResponse>("/auth/login/", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

function register(values: RegisterValues) {
  return apiRequest<RegisterResponse>("/auth/register/", {
    method: "POST",
    body: JSON.stringify(values),
  });
}

export default function AuthPanel() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      phone_number: "",
      email: "",
      password: "",
      confirm_password: "",
    },
  });

  const isLogin = mode === "login";
  const title = isLogin ? "Вход в аккаунт" : "Создание аккаунта";

  const primaryAction = useMemo(
    () => ({
      icon: isLogin ? <LoginOutlined /> : <UserAddOutlined />,
      label: isLogin ? "Войти" : "Зарегистрироваться",
    }),
    [isLogin],
  );

  const resetFeedback = () => {
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const loginMutation = useMutation({
    mutationFn: login,
    onMutate: resetFeedback,
    onSuccess: (result) => {
      setSuccessMessage(
        `${result.message} Добро пожаловать, ${result.user.first_name}!`,
      );
      router.push("/app");
    },
    onError: (error) => {
      setErrorMessage(getSubmitError(error));
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (values: RegisterValues) => {
      const result = await register(values);
      await login({
        email: values.email,
        password: values.password,
      });

      return result;
    },
    onMutate: resetFeedback,
    onSuccess: () => {
      registerForm.reset();
      router.push("/app");
    },
    onError: (error) => {
      setErrorMessage(getSubmitError(error));
    },
  });

  const isSubmitting = loginMutation.isPending || registerMutation.isPending;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: "#1677ff",
          borderRadius: 8,
          fontFamily: "Arial, Helvetica, sans-serif",
        },
      }}
    >
      <AuthShell>
        <AuthCopy aria-labelledby="auth-title">
          <Kicker>Messenger App</Kicker>
          <Typography.Title id="auth-title" level={1}>
            {title}
          </Typography.Title>
          <Typography.Paragraph>
            Безопасный доступ к чатам, задачам и профилю пользователя.
          </Typography.Paragraph>
        </AuthCopy>

        <AuthCard styles={{ body: { padding: 28 } }}>
          <Segmented<AuthMode>
            block
            value={mode}
            onChange={(value) => {
              setMode(value);
              resetFeedback();
            }}
            options={[
              { label: "Вход", value: "login" },
              { label: "Регистрация", value: "register" },
            ]}
          />

          {successMessage && (
            <AuthAlert showIcon type="success" message={successMessage} />
          )}

          {errorMessage && (
            <AuthAlert showIcon type="error" message={errorMessage} />
          )}

          {isLogin ? (
            <AuthForm
              noValidate
              onSubmit={loginForm.handleSubmit((values) =>
                loginMutation.mutate(values),
              )}
            >
              <TextField<LoginValues>
                control={loginForm.control}
                error={loginForm.formState.errors.email}
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                prefix={<MailOutlined />}
                placeholder="you@example.com"
              />

              <TextField<LoginValues>
                control={loginForm.control}
                error={loginForm.formState.errors.password}
                label="Пароль"
                name="password"
                type="password"
                autoComplete="current-password"
                prefix={<LockOutlined />}
                placeholder="Введите пароль"
              />

              <Button
                block
                size="large"
                type="primary"
                htmlType="submit"
                icon={primaryAction.icon}
                loading={isSubmitting}
              >
                {primaryAction.label}
              </Button>
            </AuthForm>
          ) : (
            <AuthForm
              noValidate
              onSubmit={registerForm.handleSubmit((values) =>
                registerMutation.mutate(values),
              )}
            >
              <AuthFormGrid>
                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.first_name}
                  label="Имя"
                  name="first_name"
                  autoComplete="given-name"
                  prefix={<UserOutlined />}
                  placeholder="Иван"
                />

                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.last_name}
                  label="Фамилия"
                  name="last_name"
                  autoComplete="family-name"
                  prefix={<UserOutlined />}
                  placeholder="Иванов"
                />

                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.phone_number}
                  label="Телефон"
                  name="phone_number"
                  autoComplete="tel"
                  prefix={<PhoneOutlined />}
                  placeholder="+79991234567"
                />

                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.email}
                  label="Email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  prefix={<MailOutlined />}
                  placeholder="you@example.com"
                />

                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.password}
                  label="Пароль"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  prefix={<LockOutlined />}
                  placeholder="Не короче 5 символов"
                />

                <TextField<RegisterValues>
                  control={registerForm.control}
                  error={registerForm.formState.errors.confirm_password}
                  label="Повторите пароль"
                  name="confirm_password"
                  type="password"
                  autoComplete="new-password"
                  prefix={<LockOutlined />}
                  placeholder="Повторите пароль"
                />
              </AuthFormGrid>

              <Button
                block
                size="large"
                type="primary"
                htmlType="submit"
                icon={primaryAction.icon}
                loading={isSubmitting}
              >
                {primaryAction.label}
              </Button>
            </AuthForm>
          )}
        </AuthCard>
      </AuthShell>
    </ConfigProvider>
  );
}
