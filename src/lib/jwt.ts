import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'examforge-super-secret-key-change-in-production';

export interface JWTPayload {
    creatorId: string;
    email: string;
    name: string;
}

export function signToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch {
        return null;
    }
}

export function getTokenFromCookieHeader(cookieHeader: string | null): string | null {
    if (!cookieHeader) return null;
    const match = cookieHeader.match(/(?:^|;\s*)auth_token=([^;]+)/);
    return match ? match[1] : null;
}
