import React, { useEffect, useMemo } from 'react';
import { usePortfolio } from '../hooks/usePortfolio';
import { useLanguage } from '../hooks/useLanguage';
import { Navbar, type NavItem } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { ScrollProgress } from '../components/motion/ScrollProgress';
import { AmbientBackground } from '../components/ui/AmbientBackground';
import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { Education } from '../sections/Education';
import { Projects } from '../sections/Projects';
import { Achievements } from '../sections/Achievements';
import { Skills } from '../sections/Skills';
import { Certificates } from '../sections/Certificates';
import { Gallery } from '../sections/Gallery';
import { Interests } from '../sections/Interests';
import { Contact } from '../sections/Contact';

export const HomePage: React.FC = () => {
  const { data } = usePortfolio();
  const { l, language } = useLanguage();

  const navItems = useMemo<NavItem[]>(() => {
    const p = data.profile;
    const hasAbout = [p.fullBiography, p.academicJourney, p.personalPhilosophy, p.futureAmbitions].some(
      (x) => l(x)
    );
    const all: (NavItem & { show: boolean })[] = [
      { id: 'about', labelKey: 'about', show: hasAbout },
      { id: 'education', labelKey: 'education', show: data.education.length > 0 },
      { id: 'projects', labelKey: 'projects', show: data.projects.length > 0 },
      { id: 'achievements', labelKey: 'achievements', show: data.achievements.length > 0 },
      { id: 'skills', labelKey: 'skills', show: data.skills.length > 0 },
      { id: 'certificates', labelKey: 'certificates', show: data.certificates.length > 0 },
      { id: 'gallery', labelKey: 'gallery', show: data.gallery.length > 0 },
      { id: 'interests', labelKey: 'interests', show: data.interests.length > 0 },
      { id: 'contact', labelKey: 'contact', show: data.socialLinks.length > 0 },
    ];
    return all.filter((i) => i.show).map(({ id, labelKey }) => ({ id, labelKey }));
  }, [data, l]);

  useEffect(() => {
    const name = l(data.profile.fullName);
    document.title = `${name} — ${language === 'uz' ? 'Akademik Portfel' : 'Academic Portfolio'}`;
  }, [data.profile.fullName, language, l]);

  // URL dagi #bo'lim ga sahifa yuklanganda o'tish
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const timer = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="portfolio-canvas relative min-h-screen overflow-x-clip">
      <ScrollProgress />
      <AmbientBackground />
      <Navbar items={navItems} name={l(data.profile.fullName)} />
      <main className="relative z-10">
        <Hero />
        <About />
        <Education />
        <Projects />
        <Achievements />
        <Skills />
        <Certificates />
        <Gallery />
        <Interests />
        <Contact />
      </main>
      <Footer />
    </div>
  );
};
