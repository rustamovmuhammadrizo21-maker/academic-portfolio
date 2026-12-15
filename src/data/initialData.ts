import type { PortfolioDataBundle } from '../types/portfolio';

/**
 * Eski Firebase (Firestore) bazasidan ko'chirilgan ma'lumotlar.
 * - Supabase hali sozlanmagan bo'lsa yoki vaqtincha ishlamasa, sayt shu ma'lumotlarni ko'rsatadi.
 * - Admin paneldagi "Boshlang'ich ma'lumotlarni import qilish" tugmasi ularni Supabase'ga yozadi.
 */
export const initialData: PortfolioDataBundle = {
  profile: {
    fullName: { uz: 'Muhammadrizo Rustamov', en: 'Muhammadrizo Rustamov' },
    headline: {
      uz: "Akademik yo'nalish • Kompyuter Ilmi",
      en: 'Academic Focus • Computer Science',
    },
    location: { uz: "Andijon, O'zbekiston", en: 'Andijan, Uzbekistan' },
    avatarUrl: '',
    shortBio: {
      uz: "Men Muhammadrizo Rustamov — texnologiya, informatika, psixologiya va ilm-fanga qiziquvchi izlanuvchan o'quvchiman. Analitik fikrlash, murakkab masalalarni tahlil qilish va turli sohalar o'rtasidagi bog'liqlikni anglashni yaxshi ko'raman. Men uchun o'rganish shunchaki bilim egallash emas, balki dunyoni chuqurroq tushunish va yangi imkoniyatlarni kashf etish jarayonidir.",
      en: 'I am Muhammadrizo Rustamov, a curious and ambitious student with interests in technology, computer science, psychology, and scientific exploration. I enjoy analytical thinking, examining complex problems, and discovering connections between different fields of knowledge. To me, learning is not merely about acquiring information, but about understanding the world more deeply and exploring new possibilities.',
    },
    fullBiography: {
      uz: "Mening qiziqishlarim turli fanlar va intellektual yo'nalishlarni qamrab oladi. Ayniqsa, texnologiyalarning ishlash tamoyillari, inson tafakkuri va murakkab tizimlarning qanday ishlashini o'rganish meni doimo qiziqtirib kelgan.\n\nDasturlash va informatika asosiy qiziqishlarimdan hisoblanadi. Python va C++ tillari, algoritmlar, muammolarni yechish, web dasturlash hamda kiberxavfsizlik bo'yicha bilimlarimni rivojlantirishga intilaman.\n\nShu bilan birga, psixologiya, falsafa, astronomiya va inson xulq-atvorini o'rganish ham intellektual qiziqishlarimning muhim qismini tashkil etadi. Ingliz tilini bilish esa xalqaro bilim manbalaridan foydalanish va turli madaniyat hamda qarashlarni o'rganish imkonini beradi.\n\nMen turli sohalardagi bilimlarni birlashtirish, mustaqil izlanish va yangi g'oyalarni o'rganish orqali dunyoqarashimni kengaytirishga harakat qilaman.",
      en: 'My interests span a variety of academic and intellectual disciplines. I have always been fascinated by how technology works, how the human mind functions, and how complex systems operate.\n\nProgramming and computer science are among my primary interests. I am particularly keen on developing my knowledge of Python, C++, algorithms, problem-solving, web development, and cybersecurity.\n\nAt the same time, psychology, philosophy, astronomy, and human behaviour form an important part of my intellectual interests. My knowledge of English also allows me to access international resources and explore different cultures and perspectives.\n\nI strive to broaden my understanding of the world by connecting ideas across disciplines, pursuing independent learning, and exploring new concepts.',
    },
    academicJourney: {
      uz: "Mening akademik yo'lim doimiy izlanish, mustaqil ta'lim va bilimlarni amaliyotda qo'llashga bo'lgan intilish bilan shakllangan. Maktab ta'limi davomida ingliz tili, matematika va informatika fanlariga alohida e'tibor qaratdim.\n\nIngliz tilini o'rganish jarayonida xalqaro IELTS imtihonidan 7.5 ballga erishdim. Informatika sohasidagi bilimlarimni sinovdan o'tkazish va rivojlantirish davomida esa informatika olimpiadasida birinchi o'rinni egalladim.\n\nHozirda dasturlash, algoritmlar va ma'lumotlar tuzilmalari bo'yicha bilimlarimni chuqurlashtirish, Python va C++ tillarida amaliy masalalar yechish hamda web texnologiyalarini o'rganish ustida ishlayapman.\n\nMen akademik rivojlanishni faqat rasmiy ta'lim bilan cheklamayman. Mustaqil loyihalar, kitoblar, ilmiy manbalar va amaliy tajribalarni ham o'rganish jarayonining muhim qismi deb hisoblayman.",
      en: 'My academic journey has been shaped by continuous exploration, independent learning, and a commitment to applying knowledge in practice. Throughout my school education, I have paid particular attention to English, mathematics, and computer science.\n\nAs part of my English language development, I achieved an overall score of 7.5 in the IELTS examination. I also secured first place in an Informatics Olympiad, which provided an opportunity to demonstrate and further develop my problem-solving abilities.\n\nCurrently, I am focusing on strengthening my understanding of programming, algorithms, and data structures, solving practical problems using Python and C++, and exploring modern web technologies.\n\nI do not limit academic development to formal education alone. Independent projects, books, scientific resources, and practical experience are equally important parts of my learning process.',
    },
    personalPhilosophy: {
      uz: "Men intizom, tanqidiy fikrlash va uzluksiz o'rganishni hayotimdagi muhim tamoyillar deb bilaman. Har qanday masalaga shoshilinch xulosa bilan yondashishdan ko'ra, avval kuzatish, savol berish, tahlil qilish va dalillarga asoslangan qaror chiqarishni afzal ko'raman.\n\nMen uchun bilim — bu shunchaki ma'lumotlar yig'indisi emas, balki ularning mohiyatini tushunish, turli g'oyalar o'rtasidagi bog'liqlikni anglash va olingan bilimlarni hayotda qo'llay olishdir.\n\nXatolar va qiyinchiliklarni rivojlanish jarayonining tabiiy qismi deb hisoblayman. Mening asosiy qarashim — har kuni o'z ustimda ishlash, fikrlash doiramni kengaytirish va o'rganishdan hech qachon to'xtamaslik.",
      en: 'I consider discipline, critical thinking, and continuous learning to be essential principles in life. Rather than rushing to conclusions, I prefer to observe, question, analyze, and make decisions based on evidence and reason.\n\nTo me, knowledge is more than a collection of information. It is about understanding underlying principles, recognizing connections between ideas, and applying what one learns to real-life situations.\n\nI view mistakes and challenges as natural parts of personal growth. My guiding philosophy is to keep improving, broaden my intellectual horizons, and never stop learning.',
    },
    futureAmbitions: {
      uz: "Kelajakdagi asosiy maqsadim — nufuzli xalqaro universitetda tahsil olib, Computer Science sohasida chuqur bilim va mustahkam akademik poydevor shakllantirish. Ayniqsa, sun'iy intellekt, algoritmlar va kiberxavfsizlik kabi yo'nalishlarda izlanish olib borish hamda zamonaviy texnologiyalarni chuqur o'rganishni istayman.\n\nShuningdek, xalqaro akademik muhitda tajriba orttirish, ilmiy tadqiqotlarda qatnashish va o'z bilimlarimni real muammolarni hal qilishga yo'naltirishni maqsad qilganman.\n\nUzoq muddatli istiqbolda innovatsion loyihalar yaratish, texnologik rivojlanishga hissa qo'shish va bilimlarim orqali jamiyat uchun foydali yechimlar ishlab chiqishni istayman.",
      en: 'My primary ambition is to pursue higher education at a prestigious international university and establish a strong academic foundation in Computer Science. I am particularly interested in exploring artificial intelligence, algorithms, and cybersecurity while developing a deeper understanding of emerging technologies.\n\nI also aspire to gain experience in an international academic environment, participate in research initiatives, and apply my knowledge to solving real-world challenges.\n\nIn the long term, I hope to develop innovative projects, contribute to technological advancement, and create meaningful solutions that benefit society.',
    },
    keyFacts: [
      { id: 'fact-ielts', value: '7.5', label: { uz: 'IELTS Academic', en: 'IELTS Academic' } },
      {
        id: 'fact-olympiads',
        value: '6×',
        label: { uz: "Olimpiadalarda 1-o'rin", en: 'Olympiad first places' },
      },
      { id: 'fact-gpa', value: '4.96', label: { uz: "O'rtacha baho (GPA)", en: 'GPA' } },
    ],
    featuredHighlights: [
      {
        id: 'hl-1',
        label: { uz: "Asosiy yo'nalish", en: 'Primary Focus' },
        value: { uz: 'Kompyuter Ilmi', en: 'Computer Science' },
      },
      {
        id: 'hl-2',
        label: { uz: 'Akademik bosqich', en: 'Academic Stage' },
        value: { uz: '13-maktab, Andijon', en: 'School 13, Andijan' },
      },
      {
        id: 'hl-3',
        label: { uz: 'Ilmiy qiziqish', en: 'Research Interest' },
        value: {
          uz: "Algoritmlar, Sun'iy intellekt va Kiberxavfsizlik",
          en: 'Algorithms, AI & Cybersecurity',
        },
      },
    ],
  },

  education: [
    {
      id: 'edu-1',
      order: 1,
      isPublished: true,
      institution: { uz: '13-maktab', en: 'School 13' },
      degreeOrProgram: { uz: "Umumiy o'rta ta'lim", en: 'General Secondary School' },
      fieldOfStudy: { uz: 'Kompyuter Ilmi', en: 'Computer Science' },
      location: { uz: "Andijon, O'zbekiston", en: 'Andijan, Uzbekistan' },
      startDate: '2016',
      endDate: '2026',
      isCurrent: true,
      gradeOrGpa: '4.96',
      description: { uz: 'Hali jarayonda', en: 'Still in progress' },
      milestones: [],
    },
  ],

  projects: [
    {
      id: 'project-reading-tracker',
      order: 1,
      isPublished: true,
      title: { uz: 'Reading Tracker', en: 'Reading Tracker' },
      summary: {
        uz: "Bu web sayt kitob o'qishni yoqtiradigan o'quvchilar uchun juda foydali",
        en: 'A web app for people who love reading',
      },
      description: {
        uz: "Siz bu saytda o'qigan kitoblaringizni saqlashingiz, kitob o'qishga qancha vaqt sarflayotganingizni ko'rishingiz va darajangizni oshirishingiz mumkin.",
        en: 'Save the books you read, track how much time you spend reading, and level up as you go.',
      },
      category: 'Software Engineering',
      technologies: ['React', 'JavaScript', 'CSS'],
      githubUrl: 'https://github.com/rustamovmuhammadrizo21-maker/Reading-Tracker',
      liveDemoUrl: 'https://reading-tracker-d387c.web.app',
      thumbnailUrl: '',
      featured: true,
    },
  ],

  achievements: [
    {
      id: 'ach-informatics-olympiad',
      order: 1,
      isPublished: true,
      title: { uz: 'Informatika fanidan asosiy olimpiada', en: 'Main Informatics Olympiad' },
      issuerOrEvent: { uz: "Xalq ta'limi vazirligi", en: 'Ministry of Education' },
      category: 'Olympiad',
      date: '2025',
      distinction: { uz: "Birinchi o'rin", en: 'First Place' },
      description: { uz: 'Ikkinchi bosqich', en: 'Second stage' },
    },
  ],

  skills: [
    {
      id: 'skill-python',
      order: 1,
      isPublished: true,
      name: { uz: 'Python', en: 'Python' },
      category: 'Programming Languages',
      proficiencyLabel: { uz: "O'rta", en: 'Intermediate' },
    },
    {
      id: 'skill-git-firebase',
      order: 2,
      isPublished: true,
      name: { uz: 'Git & Firebase', en: 'Git & Firebase' },
      category: 'Frameworks & Tools',
      proficiencyLabel: { uz: "Boshlang'ich", en: 'Beginner' },
    },
    {
      id: 'skill-algorithms',
      order: 3,
      isPublished: true,
      name: { uz: "Algoritmlar va ma'lumotlar tuzilmasi", en: 'Algorithms & Data Structures' },
      category: 'Technical Competencies',
      proficiencyLabel: { uz: 'Yaxshi', en: 'Upper-Intermediate' },
    },
    {
      id: 'skill-research',
      order: 4,
      isPublished: true,
      name: { uz: 'Ilmiy tadqiqot va akademik yozuv', en: 'Academic Research & Technical Writing' },
      category: 'Academic Skills',
      proficiencyLabel: { uz: 'Yuqori', en: 'Advanced' },
    },
    {
      id: 'skill-uzbek',
      order: 5,
      isPublished: true,
      name: { uz: "O'zbek tili", en: 'Uzbek' },
      category: 'Language Proficiency',
      proficiencyLabel: { uz: 'Ona tili', en: 'Native' },
    },
    {
      id: 'skill-english',
      order: 6,
      isPublished: true,
      name: { uz: 'Ingliz tili', en: 'English' },
      category: 'Language Proficiency',
      proficiencyLabel: { uz: 'Yuqori (IELTS 7.5)', en: 'Advanced (IELTS 7.5)' },
    },
  ],

  certificates: [],

  interests: [
    {
      id: 'int-cs',
      order: 1,
      isPublished: true,
      title: { uz: 'Kompyuter fanlari', en: 'Computer Science' },
      iconName: 'Cpu',
      summary: {
        uz: "Masalani tez va to'g'ri yechadigan algoritm yozishni, dastur ichida aslida nima bo'layotganini tushunishni yoqtiraman.",
        en: 'I like writing algorithms that solve a problem quickly and correctly, and understanding what actually happens inside a program.',
      },
      focusTopics: [
        { uz: 'Algoritmlar', en: 'Algorithms' },
        { uz: "Ma'lumotlar tuzilmasi", en: 'Data Structures' },
        { uz: 'Tizim dizayni', en: 'Systems Design' },
      ],
    },
    {
      id: 'int-ml',
      order: 2,
      isPublished: true,
      title: { uz: "Sun'iy intellekt (Machine Learning)", en: 'Machine Learning' },
      iconName: 'Brain',
      summary: {
        uz: "Kompyuter ma'lumotlardan qanday o'rganishini tushunmoqchiman — LERAI sun'iy intellekt olimpiadasi ham aynan shu mavzuda edi.",
        en: 'I want to understand how computers learn from data — the LERAI AI olympiad was about exactly this.',
      },
      focusTopics: [
        { uz: 'Neyron tarmoqlar', en: 'Neural Networks' },
        { uz: 'Statistik modellar', en: 'Statistical Modeling' },
      ],
    },
    {
      id: 'int-cyber',
      order: 3,
      isPublished: true,
      title: { uz: 'Kiberxavfsizlik', en: 'Cybersecurity' },
      iconName: 'Shield',
      summary: {
        uz: "Ma'lumotlar qanday himoyalanishi va shifrlash qanday ishlashi menga qiziq.",
        en: 'I am curious how data is protected and how encryption works.',
      },
      focusTopics: [
        { uz: 'Kriptografiya', en: 'Cryptography' },
        { uz: 'Tizim xavfsizligi', en: 'System Security' },
      ],
    },
    {
      id: 'int-math',
      order: 4,
      isPublished: true,
      title: { uz: 'Matematika', en: 'Mathematics' },
      iconName: 'Sigma',
      summary: {
        uz: "Dasturlashdagi ko'p masalalar matematikaga tayanadi, shuning uchun kombinatorika, ehtimollar va isbotlar bilan shug'ullanishni yoqtiraman.",
        en: 'Many programming problems rest on maths, so I enjoy combinatorics, probability and proofs.',
      },
      focusTopics: [
        { uz: 'Diskret matematika', en: 'Discrete Math' },
        { uz: 'Ehtimollar nazariyasi', en: 'Probability' },
      ],
    },
    {
      id: 'int-psych',
      order: 5,
      isPublished: true,
      title: { uz: 'Psixologiya', en: 'Psychology' },
      iconName: 'BookOpen',
      summary: {
        uz: "Odamlar qanday o'rganishi va qaror qabul qilishi menga qiziq — bu o'z o'qishimni yaxshiroq tashkil qilishga yordam beradi.",
        en: 'I am interested in how people learn and make decisions — it helps me organise my own studying better.',
      },
      focusTopics: [
        { uz: 'Kognitiv fanlar', en: 'Cognitive Science' },
        { uz: "O'rganish psixologiyasi", en: 'Learning Psychology' },
      ],
    },
    {
      id: 'int-astro',
      order: 6,
      isPublished: true,
      title: { uz: 'Astronomiya', en: 'Astronomy' },
      iconName: 'Telescope',
      summary: {
        uz: "Koinot qanday tuzilgani haqida o'qishni va kuzatishni yoqtiraman.",
        en: 'I enjoy reading about and observing how the universe is structured.',
      },
      focusTopics: [
        { uz: 'Astrofizika', en: 'Astrophysics' },
        { uz: 'Kosmologiya', en: 'Cosmology' },
      ],
    },
    {
      id: 'int-languages',
      order: 7,
      isPublished: true,
      title: { uz: "Xorijiy tillarni o'rganish", en: 'Learning Foreign Languages' },
      iconName: 'Languages',
      summary: {
        uz: "Xorijiy tillarni o'rganishga katta qiziqishim bor, ayniqsa ingliz, fransuz va italyan tillariga.",
        en: 'I have a strong interest in learning foreign languages, especially English, French and Italian.',
      },
      focusTopics: [
        { uz: 'Ingliz tili', en: 'English' },
        { uz: 'Fransuz tili', en: 'French' },
        { uz: 'Italyan tili', en: 'Italian' },
      ],
    },
    {
      id: 'int-research',
      order: 8,
      isPublished: true,
      title: { uz: 'Tadqiqot qilish', en: 'Researching' },
      iconName: 'Search',
      summary: {
        uz: "Tadqiqot qilishga juda qiziqaman: bilmagan narsam haqida eshitsam, darhol uni o'rganishga harakat qilaman.",
        en: "I love researching: whenever I hear about something I don't know, I immediately start learning about it.",
      },
      focusTopics: [],
    },
  ],

  socialLinks: [
    {
      id: 'soc-github',
      order: 1,
      isPublished: true,
      platform: 'GitHub',
      label: { uz: 'GitHub profili', en: 'GitHub Profile' },
      displayHandle: 'rustamovmuhammadrizo21-maker',
      url: 'https://github.com/rustamovmuhammadrizo21-maker',
    },
    {
      id: 'soc-linkedin',
      order: 2,
      isPublished: false,
      platform: 'LinkedIn',
      label: { uz: 'LinkedIn profili', en: 'LinkedIn Profile' },
      displayHandle: 'linkedin.com/in/your-profile',
      url: 'https://www.linkedin.com/in/your-profile',
    },
    {
      id: 'soc-telegram',
      order: 3,
      isPublished: true,
      platform: 'Telegram',
      label: { uz: 'Telegram profili', en: 'Telegram Profile' },
      displayHandle: '@Muhammadrizo_Rustamov',
      url: 'https://t.me/Muhammadrizo_Rustamov',
    },
    {
      id: 'soc-email',
      order: 4,
      isPublished: true,
      platform: 'Email',
      label: { uz: 'Elektron pochta', en: 'Email Address' },
      displayHandle: 'rustamovmuhammadrizo21@gmail.com',
      url: 'mailto:rustamovmuhammadrizo21@gmail.com',
    },
    {
      id: 'soc-instagram',
      order: 5,
      isPublished: true,
      platform: 'Instagram',
      label: { uz: 'Instagram profili', en: 'Instagram Profile' },
      displayHandle: '@the_mukhammadrizo_',
      url: 'https://www.instagram.com/the_mukhammadrizo_',
    },
  ],

  gallery: [],
};
