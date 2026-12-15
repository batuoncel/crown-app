import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, InstrumentSerif_400Regular } from '@expo-google-fonts/instrument-serif';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { C, F } from './src/theme';
import { MODELS } from './src/data';
import { WatchArt } from './src/ui';
import { BrandSplash } from './src/BrandSplash';
import { Route, StoreProvider, useStore } from './src/store';
import { About, Goal, Plan, PlanLoading, Promise_ } from './src/screens/Onboarding';
import { Analysing, Camera, Partial, Priming, Result, Search } from './src/screens/Scan';
import { Alerts, Home, Paywall, ProWelcome } from './src/screens/Home';
import { Settings, Share_, WatchDetail } from './src/screens/Watch';
import { GuideScreen } from './src/screens/Guide';
import { Wishlist } from './src/screens/Wishlist';
import { Report } from './src/screens/Report';

const SCREENS: Record<Route, React.ComponentType> = {
  promise: Promise_, goal: Goal, about: About, planLoading: PlanLoading, plan: Plan,
  priming: Priming, camera: Camera, analysing: Analysing, result: Result, partial: Partial, search: Search,
  paywall: Paywall, proWelcome: ProWelcome, home: Home, alerts: Alerts,
  watch: WatchDetail, share: Share_, settings: Settings, guide: GuideScreen, wishlist: Wishlist, report: Report,
};
const DARK: Route[] = ['camera', 'analysing', 'proWelcome'];

function Router() {
  const { route, ready, theme, currency, lang } = useStore();
  const insets = useSafeAreaInsets();
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    a.setValue(0);
    Animated.timing(a, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, [route, theme]);
  if (!ready) return <Splash />;
  const Screen = SCREENS[route];
  const dark = DARK.includes(route);
  const bg = route === 'proWelcome' && theme !== 'navy' ? C.green : dark ? C.night : C.paper;
  return (
    <View style={{ flex: 1, backgroundColor: bg, paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <StatusBar style={dark || theme === 'navy' ? 'light' : 'dark'} />
      <Animated.View style={{ flex: 1, opacity: a, transform: [{ translateX: a.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }] }}>
        <Screen key={route + theme + currency + lang} />
      </Animated.View>
    </View>
  );
}

function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={C.green} />
    </View>
  );
}

// Web-only design sheet: /crown-app/?gallery shows every watch drawing.
function Gallery() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ padding: 24, flexDirection: 'row', flexWrap: 'wrap', gap: 24 }}>
      <View style={{ alignItems: 'center', width: 150 }}><WatchArt size={110} /><Text style={{ fontFamily: F.bold, fontSize: 12, color: C.ink, marginTop: 8 }}>Default (hero)</Text></View>
      {MODELS.map(m => (
        <View key={m.id} style={{ alignItems: 'center', width: 150 }}>
          <WatchArt size={120} strap={false} look={m} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}><WatchArt size={46} strap={false} look={m} /><WatchArt size={28} strap={false} look={m} /></View>
          <Text style={{ fontFamily: F.bold, fontSize: 12, color: C.ink, marginTop: 6, textAlign: 'center' }}>{m.brand} {m.name}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
const GALLERY = Platform.OS === 'web' && typeof window !== 'undefined' && window.location.search.includes('gallery');

// Web: a home-screen web app on iOS can keep showing an old build (cached page, app resumed
// from the background). On launch and whenever it comes back to the foreground, fetch the page
// fresh and reload if the published bundle changed.
function useWebUpdateCheck() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const BUNDLE = /_expo\/static\/js\/web\/[^"']+\.js/;
    const current = Array.from(document.scripts).map(s => s.src).find(src => BUNDLE.test(src));
    if (!current) return; // dev server: no hashed bundle
    let busy = false;
    const check = async () => {
      if (busy) return;
      busy = true;
      try {
        const base = window.location.pathname.replace(/[^/]*$/, '');
        const html = await (await fetch(`${base}?v=${Date.now()}`, { cache: 'no-store' })).text();
        const latest = html.match(BUNDLE)?.[0];
        if (latest && !current.includes(latest)) {
          // at most one reload per published build, so a briefly stale CDN copy can't cause a loop
          const key = 'crown:reloadedFor';
          let seen: string | null = null;
          try { seen = sessionStorage.getItem(key); } catch {}
          if (seen !== latest) {
            try { sessionStorage.setItem(key, latest); } catch {}
            window.location.reload();
          }
        }
      } catch {
        // offline: keep the current build
      } finally {
        busy = false;
      }
    };
    check();
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);
}

export default function App() {
  useWebUpdateCheck();
  const [loaded, fontError] = useFonts({ InstrumentSerif_400Regular, Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold });
  // Don't block on fonts: in-app browsers can stall or fail the first font load. Fall back after a short wait.
  const [timedOut, setTimedOut] = useState(false);
  const [splashDone, setSplashDone] = useState(GALLERY);
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 2500);
    return () => clearTimeout(t);
  }, []);
  const fontsReady = loaded || !!fontError || timedOut;
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: '#000000' }}>
        {GALLERY && fontsReady ? <Gallery /> : fontsReady ? (
          <StoreProvider>
            <Router />
          </StoreProvider>
        ) : (
          <Splash />
        )}
        {splashDone ? null : <BrandSplash ready={fontsReady} onDone={() => setSplashDone(true)} />}
      </View>
    </SafeAreaProvider>
  );
}
