// TTS provider abstraction
// Set TTS_PROVIDER env var to switch: elevenlabs | fish-speech | mock
// Default: mock (works with no API keys, generates silence placeholder)

import { generateAudio as elGenerateAudio, listVoices as elListVoices, estimateDuration } from './elevenlabs'
import { fishGenerateAudio, fishListVoices } from './fish-speech'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

export type TTSProvider = 'elevenlabs' | 'fish-speech' | 'mock'

export interface TTSParams {
  text: string
  voice_id: string
  stability?: number
  similarity_boost?: number
}

export interface TTSVoice {
  voice_id: string
  name: string
  provider: TTSProvider
}

function getProvider(): TTSProvider {
  const p = process.env.TTS_PROVIDER as TTSProvider | undefined
  if (p === 'elevenlabs' || p === 'fish-speech' || p === 'mock') return p
  // Auto-detect: use whichever key is set
  if (process.env.ELEVENLABS_API_KEY) return 'elevenlabs'
  if (process.env.FISH_SPEECH_URL) return 'fish-speech'
  return 'mock'
}

// Generates a valid silent MP3 (44 bytes) as a placeholder
function silentMp3(): ArrayBuffer {
  // Minimal valid ID3v2 + single silent MPEG frame
  const bytes = new Uint8Array([
    0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, // ID3v2 header
    0xff, 0xfb, 0x90, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, // MPEG frame header
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x00, 0x00,
  ])
  return bytes.buffer
}

export async function ttsGenerate(params: TTSParams): Promise<ArrayBuffer> {
  const provider = getProvider()

  if (provider === 'elevenlabs') {
    return elGenerateAudio({
      text: params.text,
      voice_id: params.voice_id,
      stability: params.stability,
      similarity_boost: params.similarity_boost,
    })
  }

  if (provider === 'fish-speech') {
    return fishGenerateAudio({
      text: params.text,
      reference_id: params.voice_id,
    })
  }

  // mock: write a placeholder and return silence
  console.warn(`[TTS mock] No provider configured. Text: "${params.text.slice(0, 60)}..."`)
  return silentMp3()
}

export async function ttsListVoices(): Promise<TTSVoice[]> {
  const provider = getProvider()

  if (provider === 'elevenlabs') {
    const voices = await elListVoices()
    return voices.map(v => ({ ...v, provider: 'elevenlabs' }))
  }

  if (provider === 'fish-speech') {
    const voices = await fishListVoices()
    return voices.map(v => ({ ...v, provider: 'fish-speech' }))
  }

  return [{ voice_id: 'mock-voice', name: 'Mock Voice (no provider)', provider: 'mock' }]
}

export { estimateDuration, getProvider }
