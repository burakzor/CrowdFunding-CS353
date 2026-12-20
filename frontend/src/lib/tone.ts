import type { Tone } from '@/lib/sample-data/types';

const TONES: Tone[] = ['sage', 'blue', 'sand', 'rose', 'olive', 'lilac', 'peach', 'sky', 'moss', 'wheat'];

/** A stable placeholder tone for an id, until campaigns have real images. */
export function toneForId(id: number): Tone {
  return TONES[Math.abs(id) % TONES.length];
}
