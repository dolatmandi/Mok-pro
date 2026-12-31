import { motion } from 'motion/react';
import { MokBrandMark } from './MokBrandMark';

interface BrandLoadingScreenProps {
  logoUrl?: string;
}

export function BrandLoadingScreen({ logoUrl }: BrandLoadingScreenProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F8F5EC] px-6"
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری MOKPRO"
    >
      <div className="relative flex flex-col items-center">
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(212,175,55,0.2) 0%, rgba(212,175,55,0.04) 55%, transparent 75%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <MokBrandMark logoUrl={logoUrl} size={118} alt="MOKPRO" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 text-center space-y-1.5"
        >
          <div className="text-base font-extrabold tracking-[0.18em] text-[#0F2042]" dir="ltr">
            MOKPRO
          </div>
          <p className="text-xs text-[#6B5A2C] font-medium">
            درگاه رسمی اپلیکیشن MOK و جامعه موسیقی کرمانشاه
          </p>
        </motion.div>

        <div className="mt-6 w-36 h-[2px] rounded-full overflow-hidden bg-[#D4AF37]/20">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent"
          />
        </div>
      </div>
    </div>
  );
}
