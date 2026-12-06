import type { Locale } from "@/features/catalog/mock-catalog";

export const collectionCopy = {
  en: {
    collections: "Collections",
    deleteCollection: "Delete collection",
    settings: "Collection settings",
    saveName: "Save collection name",
    nameRequired: "Enter a collection name",
    nameError: "Couldn’t save the name. Your draft is still here",
    deleteError: "Couldn’t delete the collection",
    removePlace: "Remove from collection",
    removeError: "Couldn’t remove the place",
    newCollection: "New collection",
    noCollections: "No collections yet",
    groupPlaces: "Group saved places you’d like to visit together",
    saveFirst: "Save a place first",
    bookmarkFirst: "Bookmark at least one place to start a collection",
    name: "Collection name",
    example: "e.g. Weekend in Georgia",
    continue: "Continue",
    noPlaces: "No places yet",
    addFromSaved: "Add places from your Saved list",
    addSaved: "Add saved places",
    choose: "Choose from your saved places",
    add: "Add",
    addPlaces: "Add places",
    addError: "Couldn’t add places. Your selection is still here",
    saveMore: "Save more places to keep adding to this collection",
    drag: "Drag the handle to reorder",
    reorder: "Reorder",
    orderError: "Couldn’t save the order. Your changes are still here",
    retry: "Try again",
    back: "Back",
    loadError: "Saved places couldn’t load",
    loadHelp: "Check browser storage permissions and try again",
    keyboard:
      "Press Space to pick up or drop a place, use the arrow keys to move it, or press Escape to cancel",
  },
  ru: {
    collections: "Коллекции",
    deleteCollection: "Удалить коллекцию",
    settings: "Настройки коллекции",
    saveName: "Сохранить название коллекции",
    nameRequired: "Введите название коллекции",
    nameError: "Не удалось сохранить название. Черновик остался на экране",
    deleteError: "Не удалось удалить коллекцию",
    removePlace: "Убрать из коллекции",
    removeError: "Не удалось убрать место",
    newCollection: "Новая коллекция",
    noCollections: "Пока нет коллекций",
    groupPlaces: "Соберите вместе сохранённые места, которые хотите посетить",
    saveFirst: "Сначала сохраните место",
    bookmarkFirst: "Сохраните хотя бы одно место, чтобы создать коллекцию",
    name: "Название коллекции",
    example: "Например, выходные в Грузии",
    continue: "Продолжить",
    noPlaces: "Пока нет мест",
    addFromSaved: "Добавьте места из сохранённого",
    addSaved: "Добавить сохранённые места",
    choose: "Выберите места из сохранённого",
    add: "Добавить",
    addPlaces: "Добавить места",
    addError: "Не удалось добавить места. Выбор сохранился",
    saveMore: "Сохраните ещё места, чтобы добавить их в коллекцию",
    drag: "Перетащите за ручку, чтобы изменить порядок",
    reorder: "Изменить порядок",
    orderError: "Не удалось сохранить порядок. Изменения сохранились на экране",
    retry: "Повторить",
    back: "Назад",
    loadError: "Не удалось загрузить сохранённое",
    loadHelp: "Проверьте доступ к хранилищу браузера и попробуйте снова",
    keyboard:
      "Нажмите пробел, чтобы взять или отпустить место, стрелки для перемещения или Escape для отмены",
  },
} as const;

const russianPlural = new Intl.PluralRules("ru");

export function placeCount(locale: Locale, count: number) {
  if (locale === "en") return `${count} ${count === 1 ? "place" : "places"}`;
  const form = russianPlural.select(count);
  return `${count} ${form === "one" ? "место" : form === "few" ? "места" : "мест"}`;
}
