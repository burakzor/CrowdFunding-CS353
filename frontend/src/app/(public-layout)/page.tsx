import CategorySection from './_components/CategorySection';
import CreatorsSection from './_components/CreatorsSection';
import EndingSoonSection from './_components/EndingSoonSection';
import HeroSection from './_components/HeroSection';
import HowItWorksSection from './_components/HowItWorksSection';

/** Signed-out home page. */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <EndingSoonSection />
      <HowItWorksSection />
      <CreatorsSection />
    </>
  );
}
