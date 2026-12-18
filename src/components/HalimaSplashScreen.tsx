import { useEffect, useState } from 'react';
import { ArrowRight, Shield } from 'lucide-react';
import { useEcosystem } from '../context/EcosystemContext';

export function HalimaSplashScreen() {
  const { navigate, setRole, mobileFramePreview } = useEcosystem();
  const [progress, setProgress] = useState(55);

  useEffect(() => {
    const t1 = window.setTimeout(() => setProgress(100), 450);
    const t2 = window.setTimeout(() => {
      setRole('distributor');
      navigate('distributor_portal');
    }, 1900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const enterDistributorApp = () => {
    setRole('distributor');
    navigate('distributor_portal');
  };

  return (
    <div
      className={`relative w-full overflow-hidden text-white flex flex-col justify-between select-none ${
        mobileFramePreview ? 'min-h-[760px] rounded-[24px]' : 'min-h-screen'
      }`}
      style={{
        backgroundImage:
          'linear-gradient(166deg, rgb(135, 16, 42) 0%, rgb(164, 0, 45) 41%, rgb(115, 9, 31) 75%)',
      }}
    >
      {/* Decorative Ambient Rings matching Figma 20:3 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full border border-white/10 bg-white/[0.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 w-80 h-80 rounded-full border border-white/10 bg-white/[0.04]"
      />

      {/* Top Subtle Status / Skip */}
      <div className="relative z-10 px-6 pt-5 flex items-center justify-between text-xs text-white/75">
        <span className="font-mono tracking-wide">HALIMA · BD</span>
        <button
          type="button"
          onClick={() => navigate('welcome')}
          className="min-h-[36px] px-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium transition-colors"
        >
          Ecosystem Hub
        </button>
      </div>

      {/* Center Brand Identity Lockup (Figma 20:3) */}
      <div className="relative z-10 px-6 py-10 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-2xl border border-white/25 bg-white/10 backdrop-blur-xs flex items-center justify-center shadow-lg">
          <Shield className="w-9 h-9 text-white stroke-[1.75]" />
        </div>

        <div className="mt-6 space-y-1">
          <p className="font-display text-3xl sm:text-4xl font-extrabold italic tracking-tight text-white">
            HALIMA
          </p>
          <p className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/90">
            GROUP BANGLADESH
          </p>
        </div>

        <div className="mt-5 px-4 py-1.5 rounded-full border border-white/25 bg-white/10 text-[11px] font-semibold tracking-[0.18em] uppercase text-white">
          CHANNEL OS
        </div>

        <h1 className="mt-6 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Distributor App
        </h1>
        <p className="mt-2.5 text-sm text-white/85 max-w-xs leading-relaxed">
          Orders, dealers and business growth—all connected.
        </p>

        <button
          type="button"
          onClick={enterDistributorApp}
          className="mt-7 min-h-[44px] px-5 rounded-xl bg-white text-[#87102A] hover:bg-white/90 text-xs font-bold inline-flex items-center gap-2 shadow-md transition-colors"
        >
          <span>Enter Distributor App</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Progress Bar & Footer (Figma 20:3) */}
      <div className="relative z-10 px-6 pb-8 flex flex-col items-center gap-3">
        <div className="w-28 h-1 rounded-full bg-white/25 overflow-hidden">
          <div
            className="h-full rounded-full bg-white transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-white/75 font-medium">Powered by Halima Group</p>
      </div>
    </div>
  );
}
