import {
  olyaPlaces,
  olyaSamtskhe,
  olyaSamtskheQuizCandidate,
} from "./editorial/olya-samtskhe";
import type { GoogleMapsTarget } from "./google-maps-url";

export type Locale = "en" | "ru";
type Localized = Readonly<Record<Locale, string>>;
type Terrain = "rock" | "green" | "water";
export type Place = {
  id: string;
  title: Localized;
  description: Localized;
  minutes: number;
  terrain: Terrain;
  mapsTarget?: GoogleMapsTarget;
  editorial?: boolean;
};

const place = (
  id: string,
  en: string,
  ru: string,
  minutes: number,
  terrain: Terrain,
  descriptionEn: string,
  descriptionRu: string,
): Place => ({
  id,
  title: { en, ru },
  minutes,
  terrain,
  description: { en: descriptionEn, ru: descriptionRu },
});

export const fixturePlaces: readonly Place[] = [
  place(
    "stone-arch",
    "Stone Arch",
    "Каменная арка",
    25,
    "rock",
    "A small viewpoint on a walking trail. The stone arch frames a view of the valley and the mountain slopes beyond",
    "Небольшая смотровая площадка на пешей тропе. Из-под каменной арки видны долина и горные склоны",
  ),
  place(
    "spring",
    "Spring Bend",
    "Изгиб у родника",
    10,
    "water",
    "A narrow stream bends around a bed of smooth stones",
    "Ручей огибает россыпь гладких камней",
  ),
  place(
    "quiet-plateau",
    "Quiet Plateau",
    "Тихое плато",
    30,
    "green",
    "An open grassy plateau overlooking the ridgeline",
    "Открытое травянистое плато с видом на хребет",
  ),
  place(
    "fern-hollow",
    "Fern Hollow",
    "Лощина папоротников",
    15,
    "green",
    "A shaded hollow with ferns beside the path",
    "Тенистая лощина с папоротниками у тропы",
  ),
  place(
    "slate-lookout",
    "Slate Lookout",
    "Сланцевая площадка",
    20,
    "rock",
    "A broad shelf of dark stone above the trees",
    "Широкая полка из тёмного камня над деревьями",
  ),
  place(
    "willow-pool",
    "Willow Pool",
    "Ивовая заводь",
    15,
    "water",
    "Still water reflects willows along the bank",
    "В тихой воде отражаются прибрежные ивы",
  ),
  place(
    "copper-ridge",
    "Copper Ridge",
    "Медный гребень",
    30,
    "rock",
    "A ridge of warm stone opens onto a wide hillside",
    "С гребня рыжеватых скал открывается широкий склон",
  ),
  place(
    "orchard-wall",
    "Orchard Wall",
    "Стена сада",
    10,
    "green",
    "A low stone wall follows the edge of a grassy orchard",
    "Невысокая каменная стена тянется вдоль травянистого сада",
  ),
  place(
    "reed-crossing",
    "Reed Crossing",
    "Камышовый переход",
    15,
    "water",
    "A footbridge crosses a quiet inlet edged with reeds",
    "Пешеходный мост пересекает тихую заводь в камышах",
  ),
  place(
    "evening-meadow",
    "Evening Meadow",
    "Вечерний луг",
    25,
    "green",
    "A low meadow with room to pause at the end of the route",
    "Низкий луг, где можно остановиться в конце маршрута",
  ),
] as const;

export const places: readonly Place[] = [...fixturePlaces, ...olyaPlaces];

export type Route = {
  id: string;
  title: Localized;
  description: Localized;
  tags: readonly Localized[];
  departureLabel: Localized;
  originRegion: string;
  durationMinutes: number;
  stopIds: readonly string[];
  editorial?: typeof olyaSamtskhe;
};

export const fixtureRoutes: readonly Route[] = [
  {
    id: "trail-to-quiet-plateau",
    departureLabel: { en: "From Quiet Plateau", ru: "С Тихого плато" },
    originRegion: "quiet-plateau",
    durationMinutes: 160,
    title: { en: "Trail to Quiet Plateau", ru: "Тропа к Тихому плато" },
    description: {
      en: "From Stone Arch to the open plateau",
      ru: "От Каменной арки к открытому плато",
    },
    tags: [
      { en: "Nature and viewpoints", ru: "Природа и смотровые" },
      { en: "Walking route", ru: "Пеший маршрут" },
    ],
    stopIds: [
      "stone-arch",
      "spring",
      "quiet-plateau",
      "fern-hollow",
      "slate-lookout",
    ],
  },
  {
    id: "willow-to-evening-meadow",
    departureLabel: { en: "From Willow Valley", ru: "Из Ивовой долины" },
    originRegion: "willow-valley",
    durationMinutes: 115,
    title: {
      en: "From Willow Pool to Evening Meadow",
      ru: "От Ивовой заводи к Вечернему лугу",
    },
    description: {
      en: "A sequence of waterside and hillside stops",
      ru: "Остановки у воды и на склонах",
    },
    tags: [
      { en: "Nature and waterside stops", ru: "Природа и места у воды" },
      { en: "Walking route", ru: "Пеший маршрут" },
    ],
    stopIds: [
      "willow-pool",
      "copper-ridge",
      "orchard-wall",
      "reed-crossing",
      "evening-meadow",
    ],
  },
];

export const routes: readonly Route[] = [
  ...fixtureRoutes,
  {
    id: olyaSamtskheQuizCandidate.id,
    departureLabel: { en: "From Tbilisi", ru: "Из Тбилиси" },
    originRegion: olyaSamtskheQuizCandidate.originRegion,
    durationMinutes: olyaSamtskheQuizCandidate.durationMinutes,
    title: olyaSamtskhe.title,
    description: {
      en: "A packed day from Tbilisi",
      ru: "Насыщенный день из Тбилиси",
    },
    tags: [
      { en: "Nature and local culture", ru: "Природа и местная культура" },
      { en: "Packed day", ru: "Насыщенный день" },
    ],
    stopIds: olyaSamtskheQuizCandidate.placeStopIds,
    editorial: olyaSamtskhe,
  },
];

export function routePlaces(route: Route) {
  return route.stopIds.map((id) => {
    const stop = places.find((entry) => entry.id === id);
    if (!stop) throw new Error(`Unknown mock stop: ${id}`);
    return stop;
  });
}

export const labels = {
  en: {
    home: "Home",
    routes: "Routes",
    places: "Places",
    saved: "Saved",
    quiz: "Quiz",
    routeCopy: "Follow an authored route",
    placeCopy: "Find a place to explore",
    quizCopy: "Find places that fit your trip",
    minute: "min",
    detail: "View place",
    grid: "Grid view",
    carousel: "Carousel view",
    back: "Back",
    next: "Next stop",
    prev: "Previous stop",
    save: "Save place",
    remove: "Remove saved place",
    storage: "Couldn’t access saves in this browser · Try again",
    empty: "Nothing saved yet",
    local: "Saved in this browser on this device",
    facts: "Practical details",
    browse: "Browse places",
  },
  ru: {
    home: "Главная",
    routes: "Маршруты",
    places: "Места",
    saved: "Сохранённое",
    quiz: "Квиз",
    routeCopy: "Пройти авторский маршрут",
    placeCopy: "Найти место для прогулки",
    quizCopy: "Подобрать места для поездки",
    minute: "мин",
    detail: "Открыть место",
    grid: "Вид сеткой",
    carousel: "Вид каруселью",
    back: "Назад",
    next: "Следующая остановка",
    prev: "Предыдущая остановка",
    save: "Сохранить место",
    remove: "Убрать закладку",
    storage: "Сохранения недоступны · Попробуйте ещё раз",
    empty: "Пока ничего не сохранено",
    local: "Закладки хранятся в этом браузере на этом устройстве",
    facts: "Практические детали",
    browse: "Смотреть места",
  },
} as const;

export function catalogLocale(locale: string): Locale {
  return locale === "ru" ? "ru" : "en";
}

export function placeKind(place: Place, locale: Locale) {
  if (place.editorial && place.terrain === "rock")
    return locale === "en" ? "Cultural heritage" : "Культурное наследие";
  const categories = {
    rock: { en: "Viewpoint", ru: "Смотровая площадка" },
    water: { en: "Natural spring", ru: "У воды" },
    green: { en: "Plateau", ru: "Плато" },
  };
  return categories[place.terrain][locale];
}
