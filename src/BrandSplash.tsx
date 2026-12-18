// Launch screen: a short gold logo film (crown and gear lock together, "CROWN" appears,
// a loading bar fills) plays on every launch. Tapping skips it; a timer opens the app
// even if the video cannot play.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions } from 'react-native';
import { useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';

const FILM = require('../assets/video/intro.mp4');
const LONGEST = 6000; // fallback if the film never reports its end

export function BrandSplash({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [ended, setEnded] = useState(false);
  const out = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const t = setTimeout(() => setEnded(true), LONGEST);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ended || !ready) return;
    Animated.timing(out, { toValue: 0, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => onDone());
  }, [ended, ready]);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: out, zIndex: 100, backgroundColor: '#000000' }]} accessibilityLabel="Crown is loading">
      <Pressable style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }} onPress={() => setEnded(true)} accessibilityLabel="Skip intro">
        <Film onEnd={() => setEnded(true)} />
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
