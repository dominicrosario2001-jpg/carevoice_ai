'use client';

import { useCallback, useEffect, useRef } from 'react';
import { callStore, type AgentCallResponse, type QueuedCall } from '@/lib/callStore';

/**
 * Manages the full call lifecycle:
 *   ringing → speaking (TTS) → listening (response buttons) → done
 *
 * Safe to mount once in AgentOrchestrator; all state lives in callStore.
 */
export function useCallSimulator() {
  const noResponseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cancel any pending no-response timer
  const clearNoResponseTimer = useCallback(() => {
    if (noResponseTimerRef.current) {
      clearTimeout(noResponseTimerRef.current);
      noResponseTimerRef.current = null;
    }
  }, []);

  // Cancel TTS if browser supports it
  const cancelTTS = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Speak text using Web Speech API
  const speak = useCallback(
    (text: string, onEnd: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        // Fallback: simulate speech duration
        const ms = Math.max(3000, text.split(' ').length * 420);
        setTimeout(onEnd, ms);
        return;
      }

      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.82;   // Slow and clear — elder-friendly
      utter.pitch = 1.05;
      utter.volume = 1.0;

      // Prefer a clear, natural voice
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Samantha') ||
            v.name.includes('Karen') ||
            v.name.includes('Female') ||
            v.name.includes('Google'))
      );
      if (preferred) utter.voice = preferred;

      utter.onstart = () => callStore.setLiveCallPhase('speaking');
      utter.onend = () => {
        callStore.setLiveCallPhase('listening');
        onEnd();
      };
      utter.onerror = () => {
        callStore.setLiveCallPhase('listening');
        onEnd();
      };

      window.speechSynthesis.speak(utter);
    },
    []
  );

  // Start a complete call flow for the given queued call
  const startCall = useCallback(
    (call: QueuedCall) => {
      clearNoResponseTimer();
      callStore.startLiveCall(call.id);

      // Short ring before speaking
      setTimeout(() => {
        speak(call.aiScript, () => {
          // After TTS ends, start a 25-second no-response countdown
          noResponseTimerRef.current = setTimeout(() => {
            if (callStore.liveCall?.call.id === call.id) {
              callStore.resolveCall(call.id, 'no_response');
            }
          }, 25_000);
        });
      }, 1800);
    },
    [speak, clearNoResponseTimer]
  );

  // Handle elder's response
  const handleResponse = useCallback(
    (callId: string, response: AgentCallResponse) => {
      clearNoResponseTimer();
      cancelTTS();
      callStore.resolveCall(callId, response);
    },
    [clearNoResponseTimer, cancelTTS]
  );

  // End call without a response (hang up)
  const hangUp = useCallback(
    (callId: string) => {
      clearNoResponseTimer();
      cancelTTS();
      callStore.resolveCall(callId, 'no_response');
    },
    [clearNoResponseTimer, cancelTTS]
  );

  // Clean up on unmount
  useEffect(() => {
    return () => {
      clearNoResponseTimer();
      cancelTTS();
    };
  }, [clearNoResponseTimer, cancelTTS]);

  return { startCall, handleResponse, hangUp };
}
