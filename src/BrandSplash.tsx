// Launch animation: a short gold logo film (crown and gear lock together, "CROWN" appears,
// a loading bar fills). The app opens once the film has ended and the app has loaded.
// Tapping skips it; a timer opens the app even if the video cannot play.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';

const FILM = require('../assets/video/intro.mp4');
const LONGEST = 6000; // fallback if the film never reports its end

export function BrandSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 560);
  const out = useRef(new Animated.Value(1)).current;
  const [ended, setEnded] = useState(false);
  const player = useVideoPlayer(FILM, p => {
    p.muted = true;
    p.loop = false;
    p.play();
  });
  useEventListener(player, 'playToEnd', () => setEnded(true));
  // on web the element mounts after the player is set up, so start again once it can play
  useEventListener(player, 'statusChange', ({ status }) => { if (status === 'readyToPlay' && !player.playing) player.play(); });
  useEffect(() => { player.play(); }, [player]);

  useEffect(() => {
    const t = setTimeout(() => setEnded(true), LONGEST);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ended || !ready) return;
    Animated.timing(out, { toValue: 0, duration: 380, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onDone());
  }, [ended, ready]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: out, zIndex: 100, backgroundColor: '#000000' }]} accessibilityLabel="Crown is loading">
      <Pressable style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onPress={() => setEnded(true)} accessibilityLabel="Skip intro">
        <VideoView player={player} style={{ width: w, height: w * 0.75 }} contentFit="contain" nativeControls={false} playsInline pointerEvents="none" />
      </Pressable>
    </Animated.View>
  );
}
