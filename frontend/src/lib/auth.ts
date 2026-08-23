/**
 * Auth utilities: token management, auth API calls, OAuth helpers.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL
    : "";
const TOKEN_KEY = "copilot_token";
const USER_KEY = "copilot_user";

// ── Custom Auth Error ───────────────────────────────────────

export class AuthError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "AuthError";
        this.status = status;
    }
}

// ── Helper to parse API errors ──────────────────────────────

async function parseResponseError(res: Response, fallbackMessage: string): Promise<string> {
    try {
        const text = await res.text();
        if (!text) return res.statusText || fallbackMessage;
        try {
            const json = JSON.parse(text);
            if (json.detail) {
                if (typeof json.detail === "string") return json.detail;
                if (Array.isArray(json.detail)) {
                    return json.detail.map((d: any) => d.msg || d.detail || JSON.stringify(d)).join(", ");
                }
                if (typeof json.detail === "object") return json.detail.message || JSON.stringify(json.detail);
            }
            if (json.message && typeof json.message === "string") return json.message;
            if (json.error && typeof json.error === "string") return json.error;
            return text;
        } catch {
            return text;
        }
    } catch {
        return res.statusText || fallbackMessage;
    }
}

// ── Types ──────────────────────────────────────────────────

export interface AuthUser {
    id: string;
    email: string;
    name: string;
    avatar_url: string | null;
    oauth_provider: string | null;
    created_at: string;
}

export interface TokenResponse {
    access_token: string;
    token_type: string;
    user: AuthUser;
}

// ── Token Management ───────────────────────────────────────

export function getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
    return !!getToken();
}

export function getCachedUser(): AuthUser | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function setCachedUser(user: AuthUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// ── Auth API Calls ─────────────────────────────────────────

export async function loginApi(email: string, password: string): Promise<TokenResponse> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
        const errorMsg = await parseResponseError(res, "Login failed");
        throw new AuthError(errorMsg, res.status);
    }
    return res.json();
}

export async function registerApi(
    email: string,
    password: string,
    name: string
): Promise<TokenResponse> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, password }),
    });
    if (!res.ok) {
        const errorMsg = await parseResponseError(res, "Registration failed");
        throw new AuthError(errorMsg, res.status);
    }
    return res.json();
}

export async function fetchCurrentUser(token: string): Promise<AuthUser> {
    const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
        const errorMsg = await parseResponseError(res, "Not authenticated");
        throw new AuthError(errorMsg, res.status);
    }
    return res.json();
}

// ── OAuth Helpers ──────────────────────────────────────────

export function getGithubOAuthUrl(): string {
    return `${API_BASE}/api/auth/github`;
}

export function getGoogleOAuthUrl(): string {
    return `${API_BASE}/api/auth/google`;
}
