/* UniHub Centralized State & Demo Data Store (DRF-Ready Schema) */
const UNIHUB_STORAGE_KEY = 'unihub_ecosystem_v1';

const DEFAULT_DATA = {
  users: [
    // Administrators
    {
      id: 'adm-1',
      username: 'admin',
      password: '123',
      role: 'admin',
      full_name: 'Rustamov Dilshod Karimovich',
      position: 'Bosh administrator — Fakultet dekani o‘rinbosari',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      email: 'd.rustamov@unihub.uz',
      phone: '+998 90 123 45 67',
      avatar: '',
      status: 'active',
      bio: 'Universitet raqamli ekotizimi va tyutorlik tizimi koordinatori.'
    },
    // Tutors
    {
      id: 'tut-1',
      username: 'tyutor1',
      password: '123',
      role: 'tutor',
      full_name: 'Karimova Nilufar Azizovna',
      position: 'Katta tyutor',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      email: 'n.karimova@unihub.uz',
      phone: '+998 91 456 78 90',
      avatar: '',
      status: 'active',
      assigned_groups: ['grp-109', 'grp-110'],
      bio: '109 va 110-guruh talabalari bilan ishlovchi mas’ul tyutor. Talabalar startaplari va ilmiy to‘garaklar kuratori.'
    },
    {
      id: 'tut-2',
      username: 'tyutor2',
      password: '123',
      role: 'tutor',
      full_name: 'Tursunov Behzod Shavkatovich',
      position: 'Tyutor',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      email: 'b.tursunov@unihub.uz',
      phone: '+998 93 777 22 11',
      avatar: '',
      status: 'active',
      assigned_groups: ['grp-201'],
      bio: '201-guruh tyutori. Sport va madaniy-ma’rifiy tadbirlar tashkilotchisi.'
    },
    {
      id: 'tut-3',
      username: 'tyutor3',
      password: '123',
      role: 'tutor',
      full_name: 'Ergasheva Madina Bahodirovna',
      position: 'Tyutor',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      email: 'm.ergasheva@unihub.uz',
      phone: '+998 94 321 11 00',
      avatar: '',
      status: 'inactive',
      assigned_groups: [],
      bio: 'Vaqtincha akademik ta’tildagi tyutor.'
    },
    // Students
    {
      id: 'stu-1',
      username: 'talaba1',
      password: '123',
      role: 'student',
      full_name: 'Xudoyberdiyev Sardorbek',
      student_id_num: 'ID-2026-10901',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Dasturiy injiniring',
      group_id: 'grp-109',
      course: 1,
      gpa: 4.8,
      phone: '+998 90 555 10 01',
      email: 's.xudoyberdiyev@unihub.uz',
      avatar: '',
      online: true,
      bio: 'Backend va sun’iy intellekt yo‘nalishida loyihalar yaratuvchi talaba. Python, Django va ML bilan shug‘ullanaman.',
      skills: ['Python', 'Django', 'Machine Learning', 'UI/UX'],
      achievements: ['Respublika Hackathon 2-o‘rin', 'Rektor stipendiyasi nomzodi'],
      following: ['stu-2', 'stu-3', 'stu-4']
    },
    {
      id: 'stu-2',
      username: 'talaba2',
      password: '123',
      role: 'student',
      full_name: 'Abdullayeva Malika',
      student_id_num: 'ID-2026-10902',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Dasturiy injiniring',
      group_id: 'grp-109',
      course: 1,
      gpa: 4.9,
      phone: '+998 90 555 10 02',
      email: 'm.abdullayeva@unihub.uz',
      avatar: '',
      online: true,
      bio: 'Frontend dasturchi va mahsulot dizayneri. EdTech startaplar ustida ishlayman.',
      skills: ['JavaScript', 'Figma', 'Frontend', 'Product Design'],
      achievements: ['IT Park Women in Tech finalisti'],
      following: ['stu-1', 'stu-5']
    },
    {
      id: 'stu-3',
      username: 'talaba3',
      password: '123',
      role: 'student',
      full_name: 'Mirzayev Jasurbek',
      student_id_num: 'ID-2026-10903',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Dasturiy injiniring',
      group_id: 'grp-109',
      course: 1,
      gpa: 4.5,
      phone: '+998 90 555 10 03',
      email: 'j.mirzayev@unihub.uz',
      avatar: '',
      online: false,
      bio: 'Kiberxavfsizlik va tarmoq arxitekturasi ishqibozi. Universitet shaxmat jamoasi a’zosi.',
      skills: ['Linux', 'Cybersecurity', 'C++'],
      achievements: ['Universitet shaxmat chempioni'],
      following: ['stu-1', 'stu-2']
    },
    {
      id: 'stu-4',
      username: 'talaba4',
      password: '123',
      role: 'student',
      full_name: 'Nazarova Sevinch',
      student_id_num: 'ID-2026-11001',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Sun’iy intellekt',
      group_id: 'grp-110',
      course: 1,
      gpa: 4.7,
      phone: '+998 91 666 20 01',
      email: 's.nazarova@unihub.uz',
      avatar: '',
      online: true,
      bio: 'NLP va o‘zbek tili uchun sun’iy intellekt modellari tadqiqotchisi. Volontyorlar klubi sardori.',
      skills: ['NLP', 'PyTorch', 'Data Science'],
      achievements: ['AI Summit 2026 eng yaxshi ma’ruza'],
      following: ['stu-1', 'stu-2']
    },
    {
      id: 'stu-5',
      username: 'talaba5',
      password: '123',
      role: 'student',
      full_name: 'Qodirov Otabek',
      student_id_num: 'ID-2026-20101',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Kompyuter injiniringi',
      group_id: 'grp-201',
      course: 2,
      gpa: 4.6,
      phone: '+998 93 777 30 01',
      email: 'o.qodirov@unihub.uz',
      avatar: '',
      online: true,
      bio: 'IoT, robototexnika va aqlli shahar yechimlari muhandisi.',
      skills: ['Arduino', 'Embedded C', 'IoT'],
      achievements: ['InnoWeek ko‘rgazmasi sovrindori'],
      following: ['stu-1', 'stu-4']
    }
  ],

  groups: [
    {
      id: 'grp-109',
      name: '109-guruh',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Dasturiy injiniring',
      course: 1,
      tutor_id: 'tut-1',
      leader_name: 'Xudoyberdiyev Sardorbek'
    },
    {
      id: 'grp-110',
      name: '110-guruh',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Sun’iy intellekt',
      course: 1,
      tutor_id: 'tut-1',
      leader_name: 'Nazarova Sevinch'
    },
    {
      id: 'grp-201',
      name: '201-guruh',
      faculty: 'Sun’iy intellekt va raqamli texnologiyalar',
      direction: 'Kompyuter injiniringi',
      course: 2,
      tutor_id: 'tut-2',
      leader_name: 'Qodirov Otabek'
    }
  ],

  survey_templates: [
    {
      id: 'tpl-1',
      category: 'Iqtidorli talabalar',
      title: 'Iqtidorli talabalar reyestri va ilmiy salohiyat so‘rovnomasi',
      description: 'Olimpiada, stipendiya va ilmiy tanlovlarda ishtirok etuvchi iqtidorli talabalarni aniqlash.',
      questions: [
        { id: 'q1', type: 'short_text', label: 'Asosiy ilmiy yoki kasbiy yo‘nalishingiz', required: true },
        { id: 'q2', type: 'dropdown', label: 'Xorijiy til bilish darajangiz', options: ['B1', 'B2 (IELTS 6.0+)', 'C1 (IELTS 7.0+)', 'Hali sertifikat yo‘q'], required: true },
        { id: 'q3', type: 'multiple_choice', label: 'Qaysi yo‘nalishlarda yutuqlaringiz bor?', options: ['Respublika olimpiadasi', 'Hackathon / IT tanlov', 'Ilmiy maqola', 'Startap loyiha'], required: true },
        { id: 'q4', type: 'file_upload', label: 'Sertifikat yoki diplom nusxasi (PDF/JPG)', required: false },
        { id: 'q5', type: 'bio', label: 'Qisqacha tarjimai hol (ixtiyoriy)', required: false }
      ]
    },
    {
      id: 'tpl-2',
      category: 'Sport faoliyati',
      title: 'Universitet sport to‘garaklari va musobaqalar uchun ariza',
      description: 'Talabalarning sport turlariga qiziqishi va jismoniy tayyorgarlik darajasini aniqlash.',
      questions: [
        { id: 'q1', type: 'single_choice', label: 'Qaysi sport turi bilan shug‘ullanasiz?', options: ['Futbol / Futzal', 'Shaxmat', 'Voleybol', 'Stol tennisi', 'Yengil atletika'], required: true },
        { id: 'q2', type: 'yes_no', label: 'Sport razryadingiz yoki musobaqa tajribangiz bormi?', required: true },
        { id: 'q3', type: 'date', label: 'Oxirgi musobaqada qatnashgan sanangiz', required: false },
        { id: 'q4', type: 'long_text', label: 'Erishgan natijalaringiz haqida batafsil', required: false }
      ]
    },
    {
      id: 'tpl-3',
      category: 'Madaniy faoliyat',
      title: 'Madaniy-ma’rifiy tadbirlar va san’at klublari so‘rovnomasi',
      description: 'Teatr studiyasi, musiqa, notiqlik va madaniy tadbirlarda faol talabalarni jalb etish.',
      questions: [
        { id: 'q1', type: 'multiple_choice', label: 'Qaysi ijodiy yo‘nalishlarda qobiliyatingiz bor?', options: ['Boshlovchilik', 'Musiqa / Vokal', 'Teatr / QVZ', 'Rassomlik / Dizayn'], required: true },
        { id: 'q2', type: 'long_text', label: 'Tadbirlarni tashkil etish bo‘yicha takliflaringiz', required: false }
      ]
    },
    {
      id: 'tpl-4',
      category: 'Tashkiliy faoliyat',
      title: 'Talabalar kengashi va tashkiliy guruh a’zoligiga ariza',
      description: 'Fakultet tadbirlarini muvofiqlashtiruvchi tashabbuskor yoshlarni saralash.',
      questions: [
        { id: 'q1', type: 'short_text', label: 'Tashkilotchilik tajribangiz (maktab/litsey/universitet)', required: true },
        { id: 'q2', type: 'yes_no', label: 'Haftasiga kamida 4 soat jamoaviy ishlarga vaqt ajrata olasizmi?', required: true }
      ]
    },
    {
      id: 'tpl-5',
      category: 'IT va texnologiyalar',
      title: 'IT laboratoriyalar va Startap inkubatorga qabul',
      description: 'Dasturlash, sun’iy intellekt va raqamli loyihalar jamoalarini shakllantirish.',
      questions: [
        { id: 'q1', type: 'multiple_choice', label: 'Texnologik stekingiz', options: ['Python / Django', 'JavaScript / Frontend', 'AI / Data Science', 'Mobile (Flutter/Kotlin)', 'UI/UX Design'], required: true },
        { id: 'q2', type: 'short_text', label: 'GitHub yoki Portfolio havolangiz', required: false },
        { id: 'q3', type: 'long_text', label: 'Qanday muammoni hal qiluvchi loyiha yaratmoqchisiz?', required: true }
      ]
    },
    {
      id: 'tpl-6',
      category: 'Ilmiy faoliyat',
      title: 'Ilmiy maqolalar va konferensiyalar ishtirokchilari bazasi',
      description: 'Professor-o‘qituvchilar bilan birgalikda ilmiy tadqiqot olib borish istagidagi talabalar uchun.',
      questions: [
        { id: 'q1', type: 'short_text', label: 'Ilmiy tadqiqot mavzusi', required: true },
        { id: 'q2', type: 'yes_no', label: 'Ilmiy rahbaringiz biriktirilganmi?', required: true },
        { id: 'q3', type: 'file_upload', label: 'Tezis yoki maqola qoralamasi', required: false }
      ]
    },
    {
      id: 'tpl-7',
      category: 'Volontyorlik',
      title: 'Universitet Volontyorlar harakati a’zoligiga ariza',
      description: 'Ekologik aksiyalar, xayriya loyihalari va xalqaro forumlarda volontyorlik qilish.',
      questions: [
        { id: 'q1', type: 'multiple_choice', label: 'Qaysi yo‘nalishlarda volontyorlik qilmoqchisiz?', options: ['Ekologiya', 'Xalqaro tadbirlar', 'Ijtimoiy yordam', 'Media va PR'], required: true },
        { id: 'q2', type: 'image_upload', label: 'Oldingi volontyorlik tadbiridan foto (ixtiyoriy)', required: false }
      ]
    }
  ],

  surveys: [
    {
      id: 'srv-1',
      title: 'Iqtidorli talabalar reyestri — 2026 kuzgi semestr',
      description: 'Rektor stipendiyasi va Respublika fan olimpiadalariga nomzod talabalar ma’lumotlarini yig‘ish.',
      category: 'Iqtidorli talabalar',
      tutor_id: 'tut-1',
      target_groups: ['grp-109', 'grp-110'],
      deadline: '2026-12-15',
      status: 'published',
      created_at: '2026-11-10',
      questions: [
        { id: 'q1', type: 'short_text', label: 'Asosiy ilmiy yoki dasturlash yo‘nalishingiz', required: true },
        { id: 'q2', type: 'dropdown', label: 'Ingliz tili darajangiz', options: ['B1', 'B2 (IELTS 6.0+)', 'C1 (IELTS 7.0+)', 'Sertifikat yo‘q'], required: true },
        { id: 'q3', type: 'multiple_choice', label: 'Erishgan yutuqlaringiz', options: ['Hackathon g‘olibi', 'Ilmiy maqola muallifi', 'Olimpiada sovrindori', 'Startap asoschisi'], required: true },
        { id: 'q4', type: 'long_text', label: 'Kelgusi 6 oylik maqsadlaringiz', required: true },
        { id: 'q5', type: 'file_upload', label: 'Tasdiqlovchi sertifikat fayli', required: false },
        { id: 'q6', type: 'bio', label: 'Qisqacha tarjimai hol (ixtiyoriy)', required: false }
      ]
    },
    {
      id: 'srv-2',
      title: 'IT va Startap inkubator tanlovi',
      description: 'Fakultet qoshidagi raqamli innovatsiyalar markaziga loyiha jamoalarini saralash.',
      category: 'IT va texnologiyalar',
      tutor_id: 'tut-1',
      target_groups: ['grp-109', 'grp-110'],
      deadline: '2026-12-20',
      status: 'published',
      created_at: '2026-11-18',
      questions: [
        { id: 'q1', type: 'short_text', label: 'Startap yoki loyiha nomi', required: true },
        { id: 'q2', type: 'single_choice', label: 'Loyiha bosqichi', options: ['G‘oya bosqichida', 'MVP tayyor', 'Ishlayotgan mahsulot'], required: true },
        { id: 'q3', type: 'yes_no', label: 'Jamoangiz shakllanganmi?', required: true },
        { id: 'q4', type: 'long_text', label: 'Loyihaning asosiy qiymati nimada?', required: true }
      ]
    },
    {
      id: 'srv-3',
      title: 'Universitet Sport Spartakiadasi ishtirokchilari',
      description: '201-guruh talabalarini fakultetlararo sport musobaqalariga ro‘yxatga olish.',
      category: 'Sport faoliyati',
      tutor_id: 'tut-2',
      target_groups: ['grp-201'],
      deadline: '2026-12-05',
      status: 'published',
      created_at: '2026-11-20',
      questions: [
        { id: 'q1', type: 'single_choice', label: 'Sport turi', options: ['Futzal', 'Voleybol', 'Shaxmat', 'Stol tennisi'], required: true },
        { id: 'q2', type: 'yes_no', label: 'Tibbiy ko‘rikdan o‘tganmisiz?', required: true }
      ]
    }
  ],

  applications: [
    {
      id: 'app-1',
      survey_id: 'srv-1',
      student_id: 'stu-1',
      submitted_at: '2026-11-22 14:20',
      status: 'approved',
      tutor_comment: 'Ajoyib natijalar! Rektor stipendiyasi ro‘yxatiga kiritildi.',
      answers: {
        q1: 'Backend Engineering va Sun’iy intellekt (NLP)',
        q2: 'B2 (IELTS 6.0+)',
        q3: ['Hackathon g‘olibi', 'Startap asoschisi'],
        q4: 'UniHub ekotizimini ishga tushirish va Scopus jurnalida maqola chop etish.',
        q5: 'ielts_sertifikat_sardor.pdf',
        q6: '109-guruh sardori, dasturlash to‘garagi mentori.'
      }
    },
    {
      id: 'app-2',
      survey_id: 'srv-1',
      student_id: 'stu-2',
      submitted_at: '2026-11-24 10:15',
      status: 'pending',
      tutor_comment: '',
      answers: {
        q1: 'UI/UX Dizayn va Frontend arxitektura',
        q2: 'C1 (IELTS 7.0+)',
        q3: ['Hackathon g‘olibi', 'Ilmiy maqola muallifi'],
        q4: 'Ta’lim platformalari interfeysini takomillashtirish bo‘yicha tadqiqot.',
        q5: 'diplom_women_in_tech.pdf',
        q6: 'EdTech loyihalar dizayneri.'
      }
    },
    {
      id: 'app-3',
      survey_id: 'srv-2',
      student_id: 'stu-4',
      submitted_at: '2026-11-25 16:40',
      status: 'info_requested',
      tutor_comment: 'Loyiha prototipi havolasini ham ilova qiling.',
      answers: {
        q1: 'UzVoice AI — O‘zbek tili ovozli yordamchisi',
        q2: 'MVP tayyor',
        q3: 'Ha',
        q4: 'Ko‘zi ojiz talabalar uchun o‘quv materiallarini o‘zbek tilida ovozlashtirish.'
      }
    },
    {
      id: 'app-4',
      survey_id: 'srv-3',
      student_id: 'stu-5',
      submitted_at: '2026-11-26 09:30',
      status: 'approved',
      tutor_comment: 'Jamoa tarkibiga qabul qilindi.',
      answers: {
        q1: 'Futzal',
        q2: 'Ha'
      }
    }
  ],

  startups: [
    {
      id: 'stp-1',
      title: 'AgroSense AI — Aqlli issiqxona monitoringi',
      category: 'IT va texnologiyalar',
      description: 'IoT sensorlar va kompyuter ko‘rish texnologiyasi yordamida ekinlar kasalliklarini erta aniqlovchi va sug‘orishni avtomatlashtiruvchi tizim.',
      link: 'https://github.com/unihub-demo/agrosense-ai',
      image: '',
      creator_id: 'stu-1',
      members: ['stu-1', 'stu-2', 'stu-5'],
      status: 'Faol MVP',
      created_at: '2026-10-15'
    },
    {
      id: 'stp-2',
      title: 'UzSign — Imo-ishora tilini tarjima qiluvchi AI',
      category: 'Sun’iy intellekt',
      description: 'Eshitish va nutqida nuqsoni bo‘lgan talabalar uchun dars jarayonlarini real vaqtda matn va ovozga o‘giruvchi veb-platforma.',
      link: 'https://github.com/unihub-demo/uzsign',
      image: '',
      creator_id: 'stu-4',
      members: ['stu-4', 'stu-1'],
      status: 'Tadqiqot bosqichida',
      created_at: '2026-11-02'
    },
    {
      id: 'stp-3',
      title: 'CampusSwap — Talabalar kitob va texnika almashinuvi',
      category: 'Ijtimoiy loyiha',
      description: 'Universitet talabalari o‘rtasida o‘quv adabiyotlari va elektron qurilmalarni vaqtinchalik almashish ekotizimi.',
      link: 'https://github.com/unihub-demo/campusswap',
      image: '',
      creator_id: 'stu-2',
      members: ['stu-2', 'stu-3'],
      status: 'Beta sinov',
      created_at: '2026-11-12'
    }
  ],

  social_activities: [
    {
      id: 'act-1',
      student_id: 'stu-1',
      category: 'IT va texnologiyalar',
      title: 'Samarkand AI Hackathon 2026 da 2-o‘rin',
      description: '48 soatlik marafonda 109-guruh jamoasi bilan ta’lim jarayonlarini avtomatlashtiruvchi prototip yaratdik.',
      image: '',
      created_at: '2026-11-24 18:10',
      likes: ['stu-2', 'stu-3', 'stu-4'],
      comments: [
        { id: 'c1', user_id: 'stu-2', text: 'Tabriklayman! Jamoaviy ish zo‘r bo‘ldi.', time: '2026-11-24 18:45' },
        { id: 'c2', user_id: 'tut-1', text: 'Barakalla, guruhimiz faxri!', time: '2026-11-24 19:10' }
      ]
    },
    {
      id: 'act-2',
      student_id: 'stu-4',
      category: 'Volontyorlik',
      title: '“Yashil kampus” ekologik aksiyasi',
      description: '110-guruh volontyorlari bilan universitet bog‘ida 60 tup manzarali daraxt ko‘chatlari o‘tqazdik.',
      image: '',
      created_at: '2026-11-26 15:20',
      likes: ['stu-1', 'stu-5'],
      comments: [
        { id: 'c3', user_id: 'stu-1', text: 'Ajoyib tashabbus, keyingi safar biz ham qo‘shilamiz!', time: '2026-11-26 16:00' }
      ]
    },
    {
      id: 'act-3',
      student_id: 'stu-3',
      category: 'Sport',
      title: 'Fakultetlararo shaxmat turniri g‘olibi',
      description: '5 tur yakunlariga ko‘ra 4.5 ochko jamg‘arib 1-o‘rinni qo‘lga kiritdim.',
      image: '',
      created_at: '2026-11-27 12:00',
      likes: ['stu-1', 'stu-2', 'stu-5'],
      comments: []
    }
  ],

  messages: [
    {
      id: 'm1',
      from: 'tut-1',
      to: 'stu-1',
      text: 'Assalomu alaykum Sardorbek! Iqtidorli talabalar so‘rovnomasidagi arizangiz tasdiqlandi.',
      time: '10:15',
      read: true
    },
    {
      id: 'm2',
      from: 'stu-1',
      to: 'tut-1',
      text: 'Vaalaykum assalom, Nilufar opa! Katta rahmat. Sertifikatlarning asl nusxasini ertaga olib boraman.',
      time: '10:18',
      read: true
    },
    {
      id: 'm3',
      from: 'stu-2',
      to: 'stu-1',
      text: 'Salom Sardor! AgroSense AI taqdimot slaydlarini yangilab qo‘ydim, ko‘rib chiqasanmi?',
      time: '13:40',
      read: false
    },
    {
      id: 'm4',
      from: 'stu-4',
      to: 'stu-1',
      text: 'UzSign loyihasiga backend API ulash bo‘yicha maslahating kerak edi.',
      time: '14:05',
      read: false
    }
  ],

  notifications: [
    {
      id: 'n1',
      role: 'all',
      title: 'Yangi so‘rovnoma e’lon qilindi',
      text: '“IT va Startap inkubator tanlovi” uchun arizalar qabuli boshlandi.',
      time: '2 soat oldin',
      read: false
    },
    {
      id: 'n2',
      role: 'student',
      title: 'Arizangiz tasdiqlandi',
      text: 'Tyutor Karimova Nilufar sizning “Iqtidorli talabalar reyestri” arizangizni tasdiqladi.',
      time: 'Kecha, 15:30',
      read: false
    },
    {
      id: 'n3',
      role: 'tutor',
      title: 'Yangi ariza kelib tushdi',
      text: 'Abdullayeva Malika (109-guruh) yangi ariza yubordi.',
      time: 'Bugun, 10:15',
      read: false
    },
    {
      id: 'n4',
      role: 'admin',
      title: 'Haftalik hisobot tayyor',
      text: 'Sun’iy intellekt va raqamli texnologiyalar fakulteti bo‘yicha tyutorlar faolligi 94% ni tashkil etdi.',
      time: 'Bugun, 09:00',
      read: false
    }
  ],

  activity_logs: [
    { id: 'log-1', actor: 'Karimova Nilufar (Tyutor)', action: '109-guruh talabasi Xudoyberdiyev Sardorbek arizasini tasdiqladi', time: 'Bugun, 10:15', type: 'success' },
    { id: 'log-2', actor: 'Nazarova Sevinch (Talaba)', action: '“UzSign” startap loyihasini yangiladi', time: 'Kecha, 19:20', type: 'primary' },
    { id: 'log-3', actor: 'Tursunov Behzod (Tyutor)', action: '201-guruh uchun “Sport Spartakiadasi” so‘rovnomasini yaratdi', time: 'Kecha, 14:10', type: 'warning' },
    { id: 'log-4', actor: 'Rustamov Dilshod (Admin)', action: '110-guruhni tyutor Karimova Nilufarga biriktirdi', time: '25-noyabr, 11:00', type: 'primary' }
  ]
};

const Store = {
  get() {
    const raw = localStorage.getItem(UNIHUB_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(UNIHUB_STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      localStorage.setItem(UNIHUB_STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  },
  save(data) {
    localStorage.setItem(UNIHUB_STORAGE_KEY, JSON.stringify(data));
  },
  reset() {
    localStorage.setItem(UNIHUB_STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
    return this.get();
  },
  getCurrentUser() {
    // The backend session is authoritative; this payload is injected by an authenticated Django view.
    if (window.UNIHUB_SERVER_USER) return window.UNIHUB_SERVER_USER;
    const uid = localStorage.getItem('unihub_current_user_id');
    if (!uid) return null;
    const db = this.get();
    return db.users.find(u => u.id === uid) || null;
  },
  setCurrentUser(userId) {
    localStorage.setItem('unihub_current_user_id', userId);
  },
  logout() {
    localStorage.removeItem('unihub_current_user_id');
  },
  getGroupById(gid) {
    return this.get().groups.find(g => g.id === gid) || null;
  },
  getUserById(uid) {
    return this.get().users.find(u => u.id === uid) || null;
  },
  getStudentStartupsCount(studentId) {
    return this.get().startups.filter(s => s.creator_id === studentId || (s.members && s.members.includes(studentId))).length;
  },
  logActivity(actor, action, type = 'primary') {
    const db = this.get();
    db.activity_logs.unshift({
      id: 'log-' + Date.now(),
      actor,
      action,
      time: 'Hozirgina',
      type
    });
    this.save(db);
  }
};
