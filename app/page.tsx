import { Suspense } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { Footer, CtaSection } from "@/components/landing/Footer";
import { LoginModal } from "@/components/auth/LoginModal";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] selection:bg-[#982040] selection:text-white relative overflow-hidden transition-colors duration-300">
      {/* Ambient Mesh Layers - Adaptive to Light (Blush, Wine, Gold) and Dark (Crimson, Obsidian, Gold) */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#982040]/10 dark:bg-[#982040]/15 blur-[120px] transition-all duration-300" />
        <div className="absolute top-[30%] right-[-15%] w-[45vw] h-[45vw] rounded-full bg-[#260D14]/8 dark:bg-[#260D14]/30 blur-[140px] transition-all duration-300" />
        <div className="absolute bottom-[10%] left-[20%] w-[40vw] h-[40vw] rounded-full bg-[#E5B869]/10 dark:bg-[#E5B869]/8 blur-[130px] transition-all duration-300" />
        <div className="absolute top-[55%] left-[35%] w-[35vw] h-[35vw] rounded-full bg-[#FECDD6]/25 dark:opacity-0 blur-[100px] transition-all duration-300" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1">
          <HeroSection />
          <FeaturesSection />
          <FaqSection />
          <CtaSection />
        </main>
        <Footer />
        <Suspense fallback={null}>
          <LoginModal />
        </Suspense>
      </div>
    </div>
  );
}
