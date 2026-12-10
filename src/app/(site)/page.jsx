// Home page: puts the landing sections together in order.
import CTA from "@/components/sections/CTA";
import Features from "@/components/sections/Features";
import Hero from "@/components/sections/Hero";
import HowItWorks from "@/components/sections/HowItWorks";
import SecurityAlgorithms from "@/components/sections/SecurityAlgorithms";

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <SecurityAlgorithms />
      <CTA />
    </>
  );
}
