import { useState } from 'react';
import {
  Bug,
  Calendar,
  Droplets,
  Layers,
  Leaf,
  Sprout,
  Sun,
  Trees,
} from 'lucide-react';
import SafeImage from './SafeImage.tsx';

interface PlantCareSectionProps {
  careCenterNote: string;
}

interface CareTopic {
  id: string;
  label: string;
  title: string;
  summary: string;
  points: string[];
  icon: typeof Leaf;
}

const CARE_TOPICS: CareTopic[] = [
  {
    id: 'indoor',
    label: 'Indoor Care',
    title: 'Keeping Indoor Foliage Vibrant',
    summary:
      'Tropical foliage like Aglaonema thrives in consistent temperatures, gentle airflow, and soft filtered daylight.',
    points: [
      'Rotate containers a quarter-turn every two weeks so stems grow evenly toward windows.',
      'Wipe broad variegated leaves with a soft damp cloth monthly to remove dust and boost light absorption.',
      'Avoid placing foliage directly beside harsh AC vents or intense afternoon window glass.',
      'Repot only when roots circle the bottom drainage holes, stepping up just one pot size.',
    ],
    icon: Leaf,
  },
  {
    id: 'outdoor',
    label: 'Outdoor & Fruit',
    title: 'Outdoor, Guava & Forestry Care',
    summary:
      'Healthy field and terrace growth starts with proper drainage pits, sunny exposure, and steady early establishment.',
    points: [
      'Choose sites receiving 6+ hours of direct sun for guava, mango, pomegranate, and Eucalyptus saplings.',
      'Pre-soak polybags or root-trainer plugs briefly before transplanting to minimize root shock.',
      'Mulch the base ring with dry leaves or compost, keeping mulch a few centimeters off the stem bark.',
      'Lightly prune inward-crossing twigs on young fruit trees after harvest to build a balanced canopy.',
    ],
    icon: Trees,
  },
  {
    id: 'watering',
    label: 'Watering',
    title: 'Watering Guide by Feel, Not Calendar',
    summary:
      'Overwatering is the most common cause of root stress in potted plants. Always test soil moisture first.',
    points: [
      'Insert one finger 2–4 cm into the potting mix; water deeply only when the top layer feels dry.',
      'Water in the morning so excess leaf moisture dries quickly and roots stay hydrated through daytime warmth.',
      'Empty saucer standing water within 15 minutes to keep oxygen moving around roots.',
      'Reduce frequency noticeably during cool winter months and peak monsoon humidity.',
    ],
    icon: Droplets,
  },
  {
    id: 'sunlight',
    label: 'Sunlight',
    title: 'Matching Light to Every Variety',
    summary:
      'Different pigments signal different light needs — from high-variegation indoor Aglaonema to sun-loving fruiting trees.',
    points: [
      'Bright indirect light: best for Snow White, Red, and Pink Aglaonema and blooming Amaryllis indoors.',
      'Morning sun (2–4 hours): ideal for balconies, patio flowering pots, and transitioning new saplings.',
      'Full direct sun (6+ hours): essential for heavy flowering and sweet fruiting in guava and orchard trees.',
      'Gradually acclimate shaded nursery plants to stronger sun over 7–10 days to prevent leaf scorch.',
    ],
    icon: Sun,
  },
  {
    id: 'soil',
    label: 'Soil & Fertilizer',
    title: 'Soil Structure & Gentle Feeding',
    summary:
      'Breathable, nutrient-rich soil prevents compaction and supports resilient white roots across pots and field beds.',
    points: [
      'Indoor pot mix: blend cocopeat, aged compost or vermicompost, and perlite/coarse sand for aeration.',
      'Fruit tree pit mix: combine native garden loam with well-rotted organic manure before planting.',
      'Feed lightly during active spring–monsoon growth; avoid heavy fertilizer on newly potted or dry plants.',
      'Flush potted soil with clean water occasionally to prevent mineral salt buildup along pot rims.',
    ],
    icon: Layers,
  },
  {
    id: 'seasonal',
    label: 'Seasonal & Tips',
    title: 'Seasonal Care, Beginners & Common Issues',
    summary:
      'Simple habits prevent most yellowing leaves, limp stems, and pest outbreaks before they spread.',
    points: [
      'Summer: monitor terrace pots daily; morning watering and light shade-netting protect tender new shoots.',
      'Monsoon: check drainage holes carefully, move sensitive pots out of continuous rain pooling.',
      'Yellow lower leaves: often signal wet roots or natural leaf aging; verify drainage before adding fertilizer.',
      'Pests (mealybugs, aphids, mites): isolate affected plants immediately and rinse foliage gently with mild neem-water spray in the evening.',
    ],
    icon: Calendar,
  },
];

export default function PlantCareSection({ careCenterNote }: PlantCareSectionProps) {
  const [activeId, setActiveId] = useState<string>('indoor');
  const activeTopic = CARE_TOPICS.find((t) => t.id === activeId) || CARE_TOPICS[0];
  const ActiveIcon = activeTopic.icon;

  return (
    <section
      id="care-guide"
      className="bg-[#EEF2E9] border-y border-[#143726]/8 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#9C7835]">
            Plant Care Knowledge Center
          </p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#0E271B] text-balance leading-[1.08]">
            Practical Care for Lasting Growth
          </h2>
          <p className="mt-3 text-base text-[#395144] leading-relaxed">{careCenterNote}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Original Propagation Guide Visual */}
          <div className="lg:col-span-5 glass-surface rounded-3xl overflow-hidden flex flex-col">
            <div className="aspect-square w-full bg-[#E5EAE0] overflow-hidden">
              <SafeImage
                src="/assets/aistudio/IMG-20261227-WA0009_360d2e25.jpg"
                alt="Four-step guava propagation guide: seed selection, sowing, watering seedlings, and fruiting branch"
                className="h-full w-full"
              />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-[#194A33]">
                <Sprout className="w-4 h-4" />
                <span>Original Nursery Propagation Reference</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#0E271B]">
                Guava: Seed to Harvest Cycle
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#3F574A]">
                Start with clean seeds in well-drained potting medium, mist gently to keep emerging
                seedlings hydrated, and transplant vigorous saplings into full sun once stems harden.
                For faster true-to-type fruiting, ask us about grafted nursery saplings.
              </p>
            </div>
          </div>

          {/* Right Interactive Knowledge Tabs */}
          <div className="lg:col-span-7 glass-surface rounded-3xl p-6 sm:p-8 flex flex-col">
            <div className="flex flex-wrap gap-2 pb-6 border-b border-[#143726]/10">
              {CARE_TOPICS.map((topic) => {
                const Icon = topic.icon;
                const active = topic.id === activeId;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setActiveId(topic.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer min-h-[40px] ${
                      active
                        ? 'bg-[#143726] text-white'
                        : 'bg-[#EBF0E7] text-[#284234] hover:bg-[#DCE5D6]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{topic.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-6 flex-1 flex flex-col">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EBF0E7] text-[#143726]">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-3xl font-semibold text-[#0E271B]">
                  {activeTopic.title}
                </h3>
              </div>

              <p className="mt-4 text-sm sm:text-base text-[#395144] leading-relaxed">
                {activeTopic.summary}
              </p>

              <ul className="mt-6 space-y-3.5">
                {activeTopic.points.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm leading-relaxed text-[#243B2F]"
                  >
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#143726]/10 text-xs font-semibold text-[#143726] tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-8 flex flex-wrap items-center gap-4 text-xs text-[#4C6557] border-t border-[#143726]/8">
                <span className="inline-flex items-center gap-1.5">
                  <Bug className="w-3.5 h-3.5 text-[#194A33]" />
                  <span>Check undersides of leaves weekly for early pest detection.</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
