import { useCallback, useEffect, useRef, useState } from 'react';
import { readMuted, writeMuted } from './api';

type SoundName = 'click' | 'error' | 'success' | 'switch' | 'tick';

const SOURCES: Record<SoundName, string> = {
  click: '/assets/kenney/sounds/click.ogg',
  error: '/assets/kenney/sounds/error.ogg',
  success: '/assets/kenney/sounds/success.ogg',
  switch: '/assets/kenney/sounds/switch.ogg',
  tick: '/assets/kenney/sounds/tick.ogg',
};

export const useSound = () => {
  const [muted, setMuted] = useState(readMuted);
  const mutedRef = useRef(muted);
  const cache = useRef<Partial<Record<SoundName, HTMLAudioElement>>>({});

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const play = useCallback((name: SoundName) => {
    if (mutedRef.current) {
      return;
    }

    let audio = cache.current[name];
    if (!audio) {
      audio = new Audio(SOURCES[name]);
      cache.current[name] = audio;
    }

    audio.currentTime = 0;
    void audio.play().catch(() => {
      // Browsers can reject playback before the first interaction.
    });
  }, []);

  const toggleMuted = useCallback(() => {
    setMuted((current) => {
      writeMuted(!current);
      return !current;
    });
  }, []);

  return { muted, toggleMuted, play };
};
