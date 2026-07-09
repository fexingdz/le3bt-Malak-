'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Sparkles, Heart, Droplets, Wind, Brain, Pill, Sun, Fish,
  Trophy, Flame, Crown, Shield, Wand2, Music, Waves,
  CheckCircle2, AlertTriangle, Leaf,
  Moon, Dumbbell, Smile, BookOpen, Activity,
  Flame as FlameIcon, Lock, Award, Feather,
  Palette, Flower2, Gem, Compass, Calendar,
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'

/* ============================================================
   رحلة الباليرينا — لعبة الشفاء من الفايبروميالجيا
   A gamified Arabic healing journey for a young ballerina.
   ============================================================ */

type Quest = {
  id: string
  label: string
  xp: number
  icon: React.ReactNode
}

const DAILY_QUESTS: Quest[] = [
  { id: 'sleep', label: 'نامي ٨ ساعات في ميعاد ثابت', xp: 30, icon: <Moon className="size-4" /> },
  { id: 'water', label: 'العلاج بالميّة ١٥ دقيقة (أو حمام دافي)', xp: 40, icon: <Waves className="size-4" /> },
  { id: 'breath', label: 'تمارين تنفّس ٥ دقايق', xp: 20, icon: <Wind className="size-4" /> },
  { id: 'move', label: 'حركة خفيفة ١٠ دقايق (تاي تشي/يوغا/مشي)', xp: 30, icon: <Feather className="size-4" /> },
  { id: 'sun', label: '١٥ دقيقة شمس الصبح (فيتامين د)', xp: 25, icon: <Sun className="size-4" /> },
  { id: 'food', label: 'طبق متوسطي ملوّن (خضار + زيت زيتون)', xp: 25, icon: <Leaf className="size-4" /> },
  { id: 'journal', label: 'مذكرة الأعراض: ألم/نوم/مزاج من ١٠', xp: 20, icon: <BookOpen className="size-4" /> },
  { id: 'smile', label: 'حاجة حلوة تعمليها لنفسك النهاردة', xp: 15, icon: <Smile className="size-4" /> },
]

const STORAGE_KEY = 'ballerina-journey-v1'

type SavedState = {
  quests: Record<string, boolean>
  streak: number
  totalXp: number
  lastActiveDate: string
}

function loadState(): SavedState {
  if (typeof window === 'undefined') {
    return { quests: {}, streak: 0, totalXp: 0, lastActiveDate: '' }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { quests: {}, streak: 0, totalXp: 0, lastActiveDate: '' }
    return JSON.parse(raw)
  } catch {
    return { quests: {}, streak: 0, totalXp: 0, lastActiveDate: '' }
  }
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

const LEVELS = [
  { name: 'براعم الباليه', minXp: 0, icon: '🌱' },
  { name: 'بنت الميّة', minXp: 100, icon: '💧' },
  { name: 'راقصة الفجر', minXp: 250, icon: '🌅' },
  { name: 'نجمة الغروب', minXp: 450, icon: '⭐' },
  { name: 'سيدة الباليه', minXp: 700, icon: '🩰' },
  { name: 'راقصة النجوم', minXp: 1000, icon: '✨' },
]

function getLevel(xp: number) {
  let lvl = LEVELS[0]
  let idx = 0
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      lvl = LEVELS[i]
      idx = i
    }
  }
  const next = LEVELS[idx + 1]
  const progress = next ? ((xp - lvl.minXp) / (next.minXp - lvl.minXp)) * 100 : 100
  return { current: lvl, next, progress, idx }
}

/* ---------- Decorative background ---------- */
function DecorBg() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-[oklch(0.85_0.09_15/0.35)] blur-3xl" />
      <div className="absolute top-1/3 -left-32 size-[26rem] rounded-full bg-[oklch(0.85_0.09_300/0.3)] blur-3xl" />
      <div className="absolute bottom-0 right-1/4 size-[22rem] rounded-full bg-[oklch(0.88_0.08_85/0.3)] blur-3xl" />
    </div>
  )
}

/* ---------- Reusable section heading ---------- */
function SectionTitle({
  eyebrow, title, subtitle, icon,
}: {
  eyebrow?: string
  title: string
  subtitle?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="text-center mb-10 md:mb-14">
      {eyebrow && (
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold mb-4">
          {icon}
          {eyebrow}
        </div>
      )}
      <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-3 leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  )
}

/* ============================================================
   1. HERO
   ============================================================ */
function Hero({ level, xp }: { level: ReturnType<typeof getLevel>; xp: number }) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 md:pt-20 md:pb-24">
      {/* floating decorative sparkles */}
      <div className="absolute inset-0 pointer-events-none">
        {[
          { top: '12%', left: '8%', d: '0s' },
          { top: '20%', right: '12%', d: '0.5s' },
          { top: '55%', left: '15%', d: '1s' },
          { top: '70%', right: '8%', d: '1.5s' },
          { top: '40%', right: '30%', d: '2s' },
        ].map((s, i) => (
          <Sparkles
            key={i}
            className="absolute size-5 text-accent animate-twinkle"
            style={{ top: s.top, left: s.left, right: s.right, animationDelay: s.d } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 max-w-6xl relative">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-bold mb-6">
            <Wand2 className="size-4" />
            لعبة شفاء عملتها ليكِ مبنية على بحث طبي موثّق
          </div>

          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.1] mb-6">
            <span className="text-gradient-rose">رحلة الباليرينا</span>
          </h1>

          <p className="font-display text-2xl md:text-4xl text-foreground/80 mb-4">
            ناحية الخشبة... ناحية النور
          </p>

          <p className="text-base md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed mb-8">
            يا ملك، إنتي بطلة الحكاية دي. الفايبروميالجيا حاول يطفي نورك،
            بس خمس عوالم سحرية بتستناكي عشان ترجعي ترقصي وتعيشي — خطوة خفيفة
            واحدة كل يوم. دي مش وصفة طبية، دي رفيقة مرحّة معاكي على الطريق.
          </p>

          {/* Player stat card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="glass-card max-w-2xl mx-auto rounded-3xl border border-primary/15 shadow-xl p-6 md:p-8"
          >
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-4">
                <div className="size-16 md:size-20 rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.55_0.16_320)] grid place-items-center text-3xl md:text-4xl shadow-lg">
                  {level.current.icon}
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground font-bold">المستوى الحالي</div>
                  <div className="font-display text-2xl md:text-3xl font-bold text-foreground">
                    {level.current.name}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-muted-foreground font-bold">نقاط الخبرة (XP)</div>
                <div className="font-display text-3xl md:text-4xl font-bold text-gradient-gold">
                  {xp} ✨
                </div>
              </div>
            </div>
            <div className="mt-5">
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-muted-foreground">
                  {level.next ? `المستوى الجاي: ${level.next.name}` : 'القمة! 🏔️'}
                </span>
                <span className="text-primary">{Math.round(level.progress)}%</span>
              </div>
              <Progress value={level.progress} className="h-3" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

/* ============================================================
   2. THE STORY
   ============================================================ */
function Story() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-5xl">
        <SectionTitle
          eyebrow="الحكاية"
          icon={<BookOpen className="size-4" />}
          title="إزاي الرحلة بدأت"
          subtitle="كل بطلة محتاجة قصة. ودي قصتك."
        />
        <Card className="p-6 md:p-10 border-primary/15 shadow-lg">
          <div className="prose-arabic max-w-none text-foreground/85 leading-loose text-lg space-y-5">
            <p>
              كان فيه بنت بتحلم تبقى <span className="font-bold text-primary">باليرينا</span>.
              قلبها كان بيرقص مع كل نغمة، ورجلها كانت عارفة طريقها للنور على الخشبة.
              بس في يوم من الأيام، طلع <span className="font-bold">ضباب تقيل</span> اسمه «الفايبروميالجيا» —
              وحش مش شفّاف بيخلي الجسم يوجعه، والطاقة تقل، والنوم مابيريحش.
            </p>
            <p>
              الوحش حاول يقنعها إن الرقص خلص للأبد. بس هو مابيعرفش حاجة عن
              قلبها. <span className="font-bold text-primary">إنتي مش مرضك.</span> الفايبروميالجيا
              حقيقي وبيتم تعديله — حتى إن <span className="font-bold">٧٣٪</span> من
              المرضى اللي بيتشخصوا بدري بيوصلوا لاختفاء الأعراض في سنتين.
            </p>
            <p>
              في الرحلة دي، هتعبري <span className="font-bold">خمس عوالم سحرية</span>،
              كل عالم بيرجّع جزء من قوتك. مع كل مهمة تخلصيها، بتولّعي نجمة جديدة
              في سماتك، وتقربي أكتر لللحظة اللي هتقفي فيها على الخشبة تاني،
              <span className="font-display text-xl text-primary"> راقصة زي النجوم.</span>
            </p>
          </div>
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   3. DAILY QUESTS (interactive)
   ============================================================ */
function DailyQuests({
  state, toggleQuest,
}: {
  state: SavedState
  toggleQuest: (id: string) => void
}) {
  const completed = DAILY_QUESTS.filter((q) => state.quests[q.id]).length
  const todayXp = DAILY_QUESTS.filter((q) => state.quests[q.id]).reduce((s, q) => s + q.xp, 0)
  const maxDaily = DAILY_QUESTS.reduce((s, q) => s + q.xp, 0)

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
      <div className="container mx-auto px-4 max-w-5xl">
        <SectionTitle
          eyebrow="مهام النهاردة"
          icon={<Compass className="size-4" />}
          title="مهامك اليومية"
          subtitle="خلصيها كل يوم عشان تكسبين نقاط الخبرة. الاستمرارية أقوى من الكمال."
        />

        <Card className="p-5 md:p-8 border-primary/15 shadow-lg">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-primary/10 grid place-items-center">
                <Trophy className="size-6 text-primary" />
              </div>
              <div>
                <div className="font-bold text-lg">تقدّم النهاردة</div>
                <div className="text-sm text-muted-foreground">
                  {completed} / {DAILY_QUESTS.length} مهام مخلّصة
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-xl bg-accent/15 grid place-items-center">
                <Flame className="size-6 text-accent-foreground" />
              </div>
              <div>
                <div className="font-bold text-lg">{state.streak} 🔥</div>
                <div className="text-sm text-muted-foreground">أيام ورا بعض</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-lg text-gradient-gold">{todayXp} / {maxDaily}</div>
              <div className="text-sm text-muted-foreground">XP النهاردة</div>
            </div>
          </div>

          <Progress value={(completed / DAILY_QUESTS.length) * 100} className="h-2.5 mb-6" />

          <div className="grid sm:grid-cols-2 gap-3">
            {DAILY_QUESTS.map((q) => {
              const done = !!state.quests[q.id]
              return (
                <button
                  key={q.id}
                  onClick={() => toggleQuest(q.id)}
                  className={`group flex items-center gap-3 p-4 rounded-2xl border text-right transition-all duration-300 ${
                    done
                      ? 'bg-primary/10 border-primary/40 shadow-sm'
                      : 'bg-card border-border hover:border-primary/30 hover:bg-primary/5'
                  }`}
                >
                  <div className={`shrink-0 size-10 rounded-xl grid place-items-center transition-colors ${
                    done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground group-hover:bg-primary/15'
                  }`}>
                    {done ? <CheckCircle2 className="size-5" /> : q.icon}
                  </div>
                  <div className="flex-1">
                    <div className={`font-bold ${done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {q.label}
                    </div>
                    <div className="text-xs text-accent-foreground font-bold">+{q.xp} XP</div>
                  </div>
                </button>
              )
            })}
          </div>

          {completed === DAILY_QUESTS.length && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 rounded-2xl bg-gradient-to-l from-primary/15 to-accent/15 text-center font-bold text-primary"
            >
              🎉 يوم مثالي! إنتي نجمة النهاردة. شدّي حيلك، عشان رقصك بيتستناه العالم.
            </motion.div>
          )}
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   4. THE FIVE REALMS
   ============================================================ */
type Realm = {
  id: string
  num: string
  name: string
  subtitle: string
  color: string
  iconBg: string
  icon: React.ReactNode
  goal: string
  quests: string[]
}

const REALMS: Realm[] = [
  {
    id: 'waters',
    num: '١',
    name: 'عالم الميّة الهادية',
    subtitle: 'معايرة الجهاز العصبي',
    color: 'oklch(0.6 0.14 200)',
    iconBg: 'oklch(0.88 0.08 200)',
    icon: <Waves className="size-7" />,
    goal: 'تهدئة الجهاز العصبي الحسّاس وتخفيض «صوت» الألم.',
    quests: [
      'تنفّس البطن البطيء: شهيق ٤ ثواني، كِبسي ٤، زفير ٦ — خمس دقايق الصبح.',
      'تحفيز العصب المبهم: غنّي، أو تنفّسي بطيء، أو حاجة بتدفّي — كلها بتفعّل «عصب الراحة».',
      'العلاج بالميّة الدافية (شوفي القسم المخصّص) — قوة الميّة سلاحك السري.',
      'تأمّل موجي ١٠ دقايق: تخيّلي الموجة بتشيل ألمك وبتاخده بعيد.',
      'النوم العميق هو سحر تصليح الدماغ — شوفي «لما التنين يهجم».',
    ],
  },
  {
    id: 'dance',
    num: '٢',
    name: 'عالم الجسم الراقص',
    subtitle: 'إعادة بناء الجسم',
    color: 'oklch(0.62 0.16 12)',
    iconBg: 'oklch(0.9 0.05 15)',
    icon: <Feather className="size-7" />,
    goal: 'رجّعي لياقتك بلطف، عشان الجسم اللي مابيتحركش بيتعب أكتر.',
    quests: [
      'ابدئي بـ ٥-١٠ دقايق مشي هادي يومياً، وزيدي ١٠٪ كل أسبوع بس.',
      'تاي تشي أو يوغا مرتين في الأسبوع — أثبتوا إنهم أحسن من التمارين العادية.',
      'تمارين الباليه الأرضي (Floor Barre) — شوفي القسم المخصّص.',
      'بلاش فكرة «لا ألم لا مكسب»: المبالغة بتعمل نكسات. خفيفة، بطيئة، مستمرة.',
      'ميعاد نوم ثابت + مكان مظلم و بارد — أقوى دواء طبيعي للألم.',
    ],
  },
  {
    id: 'garden',
    num: '٣',
    name: 'عالم الحديقة المزهرة',
    subtitle: 'إعادة إعمار الأمعاء والدماغ',
    color: 'oklch(0.7 0.11 160)',
    iconBg: 'oklch(0.9 0.05 150)',
    icon: <Flower2 className="size-7" />,
    goal: 'الأمعاء بتبعت إشارات للدماغ. اتعدي حديقتك من جوه.',
    quests: [
      'النظام المتوسطي: خضار، فواكه، بقوليات، حبوب كاملة، زيت زيتون، مكسرات، سمك.',
      'بروبيوتيك: زبادي، كفير، مخللات — بكتيريا صاحبتك بتهدّي الالتهاب.',
      'ألياف بريبايوتيك: شوفان، هليون، موز، بصل — أكل البكتيريا النافعة.',
      'جرّبي تبعدي عن حاجات مشتبه فيها أسبوعين (غلوتين/ألبان/MSG) وراقبي نفسك.',
      'أوميغا-٣ من السمك الدهني أو مكمل — بيخفّف الالتهاب العصبي.',
    ],
  },
  {
    id: 'mind',
    num: '٤',
    name: 'عالم العقل الصافي',
    subtitle: 'إعادة ضبط المشاعر والأفكار',
    color: 'oklch(0.75 0.1 300)',
    iconBg: 'oklch(0.92 0.04 300)',
    icon: <Brain className="size-7" />,
    goal: 'الأفكار والمشاعر جزء من دايرة الألم. روضيها مش ضعف، دي ذكاء.',
    quests: [
      'العلاج المعرفي السلوكي (CBT) للألم — جلسات كل أسبوع بتغيّر علاقتك بالألم.',
      'تقليل التوتر باليقظة (MBSR) — ٨ أسابيع بيخفّفوا «كارثة الألم».',
      'مذكرة الامتنان بالليل: ٣ حاجات حلوة في يومك مهما كانت صغيرة.',
      'كلمي نفسك بلطف زي ما بتكلمي صاحبتك المفضلة.',
      'لو فيه صدمة في الماضي، العلاج المركّز عليها (EMDR) بيفتح باب.',
    ],
  },
  {
    id: 'potions',
    num: '٥',
    name: 'عالم الجرعات الشافية',
    subtitle: 'الطب تحت إشراف الدكتور',
    color: 'oklch(0.6 0.14 30)',
    iconBg: 'oklch(0.9 0.05 40)',
    icon: <Pill className="size-7" />,
    goal: 'الدواء بيسند الأعمدة التانية، مش بديلهم. الدكتور هو ساحر العالم ده.',
    quests: [
      'ظبّطي فريق طبي من تخصصات مختلفة (روماتيزم/ألم + تغذية + علاج طبيعي + نفسي).',
      'دواء واحد في الأول بيتختار حسب العَرَض الأكبر (نوم/ألم/اكتئاب/إرهاق).',
      'تقييم كل ٨ أسابيع بـ FIQ-R — سيبي دوا مابينفعش.',
      'ابتعدي عن الأفيونات والبنزوديازيبينات على المدى الطويل — بيزيدوا الحساسية المركزية.',
      'النالتريكسون بجرعة صغيرة (LDN) خيار مبشّر تحت إشراف الدكتور.',
    ],
  },
]

function Realms() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="العوالم الخمسة"
          icon={<Sparkles className="size-4" />}
          title="خمس عوالم سحرية بتستناكي"
          subtitle="كل عالم بيرجّع جزء من قوتك. اعدّيهم مع بعض، عشان السر في إنهم يتمّوا مع بعض مش كل واحد لوحده."
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {REALMS.map((r, i) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <Card className="h-full p-6 border-primary/15 hover:shadow-xl transition-shadow duration-300 flex flex-col">
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className="size-14 rounded-2xl grid place-items-center shrink-0"
                    style={{ background: r.iconBg, color: r.color }}
                  >
                    {r.icon}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-muted-foreground">العالم {r.num}</div>
                    <h3 className="font-display text-xl font-bold leading-tight">{r.name}</h3>
                  </div>
                </div>
                <div className="text-sm font-bold mb-3" style={{ color: r.color }}>
                  {r.subtitle}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{r.goal}</p>
                <ul className="space-y-2.5 text-sm mt-auto">
                  {r.quests.map((q, qi) => (
                    <li key={qi} className="flex gap-2.5 items-start">
                      <span
                        className="shrink-0 size-5 rounded-full grid place-items-center text-white text-[10px] font-bold mt-0.5"
                        style={{ background: r.color }}
                      >
                        {qi + 1}
                      </span>
                      <span className="text-foreground/80 leading-relaxed">{q}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}

          {/* 6th cell: encouragement */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="rounded-2xl bg-gradient-to-br from-primary to-[oklch(0.5_0.16_320)] p-6 text-primary-foreground flex flex-col justify-center items-center text-center shadow-xl"
          >
            <Crown className="size-12 mb-3 animate-float" />
            <h3 className="font-display text-2xl font-bold mb-2">العوالم بتتفتح مع بعض</h3>
            <p className="text-sm leading-relaxed opacity-95">
              ماتستناش تخلصي عالم قبل ما تبدئي اللي بعده. خدي خطوة صغيرة في كل عالم كل يوم،
              وهتندهشي إزاي العوالم بيتعاونوا يرجّعوا لك رقصك.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ============================================================
   5. SWIMMING / AQUATIC THERAPY GUIDE (detailed)
   ============================================================ */
function SwimmingGuide() {
  const steps = [
    {
      title: 'التحضير قبل الميّة',
      icon: <Sun className="size-5" />,
      points: [
        'اتأكدي إن حرارة الميّة بين ٣٣° و ٣٦° — الدفء نص العلاج.',
        'اشربي كوباية ميّة قبل ما تنزلي، وخدي حاجة خفيفة في بطنك (متعلاش فاضي ولا مليان).',
        'البسي مايو مريح، ولو مفاصلك حساسة البسي قفازات/شرابات ناعمة.',
        'خطّطي لجلسة ٢٠-٣٠ دقيقة بس في الأول — الجودة أهم من الكمية.',
      ],
    },
    {
      title: 'المرحلة ١ — الإحماء (٥ دقايق)',
      icon: <Wind className="size-5" />,
      points: [
        'امشي في الميّة بشويش من طرف للتاني، والميّة عند صدرك.',
        'حرّكي إيدك كأنك بتلمّي الميّة — حركة دائرية لطيفة.',
        'تنفّسي بعمق: شهيق من الأنف، زفير طويل من البوق.',
        'حسي الميّة بتحمّل وزنك — ده السحر: الجاذبية بتختفي.',
      ],
    },
    {
      title: 'المرحلة ٢ — تمدّد لطيف (٥ دقايق)',
      icon: <Feather className="size-5" />,
      points: [
        'اسندي على طرف المسبح ومدّي كل رجل بلطف (ماتشديش أكتر من اللازم).',
        'افتحي إيدك على جنب الحافة وسيبي صدرك ينفتح لورا.',
        'لفّي وسطك يمين وشمال بشويش، كأنك بترقصي مع الميّة.',
        'كل تمدّد ١٥-٢٠ ثانية بس. مفيش ألم — إحساس لطيف بالشدّ بس.',
      ],
    },
    {
      title: 'المرحلة ٣ — حركة هوائية (١٠ دقايق)',
      icon: <Waves className="size-5" />,
      points: [
        'امشي أسرع شوية، أو اجري في الميّة (جري خفيف في مكانك).',
        'ارفعي ركبك بالتبادل كأنك بتعدي خطوات باليه في الميّة.',
        'استخدمي المقاومة: دفعي الميّة بإيدك يمين وشمال (تمرين صدر/ضهر).',
        'حافظي على تنفّسك وإيقاعك — ده قلب الجلسة العلاجية.',
      ],
    },
    {
      title: 'المرحلة ٤ — التهدئة (٥ دقايق)',
      icon: <Moon className="size-5" />,
      points: [
        'ارجعي للمشي البطيء والتنفّس العميق.',
        'انامي على ضهرك (لو ينفع) وسيبي الميّة تحمّلك — تنفّس بطن.',
        'تخيّلي الألم بيذوب في الميّة وبيبعد مع كل زفير.',
        'اطلعي بشويش، اشربي ميّة، وارتاحي ١٥ دقيقة بعد الجلسة.',
      ],
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-[oklch(0.95_0.04_200/0.4)] to-transparent">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="القوة السرّية"
          icon={<Droplets className="size-4" />}
          title="العلاج بالميّة — أقوى سلاح عندك"
          subtitle="الميّة الدافية هي أنسب بيئة لجسم بيوجعه الفايبروميالجيا: طفو بيخفّف الجاذبية، ودفء بيرخّي العضلات، ومقاومة بتقوّي بلطف."
        />

        {/* Why water helps */}
        <div className="grid md:grid-cols-3 gap-4 mb-10">
          {[
            { icon: <Feather className="size-6" />, t: 'الطفو بيخفّف الوزن', d: 'الميّة بتحمّل ٨٠٪ من وزنك، فجسمك بيتحرك من غير ألم في المفاصل.' },
            { icon: <FlameIcon className="size-6" />, t: 'الدفء بيرخّي', d: 'الحرارة ٣٣-٣٦° بترخّي العضلات المتوترة وبتنشّط الدورة الدموية.' },
            { icon: <Shield className="size-6" />, t: 'مقاومة لطيفة', d: 'الميّة بتقوّي العضلات من غير صدمات، فالجسم بيتجدد من غير ما يتأذى.' },
          ].map((b, i) => (
            <Card key={i} className="p-5 border-primary/15 text-center">
              <div className="size-12 rounded-xl bg-primary/10 text-primary grid place-items-center mx-auto mb-3">
                {b.icon}
              </div>
              <div className="font-bold text-lg mb-1">{b.t}</div>
              <p className="text-sm text-muted-foreground leading-relaxed">{b.d}</p>
            </Card>
          ))}
        </div>

        {/* Step by step */}
        <Card className="p-5 md:p-8 border-primary/15 shadow-lg">
          <h3 className="font-display text-2xl font-bold mb-6 text-center">
            🌊 بروتوكول الجلسة — خطوة خطوة
          </h3>
          <div className="space-y-5">
            {steps.map((s, i) => (
              <div key={i} className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <div className="size-11 rounded-full bg-primary text-primary-foreground grid place-items-center font-bold">
                    {i + 1}
                  </div>
                  {i < steps.length - 1 && <div className="w-px flex-1 bg-primary/20 my-2" />}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-primary">{s.icon}</span>
                    <h4 className="font-display text-xl font-bold">{s.title}</h4>
                  </div>
                  <ul className="space-y-1.5">
                    {s.points.map((p, pi) => (
                      <li key={pi} className="flex gap-2 text-sm text-foreground/80 leading-relaxed">
                        <CheckCircle2 className="size-4 text-primary shrink-0 mt-1" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* Weekly schedule */}
          <div className="mt-8 p-5 rounded-2xl bg-primary/5 border border-primary/15">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="size-5 text-primary" />
              <h4 className="font-display text-xl font-bold">الجدول الأسبوعي المقترح</h4>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-sm">
              {[
                { d: 'الأحد', t: 'جلسة ميّة ٢٠ دقيقة' },
                { d: 'الإتنين', t: 'مشي ١٠ دقايق + تنفّس' },
                { d: 'التلات', t: 'جلسة ميّة ٢٥ دقيقة' },
                { d: 'الأربع', t: 'يوغا خفيفة ١٥ دقيقة' },
                { d: 'الخميس', t: 'جلسة ميّة ٣٠ دقيقة' },
                { d: 'الجُمعة', t: 'تاي تشي أو راحة' },
                { d: 'السبت', t: 'حمام دافي طويل + تمدّد' },
                { d: 'كل ليلة', t: 'تنفّس بطيء ٥ دقايق قبل النوم' },
              ].map((x, i) => (
                <div key={i} className="p-3 rounded-xl bg-card border border-primary/10">
                  <div className="font-bold text-primary mb-1">{x.d}</div>
                  <div className="text-xs text-muted-foreground">{x.t}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Safety */}
          <div className="mt-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex gap-3">
            <AlertTriangle className="size-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900 leading-relaxed">
              <span className="font-bold">تحذيرات الأمان:</span> ماتنزليش الميّة لوحدك في الأول.
              وقّفي على طول لو حسّيتي بدوخة أو ألم جامد. ابعدي عن الميّة الساقعة جداً (تحت ٢٨°) عشان بتزيد تيبّس العضلات.
              كلمي دكتورك قبل ما تبدئي، خصوصاً لو عندك نقص فيتامينات جامد أو أنيميا.
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   6. BALLET-SAFE EXERCISES
   ============================================================ */
function BalletGuide() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="حلمك مستنيك"
          icon={<Music className="size-4" />}
          title="الباليه الآمن — الرقص اللي بيحبك"
          subtitle="تقدري ترقصي، بس بقواعد جديدة. الباليه الأرضي (Floor Barre) هو صاحبك الأول."
        />

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Floor barre */}
          <Card className="p-6 md:p-8 border-primary/15 shadow-lg">
            <div className="flex items-center gap-3 mb-5">
              <div className="size-12 rounded-xl bg-primary/10 text-primary grid place-items-center">
                <Feather className="size-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold">الباليه الأرضي (Floor Barre)</h3>
                <p className="text-sm text-muted-foreground">تمارين باليه على الأرض — أأمن طريقة لجسمك</p>
              </div>
            </div>
            <ul className="space-y-3">
              {[
                { t: 'ليه الأرض؟', d: 'الأرض بتحمّل وزنك، فمفيش ضغط على المفاصل الحساسة. تقدري تركزي على الإطار والاستقامة من غير ألم.' },
                { t: 'تمرين «الرجل على الأرض»', d: 'انامي على ضهرك، ارسمي دايرة بقدمك (rond de jambe) بشويش. ٨ مرات لكل اتجاه.' },
                { t: 'تمرين «البيكويه على الأرض»', d: 'انامي على جنب، ارفعي رجلك العليا بشويش (en l\'air) ١٠ مرات. ماترفعيهاش أعلى من ٤٥°.' },
                { t: 'تمرين «القدم المرنة»', d: 'اقعدي ورجلك ممدودة. مدّي قدمك بعدين لفّيها (point/flex) ١٢ مرة. بيقوّي الكاحل بلطف.' },
                { t: 'تمرين «القَلَب» (Port de bras)', d: 'اقعدي على ركبك. حرّكي إيدك في حركات باليه بشويش. التنفّس مع كل حركة.' },
              ].map((x, i) => (
                <li key={i} className="flex gap-3">
                  <div className="shrink-0 size-7 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-bold mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <div className="font-bold text-foreground">{x.t}</div>
                    <div className="text-sm text-muted-foreground leading-relaxed">{x.d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Barre + safety */}
          <div className="space-y-6">
            <Card className="p-6 md:p-8 border-primary/15 shadow-lg">
              <div className="flex items-center gap-3 mb-5">
                <div className="size-12 rounded-xl bg-accent/15 text-accent-foreground grid place-items-center">
                  <Dumbbell className="size-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold">الباريه اللطيف</h3>
                  <p className="text-sm text-muted-foreground">لما تقوي شوية، اتنقلي للباريه الواقف</p>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm">
                {[
                  'بلييه (Plié) بطيء: ٨ مرات في الموضع الأول والتاني — ماتنحنيش أكتر من اللازم.',
                  'تاندو (Tendu) على الأرض: مدّي رجل بشويش ٨ مرات لكل اتجاه — من غير قفز.',
                  'التمدّد عند الباريه: ٣٠ ثانية لكل رجل، مرتين في اليوم.',
                  'ابتعدي عن القفز (allegro/jumps) في الأول — الصدمات بتستفز الفايبروميالجيا.',
                ].map((x, i) => (
                  <li key={i} className="flex gap-2.5">
                    <CheckCircle2 className="size-4 text-primary shrink-0 mt-1" />
                    <span className="text-foreground/80 leading-relaxed">{x}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6 border-amber-200 bg-amber-50/60">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="size-5 text-amber-600" />
                <h4 className="font-display text-lg font-bold text-amber-900">فخاخ لازم تتجنبيها</h4>
              </div>
              <ul className="space-y-2 text-sm text-amber-900/90">
                <li>• ماتشديش عضلاتك أكتر من اللازم (المبالغة في المرونة بتزيد الألم).</li>
                <li>• ماترقصيش على إصابة أو نكسة — الراحة جزء من التدريب.</li>
                <li>• ماتقارنيش نفسك بحد قبلك — جسمك له إيقاعه الخاص.</li>
                <li>• ماتتخطّيش الإحماء أبداً — ٥ دقايق بتنقذك من ألم يومين.</li>
              </ul>
            </Card>
          </div>
        </div>

        {/* Daily ballet ritual */}
        <Card className="mt-6 p-6 md:p-8 bg-gradient-to-l from-primary/5 to-accent/5 border-primary/15">
          <h3 className="font-display text-2xl font-bold mb-4 text-center">🩰 طقسك اليومي للباليه (١٥ دقيقة)</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-center text-sm">
            {[
              { t: '٣ دقايق', d: 'تنفّس + إحماء رقبة/كتف' },
              { t: '٤ دقائق', d: 'تمدّد لطيف على الأرض' },
              { t: '٥ دقائق', d: 'Floor Barre أساسي' },
              { t: '٢ دقيقة', d: 'Port de bras مع موسيقى' },
              { t: '١ دقيقة', d: 'انحناءة احترام (révérence)' },
            ].map((x, i) => (
              <div key={i} className="p-3 rounded-xl bg-card border border-primary/10">
                <div className="font-bold text-primary mb-1">{x.t}</div>
                <div className="text-xs text-muted-foreground">{x.d}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   7. VITAMIN QUEST
   ============================================================ */
function VitaminQuest() {
  const vitamins = [
    {
      name: 'فيتامين د (D)',
      icon: <Sun className="size-6" />,
      color: 'oklch(0.7 0.13 70)',
      why: 'نقصه بيزود ألم الفايبروميالجيا ويضعف العظام والمزاج.',
      sources: ['١٥-٢٠ دقيقة شمس الصبح كل يوم على الوش والإيدين', 'سمك سلمون وسردين والمكملات', 'صفار بيض وفطر معرّض للشمس'],
      note: 'الجرعة العلاجية بتتحدد بالتحليل. ممكن تحتاجي حقن أو جرعات عالية لأسابيع وبعدين صيانة.',
    },
    {
      name: 'فيتامين B12',
      icon: <Activity className="size-6" />,
      color: 'oklch(0.65 0.17 12)',
      why: 'نقصه بيعمل إرهاق قاتل و تنميل و«ضباب ذهني» شبه الفايبروميالجيا.',
      sources: ['لحمة حمرا، كبدة، فراخ، سمك', 'بيض وألبان', 'أكل مدعّم أو مكملات (خصوصاً للنباتيات)'],
      note: 'في النقص الجامد ممكن تحتاجي حقن B12 (١٠٠٠ مايكروغرام كل أسبوع ٤ أسابيع وبعدين كل شهر). الفموي ١٠٠٠-٢٠٠٠ مايكروغرام يومياً بديل كويس للي بيمتص كويس.',
    },
    {
      name: 'الحديد (Ferritin)',
      icon: <Droplets className="size-6" />,
      color: 'oklch(0.55 0.2 25)',
      why: 'الأنيميا بتضاعف الإرهاق و بتأخر تعافي العضلات. راقبي مخزون الحديد (Ferritin) مش الهيموجلوبين بس.',
      sources: ['لحمة حمرا، كبدة، فراخ', 'عدس، سبانخ، بنجر، تمر', 'كلي مع فيتامين C (ليمون/برتقال) عشان يمتص أحسن'],
      note: 'ماتاخديش حديد من غير تحليل — الزيادة سامة. الهدف: مخزون حديد فوق ٥٠ نانوغرام/مل لمرضى الفايبروميالجيا.',
    },
    {
      name: 'المغنيسيوم',
      icon: <Gem className="size-6" />,
      color: 'oklch(0.6 0.14 200)',
      why: 'بيرخّي العضلات وبيحسّن النوم وبيقلّل حساسية الألم. ناقص عند أغلب المرضى.',
      sources: ['سبانخ، لوز، كاجو، بذر قرع', 'شوكولاتة غامقة، أفوكادو، موز', 'مكمل ماغنسيوم جلايسينات قبل النوم (الأفضل للامتصاص)'],
      note: 'ابتعدي عن أكسيد المغنيسيوم (امتصاص ضعيف). الجلايسينات أو المالات أو السترات أحسن.',
    },
    {
      name: 'أوميغا-٣',
      icon: <Fish className="size-6" />,
      color: 'oklch(0.65 0.12 220)',
      why: 'بيخفّف الالتهاب العصبي وبيحسّن المزاج وبيحمي الدماغ.',
      sources: ['سلمون، سردين، ماكريل، رنجة (مرتين في الأسبوع)', 'بذر كتان وشيا، عين جمل', 'مكمل زيت سمك عالي الجودة (EPA+DHA)'],
      note: 'الهدف: ١-٢ جرام EPA+DHA يومياً. كلمي دكتورك لو بتاخدي مميعات دم.',
    },
    {
      name: 'فيتامينات متعددة',
      icon: <Palette className="size-6" />,
      color: 'oklch(0.7 0.11 160)',
      why: 'نقص «حاجة حاجة» زي ما قلتي محتاج دعم شامل، بس بترتيب ذكي وتحت إشراف.',
      sources: ['نظام متوسطي غني ملوّن (أهم من أي حبوب)', 'ملتي فيتامين عالي الجودة كقاعدة', 'تحاليل كل ٣ شهور عشان تقيسي التقدّم'],
      note: 'ماتاخديش كل حاجة مرة واحدة — ممكن تربكي جسمك. ابدئي بالناقص، واعيدي القياس.',
    },
  ]

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-accent/5 to-transparent">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="مهمة استرجاع الفيتامينات"
          icon={<Sun className="size-4" />}
          title="استرجاع كنوزك الضايعين"
          subtitle="نقص الفيتامينات الجامد بياخد كل أعراض الفايبروميالجيا لأسوأ. رجّعيهم ممكن يفرق بين إنك ماتقدريش وإنك ترقصي."
        />

        {/* Critical warning */}
        <Card className="p-5 mb-8 bg-red-50 border-red-200 flex gap-3">
          <AlertTriangle className="size-6 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm text-red-900 leading-relaxed">
            <span className="font-bold text-base block mb-1">⚠️ مهم جداً — اقرئي ده الأول</span>
            نقص الفيتامينات «اللي بيهدد الحياة» مابيتعالجش بالأكل بس. لازم تشتغلي مع دكتور يطلب
            تحاليل دم كاملة (CBC، Ferritin، B12، Vitamin D، Magnesium، Folate، Thyroid)
            ويكتب الجرعات العلاجية المناسبة. الكلام ده تكميلي مش بديل عن الدكتور.
          </div>
        </Card>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vitamins.map((v, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
            >
              <Card className="h-full p-6 border-primary/15 hover:shadow-lg transition-shadow flex flex-col">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="size-12 rounded-xl grid place-items-center shrink-0"
                    style={{ background: `${v.color}22`, color: v.color }}
                  >
                    {v.icon}
                  </div>
                  <h3 className="font-display text-xl font-bold">{v.name}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">{v.why}</p>
                <div className="text-xs font-bold text-primary mb-1.5">المصادر:</div>
                <ul className="space-y-1 mb-3">
                  {v.sources.map((s, si) => (
                    <li key={si} className="text-xs text-foreground/75 flex gap-1.5">
                      <span className="text-primary">•</span>
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto p-2.5 rounded-lg bg-muted text-xs text-foreground/70 leading-relaxed">
                  <span className="font-bold">ملاحظة طبية: </span>{v.note}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================================
   8. 90-DAY JOURNEY MAP
   ============================================================ */
function JourneyMap() {
  const phases = [
    {
      act: 'الفصل الأول',
      days: 'الأيام ١-١٤',
      title: 'البذرة والتأسيس',
      color: 'oklch(0.7 0.11 160)',
      icon: <Leaf className="size-6" />,
      tasks: [
        'فريق طبي من تخصصات مختلفة (روماتيزم/ألم + تغذية + علاج طبيعي + نفسي).',
        'تحاليل شاملة: دم، فيتامينات، حديد، غدة درقية، التهاب.',
        'فحص نوم عشان يستبعدوا انقطاع النفس.',
        'ابدئي: جدول نوم ثابت، مشي ١٠ دقايق، نظام متوسطي، مذكرة أعراض.',
      ],
    },
    {
      act: 'الفصل الثاني',
      days: 'الأيام ١٤-٦٠',
      title: 'تشغيل الأعمدة',
      color: 'oklch(0.62 0.16 12)',
      icon: <FlameIcon className="size-6" />,
      tasks: [
        'تشغيل العلاج الدوائي المبدئي + تقييم بعد ٨ أسابيع.',
        'ابدئي العلاج النفسي الأسبوعي (CBT/MBSR).',
        'التمارين المتدرجة + تاي تشي/يوغا + علاج بالميّة.',
        'ابدئي LDN (تحت إشراف) + تحفيز العصب المبهم.',
        'النظام المتوسطي كامل + بروبيوتيك + إبعاد محفّزات.',
      ],
    },
    {
      act: 'الفصل الثالث',
      days: 'الأيام ٣٠-٦٠',
      title: 'التعميق وإعادة التقييم',
      color: 'oklch(0.75 0.1 300)',
      icon: <Compass className="size-6" />,
      tasks: [
        'يوم ٤٥: تقييم تاني بـ FIQ-R ومذكرة الأعراض.',
        'تحسّن ≥١٤٪: كمّلي. ٥-١٣٪: قوّي الأضعف. <٥٪: راجعي الالتزام.',
        'راجعي نقص الفيتامينات لو الإرهاق مابيتحسّنش.',
        'اضبطي جرعة LDN لو في أحلام مزعجة/صداع.',
      ],
    },
    {
      act: 'الفصل الرابع',
      days: 'الأيام ٦٠-٩٠',
      title: 'الترسيخ ناحية الخشبة',
      color: 'oklch(0.7 0.13 70)',
      icon: <Crown className="size-6" />,
      tasks: [
        'وقّفي اللي مابينفعش (دوا/تمرين/نظام) بعد تجربة كافية.',
        'قوّي الأقوى تأثير (مثلاً تاي تشي ٤ مرات في الأسبوع).',
        'حطّي بروتوكول صيانة دايم + خطة للنكسات.',
        'يوم ٩٠: تقييم شامل وأهداف للـ ٩٠ يوم الجاي.',
      ],
    },
  ]

  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="خريطة الرحلة"
          icon={<Compass className="size-4" />}
          title="رحلة ٩٠ يوم نحو النور"
          subtitle="أربعة فصول، زي فصول الباليه: تأسيس، تشغيل، تعميق، ترسيخ. خطة مرنة بتتعدّل معاكي."
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {phases.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Card className="h-full p-6 border-primary/15 flex flex-col relative overflow-hidden">
                <div
                  className="absolute top-0 right-0 left-0 h-1.5"
                  style={{ background: p.color }}
                />
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="size-11 rounded-xl grid place-items-center shrink-0"
                    style={{ background: `${p.color}22`, color: p.color }}
                  >
                    {p.icon}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-muted-foreground">{p.act}</div>
                    <div className="text-sm font-bold" style={{ color: p.color }}>{p.days}</div>
                  </div>
                </div>
                <h3 className="font-display text-xl font-bold mb-3">{p.title}</h3>
                <ul className="space-y-2 text-sm">
                  {p.tasks.map((t, ti) => (
                    <li key={ti} className="flex gap-2 text-foreground/75 leading-relaxed">
                      <span className="shrink-0 mt-1.5 size-1.5 rounded-full" style={{ background: p.color }} />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================================
   9. ACHIEVEMENTS / BADGES
   ============================================================ */
function Achievements({ totalXp, completedQuests }: { totalXp: number; completedQuests: number }) {
  const badges = [
    { id: 'first', name: 'الخطوة الأولى', desc: 'خلصتي أول مهمة', icon: '🌱', req: 1, type: 'quests' as const },
    { id: 'water', name: 'بنت الميّة', desc: 'ممارستك للعلاج بالميّة ٧ مرات', icon: '💧', req: 7, type: 'quests' as const },
    { id: 'week', name: 'أسبوع كامل', desc: '٧ أيام ورا بعض', icon: '🔥', req: 7, type: 'streak' as const },
    { id: 'xp100', name: 'براعم الباليه', desc: '١٠٠ نقطة خبرة', icon: '⭐', req: 100, type: 'xp' as const },
    { id: 'xp300', name: 'نجمة طالعة', desc: '٣٠٠ نقطة خبرة', icon: '✨', req: 300, type: 'xp' as const },
    { id: 'xp600', name: 'سيدة الباليه', desc: '٦٠٠ نقطة خبرة', icon: '🩰', req: 600, type: 'xp' as const },
    { id: 'xp1000', name: 'راقصة النجوم', desc: '١٠٠٠ نقطة خبرة', icon: '👑', req: 1000, type: 'xp' as const },
    { id: 'moon', name: 'حارسة القمر', desc: 'خلّصي كل مهام يوم كامل', icon: '🌙', req: DAILY_QUESTS.length, type: 'quests' as const },
  ]

  const isUnlocked = (b: typeof badges[number]) => {
    if (b.type === 'xp') return totalXp >= b.req
    if (b.type === 'quests') return completedQuests >= b.req
    return false
  }

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-primary/5 to-transparent">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="الأوسمة"
          icon={<Award className="size-4" />}
          title="أوسمتك وإنجازاتك"
          subtitle="كل إنجاز بيثبّت خطوتك. جمّعيهم، وفكري إن كل واحدة فيهم دليل على قوتك."
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {badges.map((b, i) => {
            const unlocked = isUnlocked(b)
            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className={`p-5 rounded-2xl border text-center transition-all ${
                  unlocked
                    ? 'bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30 shadow-md'
                    : 'bg-muted/40 border-border opacity-60'
                }`}
              >
                <div className={`text-4xl mb-2 ${unlocked ? '' : 'grayscale'}`}>
                  {unlocked ? b.icon : <Lock className="size-8 mx-auto text-muted-foreground" />}
                </div>
                <div className="font-bold text-sm mb-1">{b.name}</div>
                <div className="text-xs text-muted-foreground leading-snug">{b.desc}</div>
                {unlocked && (
                  <Badge className="mt-2 bg-primary/15 text-primary border-0 text-[10px]">مفتوحة ✅</Badge>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ============================================================
   10. FLARE PROTOCOL (When the dragon attacks)
   ============================================================ */
function FlareProtocol() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-5xl">
        <SectionTitle
          eyebrow="لما التنين يهجم"
          icon={<Flame className="size-4" />}
          title="بروتوكول النكسة (Flare)"
          subtitle="النكسات جزء طبيعي من الرحلة، مش فشل. ده اللي تعمليه لما تيجيك موجة ألم."
        />
        <Card className="p-6 md:p-8 border-primary/15 shadow-lg">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display text-xl font-bold mb-4 text-primary">🛡️ خطوات الإسعاف الأولى</h3>
              <ol className="space-y-3">
                {[
                  'وقّفي: ماتقاوميش الموجة. اقنعي إنها نكسة مؤقتة، مش النهاية.',
                  'دفء: حمام دافي ٢٠ دقيقة أو كمّادة دافية على النقط اللي بتوجع.',
                  'تنفّس: ٥ دقايق تنفّس بطيء (٤-٤-٦) عشان يهدّي العصب المبهم.',
                  'راحة ذكية: نامي ٣٠-٦٠ دقيقة في أوضة مظلمة، بس ماتقعدش في السرير طول اليوم.',
                  'ترطيب: اشربي ميّة دافية مع ليمون، ابعدي عن الكافيين والسكر.',
                  'لو ينفع: مساج لطيف أو كرة تنر على النقط المتوترة.',
                ].map((s, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="shrink-0 size-7 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground/80 leading-relaxed pt-0.5">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="font-display text-xl font-bold mb-4 text-primary">🌙 على مدار اليوم اللي بعده</h3>
              <ul className="space-y-3">
                {[
                  'قلّلي تمارينك لـ ٣٠٪ بس يومين، وبعدين ارجعي بالراحة.',
                  'النوم الأولوية الأولى: ٩-١٠ ساعات، قيلولة لو ينفع.',
                  'زودي التأمّل واليقظة (MBSR) — الألم بيتضخّم بالتوتر.',
                  'ابتعدي عن القرارات الكبيرة والزيارات المرهقة يومين.',
                  'سجّلي في المذكرة: إيه اللي عمل النكسة؟ (جو/أكل/توتر/نوم).',
                  'لو طالت أكتر من ٣-٥ أيام، كلمي دكتورك.',
                ].map((s, i) => (
                  <li key={i} className="flex gap-2.5">
                    <CheckCircle2 className="size-4 text-primary shrink-0 mt-1" />
                    <span className="text-sm text-foreground/80 leading-relaxed">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-6 p-4 rounded-2xl bg-primary/5 border border-primary/15 text-center">
            <p className="font-display text-lg text-primary leading-relaxed">
              «النكسة مش رجوع للصفر، دي انحناءة في الطريق. كل اللي اتعلمتيه لسه معاكي.»
            </p>
          </div>
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   11. WHAT TO AVOID (Traps)
   ============================================================ */
function Traps() {
  const traps = [
    { icon: <Pill className="size-5" />, t: 'الأفيونات والمسكنات القوية', d: 'بيزيدوا الحساسية المركزية على المدى الطويل (hyperalgesia) وبيأذوا مسار التعافي.' },
    { icon: <Moon className="size-5" />, t: 'البنزوديازيبينات على المدى الطويل', d: 'بتخرّب بنية النوم وبتعمل اعتماد وبتزيد الإرهاق.' },
    { icon: <Activity className="size-5" />, t: 'القعدة في السرير طويلاً', d: 'بتسرّع فقدان اللياقة وبتعمّق الحساسية المركزية. الحركة الخفيفة أحسن من السكون.' },
    { icon: <FlameIcon className="size-5" />, t: '«لا ألم لا مكسب»', d: 'الإفراط في التمارين بيطلع نكسات بتدوم أيام. ابدئي صغير، زودي بشويش.' },
    { icon: <AlertTriangle className="size-5" />, t: 'تغييرات دوائية في نفس الوقت', d: 'بتمنعك تعرفي إيه اللي بيفيد. غيّري حاجة واحدة كل ٢-٤ أسابيع.' },
    { icon: <Brain className="size-5" />, t: 'الكلام المهين عن المرض', d: '«ده في دماغك» — كدب. الفايبروميالجيا حقيقي وبيولوجي وبيتم قياسه.' },
  ]
  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-red-50/30 to-transparent">
      <div className="container mx-auto px-4 max-w-6xl">
        <SectionTitle
          eyebrow="الفخاخ اللي في الطريق"
          icon={<AlertTriangle className="size-4" />}
          title="اللي لازم تتجنبيه"
          subtitle="حاجات شكلها بتفيد بس هي فخاخ. اعرفيها عشان ماتقعيش فيها."
        />
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {traps.map((t, i) => (
            <Card key={i} className="p-5 border-red-200/60 bg-red-50/30">
              <div className="flex items-center gap-3 mb-2">
                <div className="size-10 rounded-xl bg-red-100 text-red-600 grid place-items-center shrink-0">
                  {t.icon}
                </div>
                <h3 className="font-bold text-base">{t.t}</h3>
              </div>
              <p className="text-sm text-foreground/70 leading-relaxed">{t.d}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ============================================================
   12. HOPE & REMISSION
   ============================================================ */
function Hope() {
  return (
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-5xl">
        <Card className="p-8 md:p-12 bg-gradient-to-br from-primary via-[oklch(0.55_0.16_320)] to-[oklch(0.5_0.14_350)] text-primary-foreground border-0 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-20">
            {Array.from({ length: 12 }).map((_, i) => (
              <Sparkles
                key={i}
                className="absolute size-4 animate-twinkle"
                style={{
                  top: `${(i * 37) % 100}%`,
                  left: `${(i * 61 + 13) % 100}%`,
                  animationDelay: `${i * 0.3}s`,
                }}
              />
            ))}
          </div>
          <div className="relative text-center">
            <div className="text-6xl mb-4">🩰</div>
            <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">الخشبة مستنياكي</h2>
            <p className="text-lg md:text-xl leading-loose mb-6 opacity-95 max-w-3xl mx-auto">
              الفايبروميالجيا حقيقي. بس <span className="font-bold">بيتم تعديله</span>.
              في أكبر دراسة متابعة، <span className="font-bold text-3xl">٧٣٪</span> من المرضى
              اللي اتشخصوا بدري وصلوا لاختفاء الأعراض في سنتين. دي مش أرقام،
              دي إنتي.
            </p>
            <p className="font-display text-xl md:text-2xl leading-loose opacity-90 mb-8">
              الرحلة مش خط مستقيم. في أيام مظلمة وفي أيام تشرق فيها أكتر.
              المهم ماتوقفيش. كل خطوة خفيفة، كل نفس عميق، كل دقيقة في الميّة،
              كل نجمة بتولّعيها — بتقربك من اللحظة اللي هتقفي فيها على الخشبة،
              <span className="font-bold"> راقصة زي النجوم.</span>
            </p>
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/15 backdrop-blur-sm">
              <Heart className="size-5 animate-soft-pulse" />
              <span className="font-bold">إنتي البطلة. وأنا فخور بيكي.</span>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}

/* ============================================================
   FOOTER (sticky)
   ============================================================ */
function Footer() {
  return (
    <footer className="mt-auto bg-foreground text-background py-10">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center space-y-4">
          <div className="flex justify-center gap-3 mb-2">
            <Sparkles className="size-5 text-accent" />
            <Heart className="size-5 text-primary" />
            <Sparkles className="size-5 text-accent" />
          </div>
          <h3 className="font-display text-2xl font-bold">رحلة الباليرينا</h3>
          <p className="text-sm opacity-80 max-w-2xl mx-auto leading-relaxed">
            متعملش بحب لـ ملك اللي بتحلم ترقص. اللعبة دي رفيقة، مش بديل عن الدكتور.
          </p>
          <div className="pt-4 border-t border-background/20 text-xs opacity-70 max-w-3xl mx-auto leading-relaxed space-y-2">
            <p className="font-bold">إخلاء مسؤولية طبية:</p>
            <p>
              كل الكلام هنا تعليمي و تحفيزي، مبني على بحث طبي منشور. مابيغنيش عن الاستشارة الطبية
              المتخصصة. الفايبروميالجيا و نقص الفيتامينات الجامد محتاجين متابعة دكتور مؤهّل
              (روماتيزم/ألم، باطنة، تغذية، علاج طبيعي، علاج نفسي). ماتبدئيش أو توقفي أو
              تُعدّلي أي علاج بس عشان الكلام ده.
            </p>
          </div>
          <p className="pt-4 text-xs opacity-60">
            متعمل بـ ♥ — عشان كل باليرينا تستاهل ترقص.
          </p>
        </div>
      </div>
    </footer>
  )
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
export default function Home() {
  const [state, setState] = useState<SavedState>({
    quests: {}, streak: 0, totalXp: 0, lastActiveDate: '',
  })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Syncing component state with localStorage (external system) on mount
    // to avoid SSR hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState(loadState())
    setMounted(true)
  }, [])

  // Reset daily quests if it's a new day — syncing with the wall clock (external system)
  useEffect(() => {
    if (!mounted) return
    const today = todayStr()
    if (state.lastActiveDate && state.lastActiveDate !== today) {
      const prev = state.quests
      const allDone = Object.keys(prev).length === DAILY_QUESTS.length &&
        DAILY_QUESTS.every((q) => prev[q.id])
      const newStreak = allDone ? state.streak + 1 : 0
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState((s) => ({ ...s, quests: {}, streak: newStreak }))
    }
  }, [mounted])

  const toggleQuest = (id: string) => {
    setState((s) => {
      const isDone = !!s.quests[id]
      const quest = DAILY_QUESTS.find((q) => q.id === id)!
      const newQuests = { ...s.quests }
      let newTotalXp = s.totalXp
      if (isDone) {
        delete newQuests[id]
        newTotalXp = Math.max(0, newTotalXp - quest.xp)
      } else {
        newQuests[id] = true
        newTotalXp += quest.xp
        // Check if level up
        const prevLevel = getLevel(s.totalXp).idx
        const newLevel = getLevel(newTotalXp).idx
        if (newLevel > prevLevel) {
          setTimeout(() => {
            toast.success(`🎉 مبروووك! وصلتي لـ ${LEVELS[newLevel].name} ${LEVELS[newLevel].icon}`, {
              description: 'كمّلي يا بطلة، الخشبة بتقرب!',
            })
          }, 100)
        } else {
          toast.success(`+${quest.xp} XP ✨`, { description: quest.label })
        }
      }
      const newState = {
        ...s,
        quests: newQuests,
        totalXp: newTotalXp,
        lastActiveDate: todayStr(),
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newState))
      } catch {}
      return newState
    })
  }

  const level = useMemo(() => getLevel(state.totalXp), [state.totalXp])
  const completedQuests = useMemo(
    () => Object.values(state.quests).filter(Boolean).length,
    [state.quests]
  )

  return (
    <main className="min-h-screen flex flex-col">
      <DecorBg />
      <Hero level={level} xp={state.totalXp} />
      <Story />
      <DailyQuests state={state} toggleQuest={toggleQuest} />
      <Realms />
      <SwimmingGuide />
      <BalletGuide />
      <VitaminQuest />
      <JourneyMap />
      <Achievements totalXp={state.totalXp} completedQuests={completedQuests} />
      <FlareProtocol />
      <Traps />
      <Hope />
      <Footer />
    </main>
  )
}
