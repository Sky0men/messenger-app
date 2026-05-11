import { API_URL, apiRequest } from "@/lib/api";

import type { PasswordUpdatePayload, ProfileUpdatePayload, ProfileUser } from "./types";

export function getProfile() {
  return apiRequest<ProfileUser>("/auth/me/");
}

export function updateProfile(payload: ProfileUpdatePayload) {
  return apiRequest<ProfileUser>("/auth/me/profile/", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function updatePassword(payload: PasswordUpdatePayload) {
  return apiRequest<{ message: string }>("/auth/me/password/", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function uploadAvatar(file: File) {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await fetch(`${API_URL}/auth/me/avatar/`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Не удалось загрузить аватар");
  }

  return (await response.json()) as ProfileUser;
}

