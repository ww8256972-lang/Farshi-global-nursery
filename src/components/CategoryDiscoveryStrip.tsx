import { motion } from 'framer-motion';
import {
  Apple,
  ArrowUpRight,
  Flower2,
  Leaf,
  Sprout,
  Sun,
  Trees,
} from 'lucide-react';

interface CategoryDiscoveryStripProps {
  onSelectCategory: (category: string) => void;
}

const DISCOVERY_ITEMS = [
  {
    category: 'Fruit Plants',
    label: 'Fruit Saplings',
    sub: 'Guava · Mango · Lemon',
    icon: Apple,
    tint: 'from-[#1B4C35] to-[#0E291C]',
  },
  {
    category: 'Indoor Plants',
    label: 'Indoor Foliage',
    sub: 'Aglaonema · Monstera',
    icon: Leaf,
    tint: 'from-[#184331] to-[#0C241A]',
  },
  {
    category: 'Flowering Plants',
    label: 'Flowering Blooms',
    sub: 'Rose · Amaryllis · Mogra',
    icon: Flower2,
    tint: 'from-[#2A4933] to-[#12261A]',
  },
  {
    category: 'Air Purifying Plants',
    label: 'Air Purifying',
    sub: 'Areca Palm · Snake Plant',
    icon: Sprout,
    tint: 'from-[#164A36] to-[#0B261B]',
  },
  {
    category: 'Succulents',
    label: 'Succulents',
    sub: 'Jade · Aloe Vera',
    icon: Sun,
    tint: 'from-[#244E34] to-[#0F281A]',
  },
  {
    category: 'Timber & Forestry Plants',
    label: 'Timber & Farm',
    sub: 'Eucalyptus · Poplar · Neem',
    icon: Trees,
    tint: 'from-[#1C3F2C] to-[#0C1F15]',
  },
];

export default function CategoryDiscoveryStrip({
  onSelectCategory,
}: CategoryDiscoveryStripProps) {
  return (
    <section
      aria-label="Quick category discovery"
      className="relative z-10 border-b border-[#143726]/10 bg-[#FAFBF7]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory lg:grid lg:grid-cols-6 lg:overflow-visible">
          {DISCOVERY_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.category}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectCategory(item.category)}
                className="group snap-start shrink-0 w-[184px] sm:w-[205px] lg:w-auto flex items-center gap-3 rounded-2xl border border-[#143726]/12 bg-white p-3.5 text-left shadow-[0_8px_24px_rgba(12,35,24,0.04)] hover:border-[#BA9348]/55 hover:shadow-[0_14px_32px_rgba(12,35,24,0.09)] transition-colors cursor-pointer"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.tint} text-[#E6C782] shadow-sm`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-1">
                    <span className="truncate text-[13px] font-semibold text-[#0E271B]">
                      {item.label}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#9C7835] opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                  </span>
                  <span className="block truncate text-[11px] text-[#4F685B] mt-0.5">
                    {item.sub}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
