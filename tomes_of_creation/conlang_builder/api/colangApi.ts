/**
 * Colang API Client
 * Comunicação com o backend Python (Flask) para IA local
 */
import { ColangApiConfig, GenerateWordRequest, GenerateWordResponse, EvolveWordRequest, EvolveWordResponse } from '@/tomes_of_creation/conlang_builder/types';

const DEFAULT_CONFIG: ColangApiConfig = {
  baseUrl: 'http://127.0.0.1:5000/api/conlang',
  timeout: 10000
};

let config: ColangApiConfig = DEFAULT_CONFIG;

export function setApiConfig(newConfig: Partial<ColangApiConfig>) {
  config = { ...config, ...newConfig };
}

export function getApiConfig(): ColangApiConfig {
  return config;
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${config.baseUrl}/health`);
    return response.ok;
  } catch {
    return false;
  }
}

export async function generateWords(request: GenerateWordRequest): Promise<GenerateWordResponse> {
  const response = await fetch(`${config.baseUrl}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(config.timeout)
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function evolveWords(request: EvolveWordRequest): Promise<EvolveWordResponse> {
  const response = await fetch(`${config.baseUrl}/evolve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(config.timeout)
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}

export async function suggestSoundChange(description: string): Promise<any> {
  const response = await fetch(`${config.baseUrl}/suggest-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description }),
    signal: AbortSignal.timeout(config.timeout)
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  return response.json();
}