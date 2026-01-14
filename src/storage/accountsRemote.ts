import { apiFetch, setToken, getToken } from '../api/client';

export type RemoteUser = {
  id: string;
  userName: string;
  createdAt: string;
  updatedAt?: string;
};

export async function registerRemote(userName: string, password: string): Promise<{ user: RemoteUser; token: string }> {
  const body = await apiFetch('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ userName, password }),
  });

  // backend returns { user, token } wrapped in data or root
  const user = body?.user ?? body?.data?.user;
  const token = body?.token ?? body?.data?.token;

  if (token) await setToken(token);

  return { user, token };
}

export async function loginRemote(userName: string, password: string): Promise<{ user: RemoteUser; token: string }> {
  const body = await apiFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ userName, password }),
  });

  const user = body?.user ?? body?.data?.user;
  const token = body?.token ?? body?.data?.token;

  if (token) await setToken(token);

  return { user, token };
}

export async function getMeRemote(): Promise<{ user: RemoteUser } | null> {
  try {
    const body = await apiFetch('/auth/me', { method: 'GET' });
    const user = body?.user ?? body?.data?.user;
    return user ? { user } : null;
  } catch (err) {
    return null;
  }
}

export async function logoutRemote(): Promise<void> {
  try {
    await apiFetch('/auth/logout', { 
      method: 'POST',
      body: JSON.stringify({})
    });
  } catch (err) {
    // ignore
  }
  await setToken(null);
}

export async function hasTokenRemote(): Promise<boolean> {
  const t = await getToken();
  return !!t;
}
