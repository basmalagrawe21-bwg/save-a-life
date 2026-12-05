export type LanguageCode = 'ar' | 'eg' | 'kw' | 'en' | 'fr'

export interface LanguageOption {
  code: LanguageCode
  label: string
  flag: string
  dir: 'rtl' | 'ltr'
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ar', label: 'العربية الفصحى', flag: '🇸🇦', dir: 'rtl' },
  { code: 'eg', label: 'اللهجة المصرية', flag: '🇪🇬', dir: 'rtl' },
  { code: 'kw', label: 'اللهجة الكويتية', flag: '🇰🇼', dir: 'rtl' },
  { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', dir: 'ltr' },
]

export interface CompanionCharacter {
  id: string
  name: string
  emoji: string
  role: string
  imageUrl?: string
}

export interface NatureScene {
  id: string
  title: string
  subtitle: string
  imageUrl: string
  soundType: 'rain' | 'ocean' | 'forest' | 'brown' | 'stream'
}

export interface ContentSection {
  id: string
  category: 'balance' | 'panic' | 'sleep' | 'custom'
  badge: string
  title: string
  description: string
  steps: string[]
}

export interface SiteContentData {
  heroTitle: string
  heroSubtitle: string
  companionWelcome: string
  safetyTitle: string
  safetyText: string
  characters: CompanionCharacter[]
  randomPhrases: string[]
  natureScenes: NatureScene[]
  sections: ContentSection[]
}

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  heroTitle: 'إنقاذ حياة | Saving a Life',
  heroSubtitle: 'مساحة أمان وهدوء لقلبك — تنفّس، طمأنينة، ورفيق يسمعك.',
  companionWelcome:
    'أهلاً بكِ في مساحتكِ الآمنة. أنا هنا بجانبكِ الآن، تنفّسي بهدوء... كل شيء سيمر بسلام.',
  safetyTitle: '🛡️ حقيبة الأمان والنجاة الفورية',
  safetyText:
    'أنتِ في أمان الآن. هذه الموجة مؤقتة وستهدأ خلال دقائق قليلة. ركّزي على أنفاسكِ وعلى المكان الآمن من حولكِ.',
  characters: [
    { id: 'lotus', name: 'زهرة السكينة', emoji: '🪷', role: 'رفيقة الهدوء والتنفس' },
    { id: 'crescent', name: 'نور الهلال', emoji: '🌙', role: 'مرافق الطمأنينة الليلية' },
    { id: 'dove', name: 'حمامة السلام', emoji: '🕊️', role: 'دعم لحظات القلق' },
    { id: 'cloud', name: 'غيمة الأمان', emoji: '☁️', role: 'احتواء المشاعر' },
  ],
  randomPhrases: [
    'أنتِ أقوى مما تتخيلين، وهذه اللحظة الصعبة ستمر بسلام.',
    'خذي نفساً عميقاً لمدة أربع ثواني، وأخرجيه ببطء... أنتِ بأمان.',
    'لا بأس أن تتعبي قليلاً، المهم أنكِ ما زلتِ هنا وتستحقين الطمأنينة.',
    'قلبكِ يستحق الراحة واللطف، كوني رحيمة بنفسكِ اليوم.',
    'كل خطوة صغيرة نحو الهدوء هي انتصار حقيقي لروحكِ.',
  ],
  natureScenes: [
    {
      id: 'forest',
      title: '🌲 غابة الصنوبر الهادئة',
      subtitle: 'نسيم عليل وأشجار خضراء تبعث السكينة',
      imageUrl: 'https://unsplash.com',
      soundType: 'forest',
    },
    {
      id: 'ocean',
      title: '🌊 شاطئ الأمواج الدافئة',
      subtitle: 'إيقاع الموج المنتظم لتهدئة نبضات القلب',
      imageUrl: 'https://unsplash.com',
      soundType: 'ocean',
    },
    {
      id: 'rain',
      title: '🌧️ مطر ناعم على النافذة',
      subtitle: 'قطرات المطر تغسل التوتر وتمنح الدفء',
      imageUrl: 'https://unsplash.com',
      soundType: 'rain',
    },
  ],
  sections: [
    {
      id: 'stop',
      category: 'balance',
      badge: 'مهارة STOP',
      title: 'توقّف والتقط أنفاسك',
      description: 'أداة سريعة لإيقاف دوامة الأفكار المقلقة واستعادة السيطرة.',
      steps: [
        'S - توقّف تماماً عما تفعله للحظة.',
        'T - خذ نفساً عميقاً لمدة أربع ثواني ثم أخرجه ببطء.',
        'O - لاحظ ما تشعر به في جسدك دون حكم.',
        'P - أكمل يومك بهدوء وخطوة واحدة فقط.',
      ],
    },
    {
      id: 'tipp',
      category: 'balance',
      badge: 'مهارة TIPP',
      title: 'تهدئة الجسد الفورية',
      description: 'تغيير كيمياء التوتر في الجسم خلال ثواني معدودة.',
      steps: [
        'اغسل وجهك بماء بارد لتنشيط العصب الحائر وتهدئة النبض.',
        'قم بحركة بدنية خفيفة لتفريغ طاقة التوتر.',
        'اجعل الزفير أطول من الشهيق لست ثواني متواصلة.',
      ],
    },
    {
      id: 'aware',
      category: 'panic',
      badge: 'بروتوكول AWARE',
      title: 'التعامل مع نوبة الهلع',
      description: 'نوبة الهلع غير خطيرة وتصل لذروتها ثم تنخفض تدريجياً.',
      steps: [
        'تقبّل وجود الشعور ولا تحاربه.',
        'راقب تنفسك وعدّ أربع ثواني للشهيق وست ثواني للزفير.',
        'ذكّر نفسك: هذا مجرد إنذار كاذب من الجسم وسينتهي قريباً.',
      ],
    },
    {
      id: 'sleep-routine',
      category: 'sleep',
      badge: 'سكينة الليل',
      title: 'التحضير لنوم عميق وآمن',
      description: 'إرخاء العضلات وتصفية الذهن قبل النوم.',
      steps: [
        'أرخِ عضلات الكتفين والفك تماماً.',
        'اكتب ما يشغل بالك في دفتر الامتنان أو التفريغ لتتركه خارج السرير.',
        'استمع لصوت المطر الهادئ مع تنفس بطيء.',
      ],
    },
  ],
}

export const STORAGE_KEY_CONTENT = 'saving_a_life_site_content_v1'
