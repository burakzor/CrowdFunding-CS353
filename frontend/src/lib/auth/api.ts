import { AppError } from '@/lib/http/app-error';
import { basicFetch } from '@/lib/http/basic-fetch';

import {
  meSchema,
  type LoginPayload,
  type MeResponse,
  type RegisterPayload,
  type UpdateAddressPayload,
  type UpdateBioPayload,
  type UpdateProfilePayload,
} from './schemas';

/** Returns the current signed-in user, or `null` when unauthenticated (401). */
export async function getMe(): Promise<MeResponse | null> {
  try {
    return await basicFetch<MeResponse>('/api/me', { schema: meSchema });
  } catch (error) {
    if (AppError.is(error) && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export function login(payload: LoginPayload): Promise<MeResponse> {
  return basicFetch<MeResponse>('/api/auth/login', {
    method: 'POST',
    json: payload,
    schema: meSchema,
  });
}

export function register(payload: RegisterPayload): Promise<MeResponse> {
  return basicFetch<MeResponse>('/api/auth/register', {
    method: 'POST',
    json: payload,
    schema: meSchema,
  });
}

export function logout(): Promise<void> {
  return basicFetch<void>('/api/auth/logout', { method: 'POST' });
}

export function updateProfile(payload: UpdateProfilePayload): Promise<MeResponse> {
  return basicFetch<MeResponse>('/api/me/profile', {
    method: 'PUT',
    json: {
      fullName: payload.fullName,
      phoneNumber: payload.phoneNumber || null,
    },
    schema: meSchema,
  });
}

export function updateAddress(payload: UpdateAddressPayload): Promise<MeResponse> {
  const empty = !payload.street && !payload.city && !payload.postalCode && !payload.country;
  return basicFetch<MeResponse>('/api/me/address', {
    method: 'PUT',
    json: empty
      ? { street: null, city: null, postalCode: null, country: null }
      : payload,
    schema: meSchema,
  });
}

export function updateBio(payload: UpdateBioPayload): Promise<MeResponse> {
  return basicFetch<MeResponse>('/api/me/bio', {
    method: 'PUT',
    json: { bio: payload.bio || null },
    schema: meSchema,
  });
}
