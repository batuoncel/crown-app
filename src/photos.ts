// Studio photos (generated, no brand marks) used by the navy theme.
// One per case type stands in for a watch the user has not photographed yet.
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
};

const KIND = {
  diver: require('../assets/photos/diver.jpg'),
  dress: require('../assets/photos/dress.jpg'),
  chrono: require('../assets/photos/chrono.jpg'),
  square: require('../assets/photos/square.jpg'),
};

export const kindPhoto = (kind?: WatchKind) => KIND[kind ?? 'diver'];
