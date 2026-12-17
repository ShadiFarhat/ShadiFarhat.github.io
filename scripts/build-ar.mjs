// Builds ar/index.html (the Arabic, right-to-left page) from index.html.
//
//   node scripts/build-ar.mjs
//
// index.html stays the only page you edit by hand. This script copies it,
// points every asset one folder up, switches the page to Arabic + RTL, and
// swaps each English text for its Arabic one from the list below.
// If an English text is no longer found (because index.html changed), it
// stops with an error naming it, so the Arabic page never silently drifts.
// It also lists any English sentence left on the page.
// Project modal text lives in js/i18n-ar.js.
//
// Writing rule for the Arabic: write it the way an Arabic speaker would say
// it, not word for word from the English. Job titles (IT Manager, Full Stack
// Developer, AI Engineer...) and tech names stay in English.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let html = readFileSync(join(root, 'index.html'), 'utf8');

const missing = [];
function swap(en, ar) {
    if (!html.includes(en)) { missing.push(en); return; }
    html = html.split(en).join(ar);
}

// ---- 1. Page setup: language, direction, paths, fonts, scripts ----------
swap('<html lang="en">', '<html lang="ar" dir="rtl" data-base="../">');
html = html.replace(/(src|href)="(assets|css|js)\//g, '$1="../$2/');
swap('href="favicon.svg"', 'href="../favicon.svg"');
swap('<link rel="canonical" href="https://shadifarhat.github.io/">',
     '<link rel="canonical" href="https://shadifarhat.github.io/ar/">');
swap('<link rel="stylesheet" href="../css/main.css">',
     '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" rel="stylesheet">\n' +
     '    <link rel="stylesheet" href="../css/main.css">');
swap('<script src="../js/main.js"></script>',
     '<script src="../js/i18n-ar.js"></script>\n    <script src="../js/main.js"></script>');
swap('<a href="ar/" class="pill-lang" lang="ar" hreflang="ar" aria-label="النسخة العربية">عربي</a>',
     '<a href="../" class="pill-lang" lang="en" hreflang="en" aria-label="English version">EN</a>');

// ---- 2. Text: [English, Arabic] ------------------------------------------
const T = [
    // head
    ['<title>Shadi Farhat · Senior Full Stack Developer</title>', '<title>شادي فرحات · Senior Full Stack Developer</title>'],
    ['content="Shadi Farhat, full stack developer, designer and AI engineer in Beirut. Web platforms, brand identity, bilingual English and Arabic websites, and AI automation."',
     'content="شادي فرحات، Full Stack Developer ومصمّم من بيروت. مواقع ومنصات ويب، هويات بصرية، مواقع بالعربية والإنجليزية، وحلول بالذكاء الاصطناعي."'],

    // splash + hero
    ['</span> THIS IS ME', '</span> أهلًا، أنا'],
    ['<div class="splash-name">Shadi<br>Farhat<span class="text-accent">.</span></div>', '<div class="splash-name">شادي<br>فرحات<span class="text-accent">.</span></div>'],
    ['Loading the experience…', 'لحظات…'],
    ['alt="Shadi Farhat"', 'alt="شادي فرحات"'],
    ['<span class="hero-name-line">Shadi</span>', '<span class="hero-name-line">شادي</span>'],
    ['<span class="hero-name-line">Farhat<span class="text-accent">.</span></span>', '<span class="hero-name-line">فرحات<span class="text-accent">.</span></span>'],

    // project window
    ['aria-label="Project preview"', 'aria-label="تفاصيل المشروع"'],
    ['aria-label="Close preview"', 'aria-label="إغلاق"'],
    ['aria-label="Previous image"', 'aria-label="الصورة السابقة"'],
    ['aria-label="Next image"', 'aria-label="الصورة التالية"'],
    ['View live', 'زيارة الموقع'],

    // nav + side rail
    ['<a href="#hero" class="pill-brand">Shadi Farhat<span class="text-accent">.</span></a>', '<a href="#hero" class="pill-brand">شادي فرحات<span class="text-accent">.</span></a>'],
    ['>About</a>', '>عنّي</a>'],
    ['>Career</a>', '>خبرتي</a>'],
    ['>Experiments</a>', '>أبرز أعمالي</a>'],
    ['>Founder</a>', '>مشاريعي</a>'],
    ['>Work</a>', '>أعمال</a>'],
    ['>Tools</a>', '>أدواتي</a>'],
    [">LET'S TALK</a>", '>تواصل معي</a>'],
    ['aria-label="Quick contact"', 'aria-label="تواصل سريع"'],
    ['aria-label="Email"', 'aria-label="البريد الإلكتروني"'],
    ['<span>Email</span>', '<span>البريد</span>'],
    ['aria-label="Phone"', 'aria-label="الهاتف"'],
    ['<span>Phone</span>', '<span>الهاتف</span>'],
    ['<span class="nominee-text">Available</span>', '<span class="nominee-text">متاح</span>'],
    // Latin initials: keep the dot after them, not before, in a right-to-left line
    ['<span class="nominee-logo">SF<span', '<span class="nominee-logo" dir="ltr">SF<span'],

    // section labels
    ['</span> INTRO</span>', '</span> مقدّمة</span>'],
    ['</span> EXPERTISE</span>', '</span> ماذا أقدّم</span>'],
    ['</span> ABOUT</span>', '</span> عنّي</span>'],
    ['</span> CAREER</span>', '</span> خبرتي</span>'],
    ['</span> EXPERIMENTS</span>', '</span> أبرز أعمالي</span>'],
    ['</span> FOUNDER PROJECTS</span>', '</span> مشاريعي الخاصة</span>'],
    ['</span> SELECTED WORK</span>', '</span> أعمال مختارة</span>'],
    ['</span> 3D &amp; MOTION</span>', '</span> 3D وموشن</span>'],
    ['</span> TOOLSET</span>', '</span> أدواتي</span>'],
    ["</span> LET'S TALK</span>", '</span> تواصل معي</span>'],

    // intro (five lines that flip in one by one)
    ['I\'m a <span class="accent-phrase">creative developer</span>', 'مطوّر <span class="accent-phrase">بعين مصمّم،</span>'],
    ['who turns ideas into <span class="accent-phrase">digital reality.</span>', 'أحوّل الفكرة إلى <span class="accent-phrase">منتج يعمل.</span>'],
    ['<span class="accent-phrase">8 years</span> of design,', 'خبرة <span class="accent-phrase">8 سنوات</span> في التصميم'],
    ['<span class="accent-phrase">3 years</span> of development.', 'و<span class="accent-phrase">3 سنوات</span> في البرمجة،'],
    ['Across web, mobile, AI, and enterprise systems.', 'مواقع، تطبيقات، ذكاء اصطناعي وأنظمة شركات.'],
    ['>Years in design<', '>سنوات تصميم<'],
    ['>Years in development<', '>سنوات برمجة<'],
    ['>Projects shipped<', '>مشروع سلّمته<'],

    // expertise
    ['Areas of<br>Specialisation<span class="text-accent">.</span>', 'ما الذي<br>أتقنه<span class="text-accent">.</span>'],
    ['<span class="h-item-name">Web Development</span>', '<span class="h-item-name">تطوير المواقع</span>'],
    ['<span class="h-item-name">UI / UX Design</span>', '<span class="h-item-name">تصميم UI / UX</span>'],
    ['<span class="h-item-name">AI Engineering &amp; Automation</span>', '<span class="h-item-name">الذكاء الاصطناعي والأتمتة</span>'],
    ['<span class="h-item-name">3D Product Visualization</span>', '<span class="h-item-name">تصميم المنتجات بالـ 3D</span>'],
    ['<span class="h-item-name">Mobile App Development</span>', '<span class="h-item-name">تطبيقات الموبايل</span>'],
    ['<span class="h-item-name">Enterprise ERP Systems</span>', '<span class="h-item-name">أنظمة ERP للشركات</span>'],
    ['<span class="h-item-name">HR &amp; KPI Platforms</span>', '<span class="h-item-name">أنظمة HR ومؤشرات الأداء</span>'],
    ['<span class="h-item-name">E-Commerce Platforms</span>', '<span class="h-item-name">المتاجر الإلكترونية</span>'],
    ['<span class="h-item-name">Brand Identity &amp; Logos</span>', '<span class="h-item-name">الهويات البصرية والشعارات</span>'],
    ['<span class="h-item-name">Photorealistic 3D Renders</span>', '<span class="h-item-name">صور 3D واقعية</span>'],
    ['<span class="h-item-name">Animation &amp; Motion Design</span>', '<span class="h-item-name">موشن جرافيك وأنيميشن</span>'],
    ['<span class="h-item-name">Posters &amp; Print Design</span>', '<span class="h-item-name">بوسترات ومطبوعات</span>'],
    ['<span class="h-item-name">Database Architecture</span>', '<span class="h-item-name">تصميم قواعد البيانات</span>'],
    ['<span class="h-item-name">Digital Invitations</span>', '<span class="h-item-name">دعوات إلكترونية</span>'],

    // about
    ['alt="Shadi Farhat · portrait"', 'alt="صورة شادي فرحات"'],
    ['8+ years building products<br>across design, code,<br>and <span class="text-accent">applied AI.</span>',
     'أكثر من 8 سنوات<br>أصمّم وأبرمج،<br>واليوم <span class="text-accent">مع الذكاء الاصطناعي.</span>'],
    ['IT Manager, Full Stack Developer, and AI Engineer with <strong>8+ years</strong> across software development, systems administration, UI/UX design, and applied AI.',
     'IT Manager و Full Stack Developer و AI Engineer. عندي <strong>أكثر من 8 سنوات</strong> خبرة بين البرمجة وإدارة الأنظمة وتصميم UI/UX والذكاء الاصطناعي.'],
    ['Currently leading IT operations across <strong>30+ branches</strong> at <strong>Maliks Lebanon</strong> · one of the country\'s largest retail chains. Built enterprise systems from scratch: AI-powered HR platform, delivery tracking, warehouse management, and e-commerce.',
     'أدير اليوم كل ما يخصّ التقنية في <strong>Maliks Lebanon</strong>، من أكبر سلاسل البيع في لبنان، بـ<strong>أكثر من 30 فرعًا</strong>. بنيت أنظمتها من الصفر: منصة HR بالذكاء الاصطناعي، وتتبّع التوصيل، والمستودعات، والمتجر الإلكتروني.'],
    ['Specialized in integrating <strong>LLMs</strong>, prompt engineering, and <strong>RAG pipelines</strong> into real-world business workflows using <strong>OpenAI</strong> and <strong>Claude APIs</strong>.',
     'أكثر ما أعمل عليه: إدخال الذكاء الاصطناعي في الشغل اليومي للشركات، عبر <strong>LLMs</strong> و<strong>RAG</strong> وهندسة البرومبت، باستخدام <strong>OpenAI</strong> و<strong>Claude</strong>.'],
    ['<div class="cert-name">Maliks Pulse HR · Production</div>', '<div class="cert-name">Maliks Pulse HR · قيد الاستخدام</div>'],
    ['Full-stack + AI · OpenAI &amp; Claude integration · RAG pipelines<br>', 'Full Stack + AI · OpenAI و Claude · RAG<br>'],
    ['Built solo end-to-end · React · Laravel · Python', 'بنيته وحدي بالكامل · React · Laravel · Python'],
    ['Beirut, Lebanon · Available for remote work', 'بيروت، لبنان · متاح للعمل عن بُعد'],

    // career (job titles stay in English)
    ['Designer. Developer. IT&nbsp;Manager.<br>', 'مصمّم، ثم مطوّر، ثم IT&nbsp;Manager.<br>'],
    ['<span class="text-accent">One path. Three transformations.</span>', '<span class="text-accent">طريق واحد بثلاث محطات.</span>'],
    ['Maliks Lebanon · Books, Stationery &amp; Doculand · 30+ branches', 'Maliks Lebanon · كتب وقرطاسية و Doculand · أكثر من 30 فرعًا'],
    ['Lead all IT operations, infrastructure, and digital strategy company-wide. Built enterprise systems from scratch · Maliks Pulse HR, delivery tracking, warehouse, and e-commerce · while engineering AI-powered automation across departments.',
     'مسؤول عن التقنية والبنية التحتية والتحوّل الرقمي في الشركة كلها. بنيت من الصفر Maliks Pulse HR وتتبّع التوصيل والمستودعات والمتجر الإلكتروني، وأدخلت الأتمتة بالذكاء الاصطناعي إلى الأقسام.'],
    ['<span>Built <strong>Maliks Pulse HR</strong> · full HR platform with AI-powered reports &amp; KPI tracking</span>',
     '<span>بنيت <strong>Maliks Pulse HR</strong>، منصة HR كاملة بتقارير من الذكاء الاصطناعي ومتابعة لمؤشرات الأداء</span>'],
    ['<span>Engineered AI automation with <strong>OpenAI, Claude APIs, prompt engineering, RAG pipelines</strong></span>',
     '<span>أتمتة بالذكاء الاصطناعي عبر <strong>OpenAI و Claude و RAG</strong> وهندسة البرومبت</span>'],
    ['<span>Architected delivery tracking, warehouse system, and e-commerce serving <strong>30+ branches</strong></span>',
     '<span>صمّمت أنظمة التوصيل والمستودعات والمتجر الإلكتروني التي تخدم <strong>أكثر من 30 فرعًا</strong></span>'],
    ['<span>Manage IT budget, vendor relationships, and team training across <strong>all departments</strong></span>',
     '<span>أدير ميزانية التقنية والتعامل مع المورّدين وتدريب الموظفين في <strong>كل الأقسام</strong></span>'],
    ['2025 · Present<br><span>Current role</span>', '2025 · اليوم<br><span>منصبي الحالي</span>'],
    ['<span class="career-tag">Team Leadership</span>', '<span class="career-tag">إدارة فريق</span>'],
    ['Bridged graphic design leadership with full IT transformation. Built the company\'s website, e-commerce platform, and digital asset management system from scratch while leading the design department.',
     'كنت أدير قسم التصميم وأقود التحوّل التقني في الشركة في الوقت نفسه. بنيت الموقع والمتجر الإلكتروني ونظام أرشفة الملفات الرقمية (DAM) من الصفر.'],
    ['<span>Built and maintained <strong>company website, e-commerce platform, and DAM</strong> system</span>',
     '<span>بنيت وطوّرت <strong>موقع الشركة ومتجرها الإلكتروني ونظام DAM</strong></span>'],
    ['<span>Designed databases for <strong>inventory tracking and CRM</strong></span>',
     '<span>صمّمت قواعد البيانات <strong>للمخزون وإدارة العملاء (CRM)</strong></span>'],
    ['<span>Implemented workflow automation reducing manual processes across departments</span>',
     '<span>أتمتة سير العمل للتخفيف من الشغل اليدوي في الأقسام</span>'],
    ['<span>4 years</span>', '<span>4 سنوات</span>'],
    ['<span>2 years</span>', '<span>سنتان</span>'],
    ['<span>3 years</span>', '<span>3 سنوات</span>'],
    ['<span class="career-tag">E-Commerce</span>', '<span class="career-tag">متاجر إلكترونية</span>'],
    ['<span class="career-tag">Database Design</span>', '<span class="career-tag">قواعد بيانات</span>'],
    ['<span class="career-tag">Workflow Automation</span>', '<span class="career-tag">أتمتة العمل</span>'],
    ['Main graphic designer for 30+ branches · print, digital marketing, and UI/UX for the company\'s digital platforms. Started transitioning into full-stack web development through internal projects.',
     'المصمّم الأساسي لأكثر من 30 فرعًا: مطبوعات وتسويق رقمي وتصميم UI/UX لمنصات الشركة. ومن المشاريع الداخلية بدأت أدخل عالم البرمجة.'],
    ['<span class="career-tag">Print Design</span>', '<span class="career-tag">مطبوعات</span>'],
    ['<span class="career-tag">Digital Marketing</span>', '<span class="career-tag">تسويق رقمي</span>'],
    ['Euro Print · Beirut', 'Euro Print · بيروت'],
    ['Led a team of graphic designers while managing client relationships and sales. Designed print materials, marketing collateral, and branding for diverse clients. Started my web development career through client website projects.',
     'أدرت فريق تصميم وتولّيت العلاقة مع العملاء والمبيعات. صمّمت مطبوعات ومواد تسويقية وهويات بصرية لعملاء من مجالات مختلفة، ومن مواقع هؤلاء العملاء بدأت رحلتي مع تطوير الويب.'],
    ['<span class="career-tag">Team Lead</span>', '<span class="career-tag">إدارة فريق</span>'],
    ['<span class="career-tag">Branding</span>', '<span class="career-tag">هويات بصرية</span>'],
    ['<span class="career-tag">Sales</span>', '<span class="career-tag">مبيعات</span>'],

    // experiments
    ['From brief to browser · because real developers still build.', 'من الفكرة إلى الإطلاق، وكل سطر بيدي.'],
    ['Production systems I built solo, end-to-end. From AI-powered HR platforms to enterprise warehouse systems, e-commerce, and brand-driven landing pages. <strong>No outsourcing. No delays.</strong>',
     'أنظمة تعمل اليوم في شركات حقيقية، بنيتها وحدي من أولها إلى آخرها: من منصات HR بالذكاء الاصطناعي إلى أنظمة المستودعات والمتاجر الإلكترونية ومواقع الشركات. <strong>بلا وسيط، وبلا تأخير.</strong>'],
    ['Scroll to explore · six projects ↓', 'انزل لتشاهد · ستة مشاريع ↓'],
    ['Maliks Lebanon · Full-stack + AI', 'Maliks Lebanon · Full Stack + AI'],
    ['Complete HR platform with AI-powered reports, KPI tracking, vacations, and performance management. Built end-to-end with React, Laravel, and OpenAI integration.',
     'منصة HR متكاملة: تقارير يكتبها الذكاء الاصطناعي، ومؤشرات أداء، وإجازات، وتقييمات. بنيتها كاملة بـ React و Laravel مع OpenAI.'],
    ['<span class="vc-txt-chip accent">Live</span>', '<span class="vc-txt-chip accent">يعمل الآن</span>'],
    ['Maliks Lebanon · Cross-platform', 'Maliks Lebanon · iOS و Android'],
    ['Pulse Mobile App.', 'تطبيق Pulse.'],
    ['Native mobile companion to the Maliks Pulse HR platform · vacations, attendance, KPIs, and announcements in employees\' pockets across all 30+ branches.',
     'Maliks Pulse HR على الموبايل: الإجازات والحضور ومؤشرات الأداء والإعلانات في جيب كل موظف، في أكثر من 30 فرعًا.'],
    ['<span class="vc-txt-chip accent">Mobile</span>', '<span class="vc-txt-chip accent">موبايل</span>'],
    ['Maliks Lebanon · Mobile + Web', 'Maliks Lebanon · موبايل وويب'],
    ['Delivery Tracking.', 'تتبّع التوصيل.'],
    ['Real-time delivery tracking for Maliks shipments · driver app, dispatcher dashboard, and customer order tracking. Live GPS, route optimization, and proof-of-delivery photos.',
     'كل طلبية من Maliks تُتابَع لحظة بلحظة: تطبيق للسائق، ولوحة للمنسّق، وصفحة يتابع منها الزبون طلبه. GPS مباشر، وأقصر طريق، وصورة تثبت التسليم.'],
    ['<span class="vc-txt-chip accent">Logistics</span>', '<span class="vc-txt-chip accent">توصيل</span>'],
    ['<span class="vc-txt-chip">Real-time GPS</span>', '<span class="vc-txt-chip">GPS مباشر</span>'],
    ['Maliks Lebanon · Enterprise', 'Maliks Lebanon · أنظمة داخلية'],
    ['Warehouse System.', 'نظام المستودعات.'],
    ['Full warehouse management · receiving, picking, packing, inventory across multiple locations. Built for 30+ branches with barcode scanning and real-time stock sync.',
     'المستودع كله في نظام واحد: استلام وتجهيز وتغليف ومخزون موزّع على عدة مواقع. يخدم أكثر من 30 فرعًا، بالباركود ومخزون محدّث لحظيًا.'],
    ['<span class="vc-txt-chip accent">Enterprise</span>', '<span class="vc-txt-chip accent">للشركات</span>'],
    ['<span class="vc-txt-chip">Barcode · Scanner</span>', '<span class="vc-txt-chip">باركود · سكانر</span>'],
    ['As3arna · Founder', 'As3arna · مشروعي'],
    ['As3arna Price Platform.', 'منصة أسعارنا.'],
    ['E-commerce platform comparing prices across Lebanese retailers. Web scraping, price history, and real-time alerts. Built from scratch as a solo founder project.',
     'تقارن الأسعار بين متاجر لبنان: تجمعها تلقائيًا، وتحفظ تاريخ كل سعر، وتنبّهك عندما ينخفض. مشروعي الخاص، بنيته من الصفر.'],
    ['<span class="vc-txt-chip accent">Founder</span>', '<span class="vc-txt-chip accent">مشروعي</span>'],
    ['<span class="vc-txt-chip">Web Scraping</span>', '<span class="vc-txt-chip">جمع بيانات تلقائي</span>'],
    ['Filali Engineers · Client', 'Filali Engineers · عميل'],
    ['Full brand identity and website for a Lebanese engineering firm. Logo, identity system, web design and development · delivered end-to-end as a single contractor.',
     'هوية بصرية كاملة وموقع لشركة هندسة لبنانية: الشعار، والهوية، وتصميم الموقع وبرمجته. كل ذلك من شخص واحد، من البداية حتى التسليم.'],
    ['<span class="vc-txt-chip accent">Branding</span>', '<span class="vc-txt-chip accent">هوية بصرية</span>'],
    ['<span class="vc-txt-chip">Web Design</span>', '<span class="vc-txt-chip">تصميم مواقع</span>'],
    ['<div class="vc-scroll-hint">Scroll ↓</div>', '<div class="vc-scroll-hint">انزل ↓</div>'],

    // founder projects
    ['Building beyond the brief,<br>', 'أبعد من طلبات العملاء،<br>'],
    ['products I own from idea to ship<span', 'مشاريع أملكها من الفكرة حتى الإطلاق<span'],
    ['<span class="v-badge badge-live">Live · 2026</span>', '<span class="v-badge badge-live">أونلاين · 2026</span>'],
    ['<p class="v-sub">Corporate site · Maritime · Lebanon</p>', '<p class="v-sub">موقع شركة · شحن بحري · لبنان</p>'],
    ['Cinematic corporate website for an international ship-chartering company connecting cargo to ports worldwide. Full-bleed video hero, route services, fleet overview, and a refined contact pipeline. Dark, premium maritime aesthetic.',
     'موقع بطابع سينمائي لشركة تأجير سفن تنقل البضائع إلى موانئ العالم: فيديو يملأ الشاشة، والخطوط والخدمات، ولمحة عن الأسطول، وطريقة تواصل واضحة. ألوان بحرية داكنة وإحساس فخم.'],
    ['<p class="v-sub">Corporate site · Logistics · Lebanon</p>', '<p class="v-sub">موقع شركة · لوجستيات · لبنان</p>'],
    ['Full corporate web platform for MN Shipping: international logistics, fleet management, port services, and global shipping operations. Modern hero, service catalogue, fleet showcase, and lead capture. Warm, premium operator brand.',
     'موقع متكامل لـ MN Shipping: شحن دولي، وإدارة أسطول، وخدمات موانئ. واجهة حديثة، ودليل للخدمات، وعرض للأسطول، ونموذج يستقبل طلبات العملاء. هوية دافئة وفخمة.'],
    ['<span class="v-badge">Live · Production</span>', '<span class="v-badge">قيد الاستخدام</span>'],
    ['<p class="v-sub">Full-stack + AI · 30+ branches · 550+ users</p>', '<p class="v-sub">Full Stack + AI · أكثر من 30 فرعًا · أكثر من 550 مستخدمًا</p>'],
    ['Complete HR platform built solo for Maliks Lebanon. AI-powered reports using OpenAI &amp; Claude APIs, KPI tracking, vacation management, and performance reviews. Integrates with the warehouse system and corporate intranet.',
     'منصة HR كاملة بنيتها وحدي لـ Maliks Lebanon: تقارير بالذكاء الاصطناعي عبر OpenAI و Claude، ومؤشرات أداء، وإجازات، وتقييمات. ومربوطة بنظام المستودعات وشبكة الشركة الداخلية.'],
    ['<span class="v-badge badge-live">Live · Public</span>', '<span class="v-badge badge-live">أونلاين · للجميع</span>'],
    ['<p class="v-sub">E-commerce price platform · Founder</p>', '<p class="v-sub">مقارنة أسعار · مشروعي الخاص</p>'],
    ['Lebanese price-comparison platform. Aggregates real-time pricing from multiple retailers, tracks history, and alerts on drops. Built from scratch with Laravel backend and a Python scraping pipeline.',
     'منصة لبنانية لمقارنة الأسعار: تجمع أسعار عدة متاجر لحظة بلحظة، وتحفظ تاريخها، وتنبّهك عند أي انخفاض. بنيتها من الصفر بـ Laravel، مع نظام بـ Python يجمع الأسعار تلقائيًا.'],
    ['<span class="v-badge badge-internal">Internal · Enterprise</span>', '<span class="v-badge badge-internal">نظام داخلي</span>'],
    ['<h3 class="v-name">Maliks Warehouse System</h3>', '<h3 class="v-name">نظام مستودعات Maliks</h3>'],
    ['<p class="v-sub">Internal ERP · 30+ branches</p>', '<p class="v-sub">ERP داخلي · أكثر من 30 فرعًا</p>'],
    ['Full warehouse management built from scratch · receiving, picking, packing, multi-location inventory, barcode scanning, and real-time stock sync. Backbone of Maliks\' retail operations.',
     'نظام مستودعات بنيته من الصفر: استلام وتجهيز وتغليف، ومخزون في أكثر من موقع، وباركود، وأرقام محدّثة لحظيًا. عليه تقوم عمليات البيع في Maliks.'],

    // selected work
    ['Things I\'ve shipped<br>', 'وأعمال أخرى<br>'],
    ['along the way<span', 'من السنوات الماضية<span'],
    ['<span class="work-tag-private">Private</span>', '<span class="work-tag-private">خاص</span>'],
    ['alt="Seconvia animated story website"', 'alt="موقع Seconvia القصصي المتحرّك"'],
    ['<span>Animated Story Site</span>', '<span>موقع قصصي متحرّك</span>'],
    ['<h3 class="work-card-title">Seconvia &middot; Scroll Story</h3>', '<h3 class="work-card-title">Seconvia &middot; قصة تفاعلية</h3>'],
    ['<span>B2B Platform + CRM</span>', '<span>منصة B2B + CRM</span>'],
    ['<span>Internal Platform</span>', '<span>نظام داخلي</span>'],
    ['<span>AI Experience</span>', '<span>تجربة AI</span>'],
    ['<span>Game &middot; Kiosk</span>', '<span>لعبة &middot; شاشة لمس</span>'],
    ['<span>Creative Build</span>', '<span>مشروع إبداعي</span>'],
    ['<span>Mobile App</span>', '<span>تطبيق موبايل</span>'],
    ['<span>Mobile + Web</span>', '<span>موبايل + ويب</span>'],
    ['<span>AI Game</span>', '<span>لعبة AI</span>'],
    ['<span>ERP System</span>', '<span>نظام ERP</span>'],
    ['<span>Legacy System</span>', '<span>النسخة القديمة</span>'],
    ['<span>Branding + Web</span>', '<span>هوية بصرية + موقع</span>'],
    ['<span>Web Platform</span>', '<span>منصة ويب</span>'],
    ['<span>Digital Invitation</span>', '<span>دعوة إلكترونية</span>'],
    ['<span>Portfolio</span>', '<span>موقع شركة</span>'],
    ['<h3 class="work-card-title">Maliks B2B &middot; Corporate CRM</h3>', '<h3 class="work-card-title">Maliks B2B &middot; CRM الشركات</h3>'],
    ['<h3 class="work-card-title">As3arna V2 &middot; Branch Terminal</h3>', '<h3 class="work-card-title">As3arna V2 &middot; نظام الفروع</h3>'],
    ['<h3 class="work-card-title">World Cup 2026 Photobooth</h3>', '<h3 class="work-card-title">كشك صور كأس العالم 2026</h3>'],
    ['<h3 class="work-card-title">Maliks Back-to-School Tower</h3>', '<h3 class="work-card-title">لعبة Back to School من Maliks</h3>'],
    ['<h3 class="work-card-title">Vice City Portfolio</h3>', '<h3 class="work-card-title">بورتفوليو Vice City</h3>'],
    ['<h3 class="work-card-title">Counter-Strike 1.3 Portfolio</h3>', '<h3 class="work-card-title">بورتفوليو Counter-Strike 1.3</h3>'],
    ['<h3 class="work-card-title">Maliks Deliveries Tracking</h3>', '<h3 class="work-card-title">تتبّع توصيلات Maliks</h3>'],
    ['<h3 class="work-card-title">Maliks Valentine Game</h3>', '<h3 class="work-card-title">لعبة عيد الحب من Maliks</h3>'],
    ['<h3 class="work-card-title">Mini Market ERP</h3>', '<h3 class="work-card-title">ERP للميني ماركت</h3>'],
    ['<h3 class="work-card-title">Maliks Pulse (Legacy)</h3>', '<h3 class="work-card-title">Maliks Pulse (القديم)</h3>'],

    // 3D
    ['Pixels with weight<br>and a sense of light<span', 'منتجات تبدو<br>حقيقية تمامًا<span'],
    ['Photoreal product renders built in Blender. Commissioned and personal work spanning fragrances, food &amp; bev, accessories, and brand props.',
     'منتجات مصمّمة بالـ 3D على Blender حتى تبدو حقيقية، بين أعمال لعملاء وأخرى شخصية: عطور، ومأكولات ومشروبات، وإكسسوارات، ومجسّمات لعلامات تجارية.'],
    ['<div class="threed-card-label">Lysedia Jar</div>', '<div class="threed-card-label">علبة Lysedia</div>'],
    ['<div class="threed-card-label">Sport Bottle</div>', '<div class="threed-card-label">قارورة رياضية</div>'],
    ['<div class="threed-card-label">Chess</div>', '<div class="threed-card-label">شطرنج</div>'],
    ['<div class="threed-card-label">White Mugs</div>', '<div class="threed-card-label">أكواب بيضاء</div>'],
    ['<div class="threed-card-label">Badges</div>', '<div class="threed-card-label">شارات</div>'],

    // tools (Frontend, Backend and tool names stay in English)
    ['The tools of the craft', 'الأدوات التي أعمل بها'],
    ['<div class="tools-group-label">AI ENGINEERING</div>', '<div class="tools-group-label">الذكاء الاصطناعي</div>'],
    ['<div class="tools-group-label">DATABASE &amp; DATA</div>', '<div class="tools-group-label">البيانات</div>'],
    ['<div class="tools-group-label">DESIGN &amp; 3D</div>', '<div class="tools-group-label">التصميم و 3D</div>'],
    ['<div class="tools-group-label">INFRASTRUCTURE</div>', '<div class="tools-group-label">البنية التحتية</div>'],
    ['<div class="tools-group-label">LANGUAGES</div>', '<div class="tools-group-label">اللغات</div>'],
    ['<div class="tools-group-label">EDUCATION</div>', '<div class="tools-group-label">الدراسة</div>'],
    ['<span class="tool-item">Networking</span>', '<span class="tool-item">الشبكات</span>'],
    ['Arabic <em>Native</em>', 'العربية <em>لغتي الأم</em>'],
    ['English <em>C1 Advanced</em>', 'الإنجليزية <em>C1 متقدّم</em>'],
    ['French <em>B1 Intermediate</em>', 'الفرنسية <em>B1 متوسط</em>'],
    ['B.Sc. Computer Science', 'إجازة في علوم الكمبيوتر'],
    ['Arab Open University, Beirut · 2022 · Present', 'الجامعة العربية المفتوحة، بيروت · 2022 · حتى اليوم'],
    ['Bachelor in Banking &amp; Finance', 'إجازة في المصارف والمالية'],
    ['Antonine University, Baabda · 2015 · 2018', 'الجامعة الأنطونية، بعبدا · 2015 · 2018'],
    ['Lebanese Baccalaureate · General Science', 'البكالوريا اللبنانية · علوم عامة'],
    ['Lycée Pilote, Haddath · 2015', 'Lycée Pilote، الحدث · 2015'],

    // contact
    ['Let\'s build something<br>that <span class="text-accent">matters.</span>', 'عندك مشروع؟<br><span class="text-accent">لنبدأ.</span>'],
    ['Available now for <strong>remote freelance and contract work</strong> in Laravel, React, and AI integration.',
     'متاح الآن <strong>للعمل الحر والعقود عن بُعد</strong>: مواقع ومنصات بـ Laravel و React، وحلول بالذكاء الاصطناعي.'],
    ['I work 11am–5pm New York time, so we overlap for a full US working day, so you can call me any weekday. Also open to <strong>Full-Stack Developer</strong>, <strong>AI Engineer</strong>, and <strong>IT Manager</strong> roles. If you\'re building something where design, code, and AI need to converge in one person, let\'s talk.',
     'أعمل من 6 مساءً حتى منتصف الليل بتوقيت بيروت (من 11 صباحًا حتى 5 مساءً بتوقيت نيويورك)، ويمكنك الاتصال بي أي يوم عمل. ومنفتح أيضًا على وظائف <strong>Full-Stack Developer</strong> و<strong>AI Engineer</strong> و<strong>IT Manager</strong>. إذا كان مشروعك يحتاج التصميم والبرمجة والذكاء الاصطناعي عند شخص واحد، راسلني.'],
    ['Back to top', 'إلى الأعلى'],
    ['<div class="c-info-label">Direct channels</div>', '<div class="c-info-label">تواصل مباشر</div>'],
    ['<div class="c-lbl">Phone · WhatsApp</div><div class="c-val">+961 76 938 653</div>',
     '<div class="c-lbl">هاتف · واتساب</div><div class="c-val"><span dir="ltr">+961 76 938 653</span></div>'],
    ['<div class="c-lbl">Email</div>', '<div class="c-lbl">البريد الإلكتروني</div>'],
    ['<div class="c-lbl">Working hours</div><div class="c-val">11am–5pm New York · 18:00–00:00 Beirut</div>',
     '<div class="c-lbl">ساعات العمل</div><div class="c-val">من 6 مساءً حتى منتصف الليل بتوقيت بيروت</div>'],
    ['<div class="c-lbl">Availability</div><div class="c-val">Remote worldwide · ~30 hrs/week · Mon–Sat</div>',
     '<div class="c-lbl">التوفّر</div><div class="c-val">عن بُعد من أي مكان · نحو 30 ساعة أسبوعيًا · من الاثنين إلى السبت</div>'],
    ['<div class="c-lbl">Location</div><div class="c-val">Beirut, Lebanon</div>', '<div class="c-lbl">المكان</div><div class="c-val">بيروت، لبنان</div>'],

    // footer
    ['<div class="footer-name">Shadi Farhat<span class="text-accent">.</span></div>', '<div class="footer-name">شادي فرحات<span class="text-accent">.</span></div>'],
    ['&copy; 2026 · Beirut, Lebanon · Built solo', '&copy; 2026 · بيروت، لبنان · من تصميمي وبرمجتي'],
];
for (const [en, ar] of T) swap(en, ar);

if (missing.length) {
    console.error(`\n${missing.length} English text(s) not found in index.html. Update them in scripts/build-ar.mjs:\n`);
    missing.forEach(m => console.error('  - ' + m.slice(0, 110)));
    process.exit(1);
}

html = html.replace(/<!DOCTYPE html>\r?\n/, '<!DOCTYPE html>\n<!-- GENERATED by scripts/build-ar.mjs from index.html. Do not edit by hand: edit index.html, then run `node scripts/build-ar.mjs`. -->\n');

mkdirSync(join(root, 'ar'), { recursive: true });
writeFileSync(join(root, 'ar', 'index.html'), html);

// ---- 3. Report English text still visible on the Arabic page -------------
// Brand, product, tool names and job titles stay in Latin letters on purpose,
// so only runs of four or more English words between tags are flagged.
const body = html.slice(html.indexOf('<body'), html.indexOf('<!-- Scripts -->'))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '');
const leftovers = [...body.matchAll(/>([^<>]+)</g)]
    .map(m => m[1].replace(/\s+/g, ' ').trim())
    .filter(t => /([A-Za-z][A-Za-z'’.-]*\s+){3,}[A-Za-z]/.test(t) && !/[\u0600-\u06FF]/.test(t));
console.log(`ar/index.html written · ${T.length} texts translated`);
if (leftovers.length) {
    console.log(`\nEnglish left on the page (${leftovers.length}), check these are names:`);
    leftovers.forEach(t => console.log('  - ' + t));
}
