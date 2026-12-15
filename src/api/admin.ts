import { ApiError } from './auth';
import { SPOT_TYPES, type SpotType } from '@/data/spots';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const ADMIN_USERS_QUERY_KEY = ['admin', 'users'] as const;
export const ADMIN_SPOTS_QUERY_KEY = ['admin', 'spots'] as const;

export const ADMIN_EMAILS = [
  'michael@tonstarter.com',
  'maxi@probablynothing.xyz',
  'chakzefir@hotmail.com',
] as const;

export function isAdministratorEmail(email: string | null | undefined): boolean {
  return (
    typeof email === 'string' &&
    ADMIN_EMAILS.includes(
      email.trim().toLowerCase() as (typeof ADMIN_EMAILS)[number],
    )
  );
}

interface AddUserResponse {
  email: string;
}

export interface AdminUser {
  email: string;
  isAdministrator: boolean;
}

export interface AdminSpotSuggestion {
  id: string;
  link: string;
  words: string;
  type: SpotType;
  city: string;
  country: string;
  author: string;
  submittedBy: string;
  createdAt: string;
}

export interface PublishSpotInput {
  name: string;
  type: SpotType;
  city: string;
  country: string;
  author: string;
  area?: string;
  lat?: number | null;
  lng?: number | null;
  url?: string;
  quote?: string;
}

interface AdminUserListResponse {
  users?: unknown;
}

interface AdminSpotSuggestionListResponse {
  spots?: unknown;
}

interface ErrorResponse {
  message?: string | string[];
}

export async function addUser(email: string): Promise<AddUserResponse> {
  const response = await fetch(`${API_URL}/add-user`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as ErrorResponse | null;
    const message = Array.isArray(errorBody?.message)
      ? errorBody.message.join(', ')
      : errorBody?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  const body = (await response.json()) as Partial<AddUserResponse>;
  if (typeof body.email !== 'string') {
    throw new ApiError('The server returned an invalid response.', response.status);
  }
  return { email: body.email };
}

export async function listUsers(): Promise<AdminUser[]> {
  const response = await fetch(`${API_URL}/users`, {
    credentials: 'include',
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as ErrorResponse | null;
    const message = Array.isArray(errorBody?.message)
      ? errorBody.message.join(', ')
      : errorBody?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }

  const body = (await response.json()) as AdminUserListResponse;
  if (
    !Array.isArray(body.users) ||
    !body.users.every(
      (user): user is AdminUser =>
        typeof user === 'object' &&
        user !== null &&
        typeof user.email === 'string' &&
        typeof user.isAdministrator === 'boolean',
    )
  ) {
    throw new ApiError('The server returned an invalid response.', response.status);
  }
  return body.users;
}

export async function removeUser(email: string): Promise<void> {
  const response = await fetch(`${API_URL}/users/${encodeURIComponent(email)}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as ErrorResponse | null;
    const message = Array.isArray(errorBody?.message)
      ? errorBody.message.join(', ')
      : errorBody?.message || `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status);
  }
}

export async function listSpotSuggestions(): Promise<AdminSpotSuggestion[]> {
  const response = await fetch(`${API_URL}/admin/spots`, {
    credentials: 'include',
  });

  if (!response.ok) throw await adminError(response);
  const body = (await response.json()) as AdminSpotSuggestionListResponse;
  if (
    !Array.isArray(body.spots) ||
    !body.spots.every(
      (spot): spot is AdminSpotSuggestion =>
        typeof spot === 'object' &&
        spot !== null &&
        typeof spot.id === 'string' &&
        typeof spot.link === 'string' &&
        typeof spot.words === 'string' &&
        typeof spot.type === 'string' &&
        spot.type in SPOT_TYPES &&
        typeof spot.city === 'string' &&
        typeof spot.country === 'string' &&
        typeof spot.author === 'string' &&
        typeof spot.submittedBy === 'string' &&
        typeof spot.createdAt === 'string',
    )
  ) {
    throw new ApiError('The server returned an invalid response.', response.status);
  }
  return body.spots;
}

export async function publishSpotSuggestion(id: string, input: PublishSpotInput): Promise<{ id: string }> {
  const response = await fetch(`${API_URL}/admin/spots/${encodeURIComponent(id)}/publish`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw await adminError(response);
  const body = (await response.json()) as { id?: unknown };
  if (typeof body.id !== 'string') {
    throw new ApiError('The server returned an invalid response.', response.status);
  }
  return { id: body.id };
}

export async function deleteSpotSuggestion(id: string): Promise<void> {
  const response = await fetch(`${API_URL}/admin/spots/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw await adminError(response);
}

async function adminError(response: Response): Promise<ApiError> {
  const errorBody = (await response.json().catch(() => null)) as ErrorResponse | null;
  const message = Array.isArray(errorBody?.message)
    ? errorBody.message.join(', ')
    : errorBody?.message || `Request failed with status ${response.status}`;
  return new ApiError(message, response.status);
}
