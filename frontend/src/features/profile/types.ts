export type ProfileUser = {
  id: number;
  email: string;
  phone_number: string;
  first_name: string;
  last_name: string;
  position: string | null;
  avatar_url: string | null;
  role_name: string;
  role_id: number;
};

export type ProfileUpdatePayload = {
  first_name?: string;
  last_name?: string;
  position?: string | null;
};

export type PasswordUpdatePayload = {
  current_password: string;
  new_password: string;
};

