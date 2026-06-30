export function getUserIdFromCookie(cookieHeader: string | null | undefined) {
  if (!cookieHeader) return null;

  const match = cookieHeader.match(/(?:^|; )illust-user=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function setCookieHeader(userId: string) {
  return `illust-user=${encodeURIComponent(userId)}; Path=/; HttpOnly; SameSite=Lax`;
}

export function clearCookieHeader() {
  return 'illust-user=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
}
