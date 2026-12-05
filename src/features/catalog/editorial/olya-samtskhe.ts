import type { QuizCandidate } from "../../quiz/match-quiz";

export const olyaSamtskhe = {
  author: "Olya",
  title: {
    en: "Rabati, Vardzia and Borjomi from Tbilisi",
    ru: "Из Тбилиси в Рабат, Вардзию и Боржоми",
  },
  dayLength: "single-day",
  pace: "packed",
  itinerary: [
    {
      at: "08:00",
      kind: "activity",
      id: "tbilisi-breakfast",
      label: {
        en: "Leave home and have breakfast",
        ru: "Выход из дома и завтрак",
      },
    },
    {
      at: "09:00",
      kind: "transfer",
      id: "leave-tbilisi",
      label: { en: "Leave Tbilisi", ru: "Выезд из Тбилиси" },
    },
    {
      at: "12:30",
      kind: "place",
      id: "akhaltsikhe-castle",
      label: { en: "Rabati Fortress", ru: "Крепость Рабат" },
    },
    {
      at: "14:00",
      kind: "activity",
      id: "rabati-lunch",
      label: { en: "Lunch at the fortress", ru: "Обед в крепости" },
    },
    {
      at: "15:00",
      kind: "transfer",
      id: "leave-rabati",
      label: { en: "Leave Rabati", ru: "Выезд из Рабата" },
    },
    {
      at: "16:30",
      kind: "place",
      id: "vardzia",
      label: { en: "Vardzia", ru: "Вардзия" },
    },
    {
      at: "18:00",
      kind: "transfer",
      id: "leave-vardzia",
      label: { en: "Leave Vardzia", ru: "Выезд из Вардзии" },
    },
    {
      at: "20:00",
      kind: "place",
      id: "borjomi-ekaterine-spring",
      label: { en: "Borjomi mineral water", ru: "Минеральная вода в Боржоми" },
    },
    {
      at: "20:00",
      kind: "activity",
      id: "borjomi-dinner",
      label: { en: "Dinner in Borjomi", ru: "Ужин в Боржоми" },
    },
    {
      at: "21:30",
      kind: "transfer",
      id: "leave-borjomi",
      label: { en: "Leave Borjomi", ru: "Выезд из Боржоми" },
    },
    {
      at: "23:30",
      kind: "activity",
      id: "return-tbilisi",
      label: { en: "Return to Tbilisi", ru: "Возвращение в Тбилиси" },
    },
  ],
  mapsTargets: {
    "akhaltsikhe-castle": { query: "Akhaltsikhe Castle, Georgia" },
    vardzia: { query: "Vardzia Cave Monastery, Aspindza, Georgia" },
    "borjomi-ekaterine-spring": {
      query: "Ekaterine Spring, Central Park, Borjomi, Georgia",
    },
  },
} as const;

export const olyaSamtskheQuizCandidate = {
  kind: "route",
  id: "tbilisi-rabati-vardzia-borjomi",
  publicationStatus: "published",
  isMock: false,
  originRegion: "tbilisi",
  durationMinutes: 930,
  supportedTransport: null,
  interests: ["nature", "local-culture"],
  placeStopIds: olyaSamtskhe.itinerary
    .filter((stop) => stop.kind === "place")
    .map((stop) => stop.id),
} as const satisfies QuizCandidate;

export const olyaPlaces = [
  {
    id: "akhaltsikhe-castle",
    terrain: "rock",
    minutes: 90,
    editorial: true,
    title: { en: "Rabati Fortress", ru: "Крепость Рабат" },
    description: {
      en: "Explore the restored citadel, walls, mosque and church in Akhaltsikhe. Allow time for tickets and the walk to the upper fortress",
      ru: "Осмотрите восстановленную цитадель, стены, мечеть и церковь Ахалцихе. Заложите время на билеты и подъём в верхнюю часть крепости",
    },
    mapsTarget: olyaSamtskhe.mapsTargets["akhaltsikhe-castle"],
  },
  {
    id: "vardzia",
    terrain: "rock",
    minutes: 90,
    editorial: true,
    title: { en: "Vardzia", ru: "Вардзия" },
    description: {
      en: "A medieval cave monastery above the Mtkvari. Winter closing is at 17:00. Check last admission and open paths before attempting the 16:30 stop",
      ru: "Средневековый пещерный монастырь над Курой. Зимой комплекс закрывается в 17:00. Перед визитом в 16:30 уточните последний вход и открытые участки",
    },
    mapsTarget: olyaSamtskhe.mapsTargets.vardzia,
  },
  {
    id: "borjomi-ekaterine-spring",
    terrain: "water",
    minutes: 90,
    editorial: true,
    title: {
      en: "Ekaterine Spring, Borjomi",
      ru: "Екатерининский источник, Боржоми",
    },
    description: {
      en: "Taste mineral water at the source in Central Park, then have dinner in Borjomi. Check evening access to the park and spring before departure",
      ru: "Попробуйте минеральную воду из источника в Центральном парке и поужинайте в Боржоми. Перед выездом уточните вечерний доступ в парк и к источнику",
    },
    mapsTarget: olyaSamtskhe.mapsTargets["borjomi-ekaterine-spring"],
  },
] as const;
