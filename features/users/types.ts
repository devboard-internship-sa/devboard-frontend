export interface UserDetail {
  id: string;
  email: string;
  username: string;
  first_name: string;
  last_name: string;
  profile_picture: string | null;
  phone_number: string;
  discord_id: string;
  slack_id: string;
}

export interface UpdateUserPayload {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  discord_id?: string;
  slack_id?: string;
}
