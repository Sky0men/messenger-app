"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar, Form, Input, Typography, Upload } from "antd";
import type { UploadProps } from "antd";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { getAssetUrl } from "@/lib/api";

import { useProfile } from "../hooks";
import {
  AvatarBlock,
  AvatarButton,
  FormAction,
  Position,
  ProfileCard,
  ProfileContent,
  ProfileForm,
  ProfileGrid,
  ProfileHead,
  ProfileSection,
  WideField,
} from "./ProfileView.styles";

const profileSchema = z.object({
  first_name: z.string().trim().min(3, "Минимум 3 символа").max(50),
  last_name: z.string().trim().min(3, "Минимум 3 символа").max(50),
  position: z.string().trim().max(100).optional(),
});

const passwordSchema = z
  .object({
    current_password: z.string().min(5, "Минимум 5 символов"),
    new_password: z.string().min(5, "Минимум 5 символов").max(50),
    confirm_password: z.string().min(5, "Минимум 5 символов"),
  })
  .refine((values) => values.new_password === values.confirm_password, {
    message: "Пароли должны совпадать",
    path: ["confirm_password"],
  });

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

export function ProfileView() {
  const profile = useProfile();
  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: {
      first_name: profile.profile?.first_name ?? "",
      last_name: profile.profile?.last_name ?? "",
      position: profile.profile?.position ?? "",
    },
  });
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      confirm_password: "",
    },
  });

  const uploadProps: UploadProps = {
    accept: "image/jpeg,image/png,image/webp",
    showUploadList: false,
    beforeUpload: (file) => {
      profile.uploadAvatarMutation.mutate(file);
      return false;
    },
  };

  const handleProfileSubmit = profileForm.handleSubmit((values) => {
    profile.updateProfileMutation.mutate({
      first_name: values.first_name,
      last_name: values.last_name,
      position: values.position || null,
    });
  });

  const handlePasswordSubmit = passwordForm.handleSubmit((values) => {
    profile.updatePasswordMutation.mutate(
      {
        current_password: values.current_password,
        new_password: values.new_password,
      },
      {
        onSuccess: () => passwordForm.reset(),
      },
    );
  });

  return (
    <ProfileContent>
      <ProfileSection>
        <ProfileHead>
          <div>
            <Typography.Title level={1}>Личный кабинет</Typography.Title>
            <Typography.Text type="secondary">
              Аватар, должность и настройки безопасности.
            </Typography.Text>
          </div>
        </ProfileHead>

        <ProfileGrid>
          <ProfileCard $area="summary">
            <AvatarBlock>
              <Avatar
                size={96}
                src={getAssetUrl(profile.profile?.avatar_url)}
              >
                {profile.profile?.first_name?.[0]}
              </Avatar>
              <div>
                <Typography.Title level={3}>
                  {profile.profile
                    ? `${profile.profile.first_name} ${profile.profile.last_name}`
                    : "Пользователь"}
                </Typography.Title>
                <Typography.Text type="secondary">
                  {profile.profile?.email}
                </Typography.Text>
                {profile.profile?.position && (
                  <Position>
                    {profile.profile.position}
                  </Position>
                )}
              </div>
            </AvatarBlock>
            <Upload {...uploadProps}>
              <AvatarButton loading={profile.uploadAvatarMutation.isPending}>
                Загрузить аватар
              </AvatarButton>
            </Upload>
          </ProfileCard>

          <ProfileCard $area="details" title="Профиль">
            <ProfileForm noValidate onSubmit={handleProfileSubmit}>
              <Form.Item
                label="Имя"
                validateStatus={profileForm.formState.errors.first_name ? "error" : undefined}
                help={profileForm.formState.errors.first_name?.message}
              >
                <Controller
                  control={profileForm.control}
                  name="first_name"
                  render={({ field }) => <Input {...field} />}
                />
              </Form.Item>
              <Form.Item
                label="Фамилия"
                validateStatus={profileForm.formState.errors.last_name ? "error" : undefined}
                help={profileForm.formState.errors.last_name?.message}
              >
                <Controller
                  control={profileForm.control}
                  name="last_name"
                  render={({ field }) => <Input {...field} />}
                />
              </Form.Item>
              <WideField>
                <Form.Item label="Должность в команде">
                  <Controller
                    control={profileForm.control}
                    name="position"
                    render={({ field }) => (
                      <Input {...field} placeholder="Frontend developer" />
                    )}
                  />
                </Form.Item>
              </WideField>
              <FormAction
                type="primary"
                htmlType="submit"
                loading={profile.updateProfileMutation.isPending}
              >
                Сохранить профиль
              </FormAction>
            </ProfileForm>
          </ProfileCard>

          <ProfileCard $area="security" title="Смена пароля">
            <ProfileForm noValidate onSubmit={handlePasswordSubmit}>
              <Form.Item
                label="Текущий пароль"
                validateStatus={passwordForm.formState.errors.current_password ? "error" : undefined}
                help={passwordForm.formState.errors.current_password?.message}
              >
                <Controller
                  control={passwordForm.control}
                  name="current_password"
                  render={({ field }) => <Input.Password {...field} />}
                />
              </Form.Item>
              <Form.Item
                label="Новый пароль"
                validateStatus={passwordForm.formState.errors.new_password ? "error" : undefined}
                help={passwordForm.formState.errors.new_password?.message}
              >
                <Controller
                  control={passwordForm.control}
                  name="new_password"
                  render={({ field }) => <Input.Password {...field} />}
                />
              </Form.Item>
              <Form.Item
                label="Повторите пароль"
                validateStatus={passwordForm.formState.errors.confirm_password ? "error" : undefined}
                help={passwordForm.formState.errors.confirm_password?.message}
              >
                <Controller
                  control={passwordForm.control}
                  name="confirm_password"
                  render={({ field }) => <Input.Password {...field} />}
                />
              </Form.Item>
              <FormAction
                type="primary"
                htmlType="submit"
                loading={profile.updatePasswordMutation.isPending}
              >
                Обновить пароль
              </FormAction>
            </ProfileForm>
          </ProfileCard>
        </ProfileGrid>
      </ProfileSection>
    </ProfileContent>
  );
}
