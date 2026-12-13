import type { LeadPayload, LeadResponse } from '../types/site';

const RAW_BASE = import.meta.env.VITE_API_URL ?? '';
export const API_BASE = `${RAW_BASE.replace(/\/+$/, '')}/api/v1`;

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function extractDetail(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === 'string') return detail;
  }
  return null;
}

async function requestJson(
  path: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...init.headers },
    });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    if (!response.ok) {
      throw new ApiError(
        response.status,
        extractDetail(body) ?? `Ошибка сервера (${response.status})`,
      );
    }
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(0, 'Сервер недоступен');
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchSiteConfig(): Promise<unknown> {
  return requestJson('/site-config', { method: 'GET' }, 6000);
}

function isLeadResponse(value: unknown): value is LeadResponse {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as { ok?: unknown; id?: unknown; message?: unknown };
  return (
    candidate.ok === true &&
    typeof candidate.id === 'number' &&
    typeof candidate.message === 'string'
  );
}

export async function submitLead(payload: LeadPayload): Promise<LeadResponse> {
  const body = await requestJson(
    '/leads',
    { method: 'POST', body: JSON.stringify(payload) },
    12000,
  );
  if (!isLeadResponse(body)) {
    throw new ApiError(0, 'Некорректный ответ сервера');
  }
  return body;
}