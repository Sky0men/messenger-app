"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notification } from "antd";

import { getProfile, updatePassword, updateProfile, uploadAvatar } from "./api";
import type { PasswordUpdatePayload, ProfileUpdatePayload } from "./types";

export function useProfile() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ["current-user"],
    queryFn: getProfile,
  });

  const updateProfileMutation = useMutation({
    mutationFn: (payload: ProfileUpdatePayload) => updateProfile(payload),
    onSuccess: (profile) => {
      queryClient.setQueryData(["current-user"], profile);
      notification.success({ message: "Профиль обновлен" });
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: (file: File) => uploadAvatar(file),
    onSuccess: (profile) => {
      queryClient.setQueryData(["current-user"], profile);
      notification.success({ message: "Аватар обновлен" });
    },
  });

  const updatePasswordMutation = useMutation({
    mutationFn: (payload: PasswordUpdatePayload) => updatePassword(payload),
    onSuccess: () => {
      notification.success({ message: "Пароль обновлен" });
    },
  });

  return {
    profile: profileQuery.data ?? null,
    profileQuery,
    updatePasswordMutation,
    updateProfileMutation,
    uploadAvatarMutation,
  };
}

