// Єдине джерело контактних даних та інтеграцій. Змінюйте тут — оновиться весь сайт.
export const site = {
  name: 'Кромлі',
  nameEn: 'Kromly',
  domain: 'kromly.com.ua',
  founded: 2012,
  phone: '+380984698010',
  phoneHuman: '+38 098 469 8010',
  email: 'kromly@ukr.net',
  hours: { uk: 'Пн–Пт, 9:00–18:00', en: 'Mon–Fri, 9:00–18:00' },
  address: { uk: 'м. Київ, вул. Академіка Бутлерова, 3а', en: 'Kyiv, Akademika Butlerova St, 3a' },
  mapLink: 'https://maps.app.goo.gl/37sjwfDCtgoyuyLXA',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2540.7057553562086!2d30.64791349999999!3d50.4465812!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40d4c55172803b47%3A0x1f5d3f8f4585df4c!2zS3JvbWx5LiDQmtGA0L7QvNC70ZYgLSDQvNC10LHQu9GWINC_0ZbQtCDQt9Cw0LzQvtCy0LvQtdC90L3RjyAsINC80LXQsdC70LXQstCwINGE0LDQsdGA0LjQutCwLg!5e0!3m2!1suk!2sua!4v1683037423583!5m2!1suk!2sua',
  geo: { lat: 50.4465812, lng: 30.6479135 },
  social: {
    instagram: 'https://www.instagram.com/kromly_ua/',
    facebook: 'https://www.facebook.com/kromly.ua',
    tiktok: 'https://www.tiktok.com/@kromly_ua',
  },
  messengers: {
    telegram: 'https://t.me/+380984698010',
    viber: 'viber://chat?number=%2B380984698010',
    whatsapp: 'https://wa.me/380984698010',
  },
  reviewVideo: 'https://www.instagram.com/reel/C11V1_NN80-/',
  // Заявки надсилаються в наявну форму Contact Form 7 на kromly.com.ua (пошта + Telegram, як і раніше).
  // Щоб змінити канал — вкажіть інший endpoint і mode: 'json' (буде надіслано JSON з усіма полями).
  lead: {
    mode: 'cf7' as 'cf7' | 'json',
    endpoint: 'https://kromly.com.ua/wp-json/contact-form-7/v1/contact-forms/761/feedback',
    cf7: { id: 761, nameField: 'text-257', phoneField: 'tel-529' },
  },
  analytics: { gtm: 'GTM-T4H3GSZ', fbPixel: '647377864103183' },
} as const;

export type Lang = 'uk' | 'en';
