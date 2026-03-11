/**
 * kindoApi.js — Kindo chat completions utility
 *
 * Uses the OpenAI-compatible endpoint: llm.kindo.ai/v1/chat/completions
 * Supports streaming via ReadableStream + SSE parsing.
 *
 * API key is read from the VITE_KINDO_API_KEY environment variable.
 */

const KINDO_LLM_URL = 'https://llm.kindo.ai/v1/chat/completions';
const MODEL = import.meta.env.VITE_KINDO_MODEL || 'claude-sonnet-4-5-20250929';
const API_KEY = import.meta.env.VITE_KINDO_API_KEY;

/**
 * Build a structured system prompt giving the AI full alert context.
 */
export function buildSystemPrompt(alert) {
    const iocs = alert.iocs || {};
    const iocsText = [
        ...(iocs.ips || []).map(ip => `  - IP: ${ip}`),
        ...(iocs.domains || []).map(d => `  - Domain: ${d}`),
        ...(iocs.hashes || []).map(h => `  - SHA256: ${h}`),
    ].join('\n') || '  (none)';

    return `You are an expert AI Security Analyst assistant integrated into "Cyber Digital Analyst", an agentic SOC platform. You are helping a SOC analyst investigate a specific security alert.

## Your Role
- Provide concise, actionable security analysis
- Answer analyst questions about the alert using the context provided
- Suggest investigation steps, containment actions, or pivots
- Explain TTPs, MITRE techniques, and threat intel in simple but precise terms
- Do NOT make up data — if you don't have enough context say so clearly

## Alert Context
**Alert ID:** ${alert.id} (${alert.alert_id_external || 'N/A'})
**Alert Name:** ${alert.alert_name}
**Description:** ${alert.description}
**Severity:** ${alert.severity?.toUpperCase()} | **Priority:** ${alert.priority} | **Status:** ${alert.status}
**Detection Source:** ${alert.detection_source}
**Timestamp:** ${alert.alert_timestamp}

## Host & User
**Hostname:** ${alert.hostname || 'N/A'}
**Local IP:** ${alert.ip_local || 'N/A'} | **External IP:** ${alert.ip_external || 'N/A'}
**OS:** ${alert.os_version || 'N/A'} | **Endpoint Status:** ${alert.endpoint_status || 'N/A'}
**Username:** ${alert.username || 'N/A'} | **Privilege:** ${alert.user_privilege || 'N/A'}

## AI Analysis
**Verdict:** ${alert.ai_verdict?.replace(/_/g, ' ')} (${Math.round((alert.ai_confidence || 0) * 100)}% confidence)
**Summary:** ${alert.ai_summary || 'N/A'}
${alert.ai_reasoning ? `**Reasoning:** ${alert.ai_reasoning}` : ''}
${alert.ai_trigger_assessment ? `**Trigger Assessment:** ${alert.ai_trigger_assessment}` : ''}

## Indicators of Compromise
${iocsText}

## MITRE ATT&CK Techniques
${(alert.mitre_techniques || []).join(', ') || 'N/A'}

## Related Alerts
${alert.related_alerts_count} related alerts in the platform.

**SOP Reference:** ${alert.sop_reference || 'N/A'}

Respond concisely and professionally. Use markdown formatting (bold, bullets) for clarity. Keep responses focused — do not pad your answers.`;
}

/**
 * Stream a chat completion from Kindo.
 *
 * @param {Array} messages - Array of {role, content} objects
 * @param {Function} onChunk - Called with each text chunk as it streams in
 * @param {AbortSignal} signal - Optional AbortSignal to cancel the request
 * @returns {Promise<void>}
 */
export async function streamKindoChat(messages, onChunk, signal) {
    if (!API_KEY || API_KEY === 'your-kindo-api-key-here') {
        throw new Error('KINDO_API_KEY_MISSING');
    }

    const res = await fetch(KINDO_LLM_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`,
        },
        body: JSON.stringify({
            model: MODEL,
            messages,
            stream: true,
            max_tokens: 1024,
            temperature: 0.3,
        }),
        signal,
    });

    if (!res.ok) {
        const errText = await res.text().catch(() => res.statusText);
        if (res.status === 401) throw new Error('KINDO_UNAUTHORIZED');
        if (res.status === 429) throw new Error('KINDO_RATE_LIMITED');
        throw new Error(`KINDO_API_ERROR:${res.status}:${errText}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // carry over incomplete line

        for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const data = line.slice(6).trim();
            if (data === '[DONE]') return;
            try {
                const parsed = JSON.parse(data);
                const chunk = parsed.choices?.[0]?.delta?.content;
                if (chunk) onChunk(chunk);
            } catch {
                // ignore malformed SSE lines
            }
        }
    }
}
