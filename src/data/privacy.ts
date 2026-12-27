// Политика конфиденциальности: /privacy. Импортировать только в getStaticProps, чтобы тексты не попадали в общий бандл.
// Меняются сервисы или форма — обновить тексты на всех языках и дату.
export const PRIVACY_UPDATED = '2026-12-27';

export interface Privacy {
  title: string;
  description: string;
  updated: string;
  resetCookies: string;
  sections: { title: string; text: string[] }[];
}

export const PRIVACY: Record<string, Privacy> = {
  ru: {
    title: 'Политика конфиденциальности',
    description: 'Какие данные собирает сайт Bangert Studio, зачем они нужны, каким сервисам передаются и как отозвать согласие или удалить свои данные.',
    updated: 'Обновлено',
    resetCookies: 'Изменить выбор по cookie',
    sections: [
      { title: 'Кто обрабатывает данные', text: ['ТОО «BANGERT STUDIO», Республика Казахстан, г. Алматы, ул. Космонавтов, д. 12 А. По вопросам о данных пишите на alexganbert@gmail.com.'] },
      { title: 'Какие данные мы получаем', text: ['Из формы заявки: имя, телефон или другой контакт, описание задачи и файл, если вы его приложили.', 'Из калькулятора: описание проекта и приложенный файл.', 'Если вы приняли cookie: сведения о посещении, например просмотренные страницы, клики, движения мыши, тип устройства, браузер и IP-адрес.'] },
      { title: 'Зачем они нужны', text: ['Чтобы ответить на заявку, оценить проект и подготовить договор.', 'Чтобы понимать, как пользуются сайтом, и улучшать его.', 'Мы не продаём данные и не используем их для рассылок без вашего согласия.'] },
      { title: 'Кому мы их передаём', text: ['Telegram: через него заявки, описания из калькулятора и файлы приходят команде студии.', 'OpenAI: обрабатывает описание и файл из калькулятора, чтобы подобрать функции и посчитать оценку.', 'Яндекс Метрика: статистика посещений и запись действий на сайте, только если вы приняли cookie.', 'Vercel: хостинг сайта.', 'Серверы этих сервисов могут находиться за пределами Казахстана. Не указывайте в описании и файлах пароли, данные карт, документы и сведения о других людях.'] },
      { title: 'Cookie и память браузера', text: ['Аналитика включается только после кнопки «Принять». Если отказаться, сайт работает так же.', 'Без согласия в памяти браузера хранятся только настройки сайта, например тема и ваш выбор по cookie.', 'Изменить решение можно кнопкой внизу этой страницы.'] },
      { title: 'Сколько мы храним данные', text: ['Не дольше, чем нужно для ответа на заявку и работы над проектом, если закон не требует иного. По вашей просьбе удалим раньше.'] },
      { title: 'Ваши права', text: ['Вы можете узнать, какие данные о вас у нас есть, исправить их, отозвать согласие или попросить удалить. Для этого напишите на alexganbert@gmail.com.', 'Мы обрабатываем данные по Закону Республики Казахстан «О персональных данных и их защите».'] },
    ],
  },
  en: {
    title: 'Privacy policy',
    description: 'What data the Bangert Studio website collects, why we need it, which services receive it, and how to withdraw consent or have your data deleted.',
    updated: 'Updated',
    resetCookies: 'Change cookie choice',
    sections: [
      { title: 'Who processes the data', text: ['BANGERT STUDIO LLP, 12A Kosmonavtov St., Almaty, Republic of Kazakhstan. For questions about your data, write to alexganbert@gmail.com.'] },
      { title: 'What data we receive', text: ['From the request form: your name, phone number or other contact, the task description and a file if you attach one.', 'From the calculator: the project description and the attached file.', 'If you accept cookies: visit data such as pages viewed, clicks, mouse movements, device type, browser and IP address.'] },
      { title: 'Why we need it', text: ['To answer your request, estimate the project and prepare a contract.', 'To understand how the website is used and improve it.', 'We do not sell data or use it for mailings without your consent.'] },
      { title: 'Who we share it with', text: ['Telegram: delivers requests, calculator descriptions and files to the studio team.', 'OpenAI: processes the description and file from the calculator to select features and produce an estimate.', 'Yandex Metrica: visit statistics and session recording, only if you accept cookies.', 'Vercel: website hosting.', 'These services may use servers outside Kazakhstan. Please do not include passwords, card details, identity documents or information about other people in descriptions and files.'] },
      { title: 'Cookies and browser storage', text: ['Analytics turns on only after you press “Accept”. If you decline, the website works the same way.', 'Without consent, browser storage holds only website settings such as the theme and your cookie choice.', 'You can change your decision with the button at the bottom of this page.'] },
      { title: 'How long we keep data', text: ['No longer than needed to answer your request and work on the project, unless the law requires otherwise. We will delete it earlier if you ask.'] },
      { title: 'Your rights', text: ['You can ask what data we hold about you, correct it, withdraw your consent or request deletion. Write to alexganbert@gmail.com.', 'We process data under the Law of the Republic of Kazakhstan “On Personal Data and Their Protection”.'] },
    ],
  },
  kk: {
    title: 'Құпиялық саясаты',
    description: 'Bangert Studio сайты қандай деректерді жинайды, олар не үшін керек, қай сервистерге беріледі және келісімді қалай кері қайтарып, деректерді жоюға болады.',
    updated: 'Жаңартылды',
    resetCookies: 'Cookie таңдауын өзгерту',
    sections: [
      { title: 'Деректерді кім өңдейді', text: ['«BANGERT STUDIO» ЖШС, Қазақстан Республикасы, Алматы қ., Космонавтов к-сі, 12 А. Деректер туралы сұрақтар бойынша alexganbert@gmail.com поштасына жазыңыз.'] },
      { title: 'Қандай деректерді аламыз', text: ['Өтінім формасынан: аты, телефон немесе басқа байланыс, тапсырма сипаттамасы және тіркелген файл.', 'Калькулятордан: жоба сипаттамасы және тіркелген файл.', 'Cookie қабылдасаңыз: сайтқа кіру туралы мәліметтер, мысалы қаралған беттер, басулар, тінтуір қозғалысы, құрылғы түрі, браузер және IP-мекенжай.'] },
      { title: 'Олар не үшін керек', text: ['Өтінімге жауап беру, жобаны бағалау және шарт дайындау үшін.', 'Сайттың қалай қолданылатынын түсініп, оны жақсарту үшін.', 'Біз деректерді сатпаймыз және келісіміңізсіз хабарлама таратуға қолданбаймыз.'] },
      { title: 'Кімге береміз', text: ['Telegram: өтінімдер, калькулятордағы сипаттамалар мен файлдар студия командасына осы арқылы келеді.', 'OpenAI: функцияларды таңдап, бағаны есептеу үшін калькулятордағы сипаттама мен файлды өңдейді.', 'Яндекс Метрика: кіру статистикасы және сайттағы әрекеттерді жазу, тек cookie қабылдасаңыз.', 'Vercel: сайт хостингі.', 'Бұл сервистердің серверлері Қазақстаннан тыс жерде болуы мүмкін. Сипаттама мен файлдарда құпиясөздерді, карта деректерін, құжаттарды және басқа адамдар туралы мәліметтерді көрсетпеңіз.'] },
      { title: 'Cookie және браузер жады', text: ['Аналитика «Қабылдау» түймесінен кейін ғана қосылады. Бас тартсаңыз, сайт дәл солай жұмыс істейді.', 'Келісімсіз браузер жадында тек сайт баптаулары сақталады, мысалы тақырып түсі және cookie бойынша таңдауыңыз.', 'Шешіміңізді осы беттің төменгі жағындағы түймемен өзгерте аласыз.'] },
      { title: 'Деректерді қанша сақтаймыз', text: ['Заңда басқаша талап етілмесе, өтінімге жауап беруге және жобамен жұмыс істеуге қажетті мерзімнен артық емес. Өтінішіңіз бойынша ертерек жоямыз.'] },
      { title: 'Сіздің құқықтарыңыз', text: ['Бізде сіз туралы қандай деректер бар екенін білуге, оларды түзетуге, келісімді кері қайтаруға немесе жоюды сұрауға болады. Ол үшін alexganbert@gmail.com поштасына жазыңыз.', 'Деректерді Қазақстан Республикасының «Дербес деректер және оларды қорғау туралы» Заңына сәйкес өңдейміз.'] },
    ],
  },
};
