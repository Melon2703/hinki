type Copy = { en: string; ru: string };
type Section = {
  title: Copy;
  body: Copy;
  source?: { href: string; label: Copy };
};

export const olyaPlaceGuides: Readonly<
  Partial<Record<string, readonly Section[]>>
> = {
  "akhaltsikhe-castle": [
    {
      title: { en: "Read the fortress in layers", ru: "Как читать крепость" },
      body: {
        en: "Start with the walls and citadel to get your bearings. Then look for the Georgian church, the Ottoman mosque and madrasa, and the Jakeli palace. The fortress dates back to the ninth century, but much of what you see was restored in 2011–12. The old Rabati district also had a synagogue and Armenian and Catholic places of worship",
        ru: "Начните со стен и цитадели, чтобы понять устройство крепости. Затем найдите грузинскую церковь, османские мечеть и медресе и дворец Джакели. История крепости начинается в IX веке, а многие сооружения в нынешнем виде — результат реставрации 2011–2012 годов. В старом квартале Рабат также действовали синагога, армянские и католические храмы",
      },
      source: {
        href: "https://rabati.ge/en/history",
        label: { en: "History of the castle", ru: "История крепости" },
      },
    },
    {
      title: { en: "If you have 90 minutes", ru: "Как уложиться в 90 минут" },
      body: {
        en: "Go up to the citadel first for a view over Akhaltsikhe, then work your way back through the religious buildings toward lunch. If archaeology is your priority, trade part of the wall walk for the Samtskhe–Javakheti History Museum in the palace. Its displays include finds from Orchosani. Ask about museum admission at the gate",
        ru: "Сначала поднимитесь к цитадели ради вида на Ахалцихе, затем возвращайтесь через исторические здания к месту обеда. Если важнее археология, сократите прогулку по стенам и зайдите в музей Самцхе-Джавахети во дворце: в экспозиции есть находки из Орчосани. У входа уточните условия посещения музея",
      },
      source: {
        href: "https://rabati.ge/en/about-museum",
        label: { en: "Castle museum", ru: "Музей крепости" },
      },
    },
    {
      title: { en: "Tickets and lunch", ru: "Билеты и обед" },
      body: {
        en: "The castle is at 1 Kharishpirashvili Street. The operator’s dated autumn notice lists 09:00–18:00. Its price list shows GEL 20 for foreign visitors and GEL 10 for Georgian citizens and residents, with concessions and optional guides. For the 14:00 lunch, the restaurant at Gino Wellness Rabath is inside the fortress. Confirm kitchen hours and reserve ahead if you need to leave by 15:00. Ask the castle about a step-free route if stairs are a concern",
        ru: "Адрес — ул. Харишпирашвили, 1. В датированном осеннем объявлении крепости указан режим 09:00–18:00. В прайсе оператора — 20 ₾ для иностранных гостей и 10 ₾ для граждан и резидентов Грузии, есть льготы и экскурсии. Для обеда в 14:00 подойдёт ресторан Gino Wellness Rabath на территории: уточните время работы кухни и забронируйте стол, если важно выехать в 15:00. Если нужно избежать лестниц, спросите у кассы, какой маршрут доступен",
      },
      source: {
        href: "https://rabati.ge/en/prices",
        label: { en: "Castle tickets and guides", ru: "Билеты и экскурсии" },
      },
    },
  ],
  vardzia: [
    {
      title: { en: "What makes Vardzia unusual", ru: "Что здесь необычного" },
      body: {
        en: "This cliffside complex was built under Giorgi III and Queen Tamar. Look beyond the cave rooms for the Dormition Church, its medieval paintings and the surviving traces of the water system. From below, you can see how passages connected different levels. The wider Vardzia–Khertvisi landscape is on UNESCO’s Tentative List",
        ru: "Комплекс в скале строили при Георгии III и царице Тамаре. Кроме пещерных помещений, обратите внимание на Успенскую церковь, средневековые росписи и следы древней системы водоснабжения. Снизу видно, как проходы связывали разные ярусы. Ландшафт Вардзия — Хертвиси входит в предварительный список ЮНЕСКО",
      },
      source: {
        href: "https://whc.unesco.org/en/tentativelists/5236/",
        label: { en: "UNESCO site description", ru: "Описание ЮНЕСКО" },
      },
    },
    {
      title: {
        en: "The time that matters is last admission",
        ru: "Уточните время последнего входа",
      },
      body: {
        en: "The agency lists 10:00–17:00 from 15 November to 1 March, 10:00–18:00 in spring and autumn shoulder periods, and 10:00–19:00 from 1 May to 1 October. With a 16:30 arrival in winter, you have at most 30 minutes before closing. Confirm the ticket cutoff, then ask at the entrance which section fits the time left. If the church is accessible, prioritize it over trying to walk the full circuit",
        ru: "Агентство указывает 10:00–17:00 с 15 ноября по 1 марта, 10:00–18:00 в переходные сезоны и 10:00–19:00 с 1 мая по 1 октября. При приезде в 16:30 зимой остаётся максимум полчаса до закрытия. Уточните, до скольких продают билеты, а у входа спросите, какой участок успеете пройти. Если церковь доступна, лучше выделить время на неё, чем пытаться пройти весь круг",
      },
      source: {
        href: "https://memkvidreoba.gov.ge/objects/museum/museumObject?id=2",
        label: {
          en: "Museum-reserve hours and contacts",
          ru: "Часы и контакты музея-заповедника",
        },
      },
    },
    {
      title: {
        en: "The climb and the open circuit",
        ru: "Подъём и доступные участки",
      },
      body: {
        en: "Wear shoes with grip for uneven stone and stairs. Ask at the ticket office about the uphill minibus, which sections and exits are open, and whether the circuit suits everyone in your group. The heritage agency reported damage to the path and railings near the secret tunnel after a rockfall. Reopening and the current adult fare should be checked with the reserve. The official listing also offers a virtual visit",
        ru: "На неровном камне и лестницах пригодится обувь с цепкой подошвой. У кассы уточните работу шаттла на подъём, открытые участки и выходы, а также подходит ли путь всем участникам. Агентство сообщало, что камнепад повредил дорожку и перила у «секретного туннеля». Актуальный доступ и цену взрослого билета лучше уточнить у заповедника. В официальной карточке также доступен виртуальный визит",
      },
      source: {
        href: "https://1tv.ge/lang/en/news/heritage-agency-clarifies-rockfall-mitigation-measures-and-access-restrictions-at-vardzia-cave-complex/",
        label: {
          en: "Heritage agency’s access update",
          ru: "Сообщение агентства о доступе",
        },
      },
    },
  ],
  "borjomi-ekaterine-spring": [
    {
      title: {
        en: "Find the spring before exploring the park",
        ru: "Сначала найдите источник",
      },
      body: {
        en: "The Ekaterine Spring is inside Central Park. Use the park entrance as your first landmark, then ask for the spring pavilion. The historic bottling building near the entrance helps tell the story of how Borjomi grew into a spa town. Taste a small amount at the pavilion to compare the water at the source with the bottled version",
        ru: "Екатерининский источник находится внутри Центрального парка. Сначала найдите вход в парк, затем спросите, где павильон источника. У входа обратите внимание на историческое здание розлива: оно напоминает о том, как Боржоми стал курортом. Попробуйте немного воды в павильоне и сравните вкус с привычной бутылочной",
      },
      source: {
        href: "https://georgia.travel/resorts/borjomi",
        label: {
          en: "Georgia Travel’s Borjomi guide",
          ru: "Путеводитель Georgia Travel по Боржоми",
        },
      },
    },
    {
      title: {
        en: "A plan for the 20:00 stop",
        ru: "Как спланировать остановку в 20:00",
      },
      body: {
        en: "Check both the park gate and the pavilion with the operator on the day of travel. If the spring is accessible, visit it first and then head to dinner. If access has ended, keep the stop for dinner. The cable car and the forest pools are separate activities best left for a longer daytime visit",
        ru: "В день поездки уточните у оператора отдельно время входа в парк и доступ к павильону. Если источник открыт, идите к нему до ужина. Если доступ уже закрыт, оставьте эту остановку для ужина. Канатную дорогу и лесные бассейны удобнее оставить на отдельный дневной визит",
      },
      source: {
        href: "https://www.borjomi.gov.ge/en/contact",
        label: {
          en: "Borjomi municipal contacts",
          ru: "Контакты муниципалитета Боржоми",
        },
      },
    },
    {
      title: { en: "Dinner near the park", ru: "Ужин рядом с парком" },
      body: {
        en: "One option is All Day Dining at Crowne Plaza, 9 Baratashvili Street. The hotel lists service until 23:00. Confirm the kitchen cutoff and book ahead if the group needs to leave by 21:30. If time is tight, ask how long the main dishes take before ordering",
        ru: "Один из вариантов — All Day Dining в Crowne Plaza, ул. Бараташвили, 9. Отель указывает работу до 23:00. Уточните время последнего заказа и забронируйте стол, если группе нужно выехать в 21:30. Если времени мало, спросите перед заказом, сколько ждать горячие блюда",
      },
      source: {
        href: "https://www.ihg.com/crowneplaza/hotels/gb/en/borjomi/bjrcp/hoteldetail/dining",
        label: {
          en: "Restaurant hours and menu",
          ru: "Часы работы и меню ресторана",
        },
      },
    },
  ],
};
