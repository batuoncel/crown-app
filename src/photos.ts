// Studio photos (generated) used by the navy theme.
// Each catalogue watch has its own photo; one per case type stands in for anything else.
import type { WatchKind } from './data';

export const PHOTO = {
  hero: require('../assets/photos/hero.jpg'),
  camera: require('../assets/photos/camera.jpg'),
  collection: require('../assets/photos/collection.jpg'),
  value: require('../assets/photos/value.jpg'),
  paywall: require('../assets/photos/paywall.jpg'),
  proWelcome: require('../assets/photos/pro_welcome.jpg'),
  emptyCollection: require('../assets/photos/empty_collection.jpg'),
  emptyWishlist: require('../assets/photos/empty_wishlist.jpg'),
  noMatch: require('../assets/photos/no_match.jpg'),
};

// cover photos for the guides that have one
export const GUIDE_PHOTO: Record<string, number> = {
  fake: require('../assets/photos/guide_fakes.jpg'),
  papers: require('../assets/photos/guide_papers.jpg'),
  service: require('../assets/photos/guide_service.jpg'),
  photo: require('../assets/photos/guide_photo.jpg'),
  water: require('../assets/photos/guide_water.jpg'),
  store: require('../assets/photos/guide_store.jpg'),
  clean: require('../assets/photos/guide_clean.jpg'),
};

const KIND = {
  diver: require('../assets/photos/diver.jpg'),
  dress: require('../assets/photos/dress.jpg'),
  chrono: require('../assets/photos/chrono.jpg'),
  square: require('../assets/photos/square.jpg'),
};

export const kindPhoto = (kind?: WatchKind) => KIND[kind ?? 'diver'];

// one studio photo per catalogue watch, keyed by model id
const MODEL: Record<string, number> = {
  'aqua-ww': require('../assets/watches/aqua-ww.jpg'),
  'bb-79230g': require('../assets/watches/bb-79230g.jpg'),
  'bb58-79030n': require('../assets/watches/bb58-79030n.jpg'),
  'carrera-cbn2a1b': require('../assets/watches/carrera-cbn2a1b.jpg'),
  'dj-126300': require('../assets/watches/dj-126300.jpg'),
  'gmt-126710blro': require('../assets/watches/gmt-126710blro.jpg'),
  'op-124300': require('../assets/watches/op-124300.jpg'),
  'po-215': require('../assets/watches/po-215.jpg'),
  'santos-wssa0018': require('../assets/watches/santos-wssa0018.jpg'),
  'smp-21001': require('../assets/watches/smp-21001.jpg'),
  'smp-21030': require('../assets/watches/smp-21030.jpg'),
  'spb143': require('../assets/watches/spb143.jpg'),
  'speedy-310': require('../assets/watches/speedy-310.jpg'),
  'srpd': require('../assets/watches/srpd.jpg'),
  'sub-126610ln': require('../assets/watches/sub-126610ln.jpg'),
  'sub-126610lv': require('../assets/watches/sub-126610lv.jpg'),
};

export const modelPhoto = (id?: string) => (id ? MODEL[id] : undefined);
