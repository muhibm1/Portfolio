// Starts a live voice call with the phone support agent. Kept in its own module and loaded only
// when a visitor presses Call, so the voice client and its audio worklets never load with the
// page. The worklets are served from this site as files, never data: URLs (see
// scripts/never-inline-fonts.mjs), because the site's Content-Security-Policy only runs scripts
// from 'self'.
import rawAudioProcessor from '@elevenlabs/client/worklets/rawAudioProcessor.js?url';
import audioConcatProcessor from '@elevenlabs/client/worklets/audioConcatProcessor.js?url';
import libsamplerate from '@alexanderolsen/libsamplerate-js/dist/libsamplerate.worklet.js?url';

/**
 * Opens a call to `agentId` and wires the client's events to `handlers`. Resolves to an object
 * with `end()`, `inputLevel()` and `outputLevel()`; rejects when the microphone is refused or the
 * line cannot be reached.
 */
export async function startLiveCall(agentId, handlers) {
  const { Conversation } = await import('@elevenlabs/client');
  const conversation = await Conversation.startSession({
    agentId,
    connectionType: 'websocket',
    workletPaths: { rawAudioProcessor, audioConcatProcessor },
    libsampleratePath: libsamplerate,
    onConnect: () => handlers.onConnect?.(),
    onDisconnect: (details) => handlers.onDisconnect?.(details),
    onError: (message) => handlers.onError?.(message),
    onModeChange: ({ mode }) => handlers.onModeChange?.(mode),
    onMessage: ({ role, message }) => handlers.onMessage?.(role, message),
    onAgentToolRequest: (event) => handlers.onToolRequest?.(event?.tool_name),
    onAgentToolResponse: (event) => handlers.onToolResponse?.(event?.tool_name, Boolean(event?.is_error)),
  });
  return {
    end: () => conversation.endSession(),
    inputLevel: () => conversation.getInputVolume(),
    outputLevel: () => conversation.getOutputVolume(),
  };
}
