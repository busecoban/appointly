interface JwtPayload {
  sub: string;
  email: string;
  jti: string;
  role: string;
  tenant_id: string;
  tenant_name: string;
  exp: number;
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payload] = token.split('.');
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

export function getTenantNameFromJwt(): string {
  const token = localStorage.getItem('token');
  if (!token) return 'Your Clinic';
  return decodeJwt(token)?.tenant_name ?? 'Your Clinic';
}
