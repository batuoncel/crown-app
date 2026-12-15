// Launch screen. The first time the app opens it plays a short gold logo film (crown and gear
// lock together, "CROWN" appears, a loading bar fills). After that it only shows the film's
// last frame briefly, so people are not kept waiting on every launch.
// Tapping skips the film; a timer opens the app even if the video cannot play.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';

const FILM = require('../assets/video/intro.mp4');
const STILL = require('../assets/video/intro_end.jpg');
const SEEN_KEY = 'crown:intro-seen';
const LONGEST = 6000; // fallback if the film never reports its end
const STILL_MS = 450; // how long the logo shows on later launches

export function BrandSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [mode, setMode] = useState<'checking' | 'film' | 'still'>('checking');
  const [ended, setEnded] = useState(false);
  const out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    AsyncStorage.getItem(SEEN_KEY)
      .then(v => setMode(v ? 'still' : 'film'))
      .catch(() => setMode('still'));
  }, []);

  useEffect(() => {
    if (mode === 'film') AsyncStorage.setItem(SEEN_KEY, '1').catch(() => {});
    if (mode === 'checking') return;
    const t = setTimeout(() => setEnded(true), mode === 'film' ? LONGEST : STILL_MS);
    return () => clearTimeout(t);
  }, [mode]);

  useEffect(() => {
    if (!ended || !ready) return;
    Animated.timing(out, { toValue: 0, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onDone());
  }, [ended, ready]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: out, zIndex: 100, backgroundColor: '#000000' }]} accessibilityLabel="Crown is loading">
      <Pressable style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onPress={() => setEnded(true)} accessibilityLabel="Skip intro">
        {mode === 'film' ? <Film onEnd={() => setEnded(true)} /> : mode === 'still' ? <Still /> : null}
      </Pressable>
    </Animated.View>
  );
}

function useFrameSize() {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  return { width: w, height: w * 0.75 };
}

function Film({ onEnd }: { onEnd: () => void }) {
  const size = useFrameSize();
  const player = useVideoPlayer(FILM, p => {
    p.muted = true;
    p.loop = false;
  });
  useEventListener(player, 'playToEnd', onEnd);
  // on web the element mounts after the player is set up, so start again once it can play
  useEventListener(player, 'statusChange', ({ status }) => { if (status === 'readyToPlay' && !player.playing) player.play(); });
  useEffect(() => { player.play(); }, [player]);
  return <VideoView player={player} style={size} contentFit="contain" nativeControls={false} playsInline pointerEvents="none" />;
}

function Still() {
  const size = useFrameSize();
  return <Image source={STILL} style={size} resizeMode="contain" accessibilityIgnoresInvertColors />;
}
