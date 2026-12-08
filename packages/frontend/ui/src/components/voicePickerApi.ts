/** VoicePicker 会话与专属音色 API（从主组件剥离以满足单文件 300 行） */

export function getUserAvatarUrl(): string | null {
  try {
    const token = localStorage.getItem('xm_access_token');
    if (!token) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(
      decodeURIComponent(
        atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
    );
    const uid = payload.sub || null;
    if (!uid) return null;
    const accounts = JSON.parse(localStorage.getItem('xm_sso_accounts') || '[]');
    return accounts.find((a: any) => a.userId === uid || a.id === uid)?.avatarUrl || null;
  } catch {
    return null;
  }
}

export async function fetchCustomVoices(apiGetVoicesUrl?: string): Promise<any[]> {
  let token: string | null = null;
  try {
    token = localStorage.getItem('xm_access_token');
  } catch {
    return [];
  }
  if (!token) return [];
  try {
    const response = await fetch(apiGetVoicesUrl || '/api/agent/voice/voices', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(String(response.status));
    const res = await response.json();
    return Array.isArray(res) ? res : res?.data || [];
  } catch {
    return [];
  }
}