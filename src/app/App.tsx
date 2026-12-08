import { useEffect, useState } from 'react';
import { Copy } from '@/shared/i18n/Copy';
import { useI18n } from '@/shared/i18n/I18nProvider';
import { appConfig } from '@/shared/config/env';
import { usePortfolio } from '@/features/portfolio/data/queries';
import type { PortfolioRepository } from '@/features/portfolio/data/repository';
import type { ServiceId } from '@/features/portfolio/data/schema';
import { Header } from '@/features/portfolio/components/Header';
import { Hero } from '@/features/portfolio/components/Hero';
import { Highlights } from '@/features/portfolio/components/Highlights';
import { Expertise } from '@/features/portfolio/components/Expertise';
import { ExperienceSection } from '@/features/portfolio/components/ExperienceSection';
import { FreelanceSection } from '@/features/portfolio/components/FreelanceSection';
import { ServicesSection } from '@/features/portfolio/components/ServicesSection';
import { EducationSection } from '@/features/portfolio/components/EducationSection';
import { Footer } from '@/features/portfolio/components/Footer';
import { ContactSection } from '@/features/contact/ContactSection';
import type { ContactSelection } from '@/features/contact/ContactSection';

export function App({ repository }: { repository?: PortfolioRepository }) {
  const { locale, toggleLocale } = useI18n();
  const query = usePortfolio(repository);
  const [selection, setSelection] = useState<ContactSelection | null>(null);
  const [isCvSelectionMode, setIsCvSelectionMode] = useState(false);
  const [selectedExperienceIds, setSelectedExperienceIds] = useState<string[]>([]);
  const [printRequested, setPrintRequested] = useState(false);
  const name = query.data?.profile.name ?? 'Marco Mbella';

  useEffect(() => {
    if (!printRequested) return;
    window.print();
    setPrintRequested(false);
  }, [printRequested, selectedExperienceIds]);

  useEffect(() => {
    document.title = `${name} — ${locale === 'fr' ? 'Ingénieur logiciel & conseiller financier' : 'Software Engineer & Financial Advisor'}`;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (meta && query.data) meta.content = query.data.profile.bio[locale];
    if (appConfig.siteUrl) {
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
      canonical.href = appConfig.siteUrl;
    }
  }, [locale, name, query.data]);

  if (query.isPending || !query.data) return <main className="async-state">
    <button className="language" type="button" onClick={toggleLocale}>{locale === 'fr' ? 'EN' : 'FR'}</button>
    {query.isError ? <div role="alert"><h1>{locale === 'fr' ? 'Le contenu est indisponible.' : 'The content is unavailable.'}</h1><p>{locale === 'fr' ? 'Vérifiez la connexion ou réessayez.' : 'Check the connection or try again.'}</p><button className="button" type="button" onClick={() => void query.refetch()}>{locale === 'fr' ? 'Réessayer' : 'Try again'}</button></div> : <p role="status">{locale === 'fr' ? 'Chargement du portfolio…' : 'Loading the portfolio…'}</p>}
  </main>;

  const data = query.data;
  const selectedExperiences = data.experiences.filter(experience => selectedExperienceIds.includes(experience.id));
  function selectService(type: ServiceId) { setSelection(current => ({ type, revision: (current?.revision ?? 0) + 1 })); }
  function toggleExperience(id: string) {
    setSelectedExperienceIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }
  function selectAllExperiences() { setSelectedExperienceIds(data.experiences.map(experience => experience.id)); }
  function clearExperiences() { setSelectedExperienceIds([]); }
  function downloadLightCv() {
    setSelectedExperienceIds(data.experiences.filter(experience => experience.category === 'engineering').map(experience => experience.id));
    setPrintRequested(true);
  }

  return <>
    <a className="skip" href="#main"><Copy message="skip" /></a>
    <div className="portfolio-content">
      <Header name={data.profile.name} />
      {query.isError && <p className="refresh-warning" role="status">{locale === 'fr' ? 'La dernière version enregistrée du contenu est affichée.' : 'The last cached content is being displayed.'}</p>}
      <main id="main">
        <Hero profile={data.profile} onDownloadCv={downloadLightCv} />
        <Highlights items={data.highlights} />
        <Expertise items={data.skills} />
        <ExperienceSection
          items={data.experiences}
          selectedIds={selectedExperienceIds}
          isSelectionMode={isCvSelectionMode}
          onEnableSelection={() => { setSelectedExperienceIds([]); setIsCvSelectionMode(true); }}
          onExitSelection={() => { setIsCvSelectionMode(false); setSelectedExperienceIds([]); }}
          onDownload={() => window.print()}
          onToggle={toggleExperience}
          onSelectAll={selectAllExperiences}
          onClear={clearExperiences}
        />
        <FreelanceSection items={data.freelance} />
        <ServicesSection items={data.services} onSelect={selectService} />
        <EducationSection items={data.education} />
        <ContactSection profile={data.profile} selection={selection} />
      </main>
      <Footer profile={data.profile} onDownloadCv={downloadLightCv} />
    </div>
    <section className="print-cv" aria-label={locale === 'fr' ? 'Version imprimable du CV' : 'Printable résumé'}>
      <header className="print-cv-header">
        <h1>{data.profile.name}</h1>
        <p>{locale === 'fr' ? 'Ingénieur Backend & Platform' : 'Backend & Platform Engineer'} · {data.profile.location[locale]}</p>
        <p>{data.profile.email}</p>
        <h2>{locale === 'fr' ? 'Profil' : 'Profile'}</h2>
        <p>{data.profile.bio[locale]}</p>
      </header>
      <section>
        <h2>{locale === 'fr' ? 'Expériences professionnelles' : 'Professional Experience'}</h2>
        {selectedExperiences.length === 0 && <p>{locale === 'fr' ? 'Aucune expérience sélectionnée.' : 'No experience selected.'}</p>}
        {selectedExperiences.map(experience => <article className="print-experience" key={experience.id}>
          <div className="print-experience-heading">
            <h3>{experience.role[locale]} · {experience.company}</h3>
            <span>{experience.dates[locale]}</span>
          </div>
          <p className="print-location">{experience.location}</p>
          <p>{experience.summary[locale]}</p>
          <ul>{experience.contributions[locale].map((line, index) => <li key={index}>{line}</li>)}</ul>
          <p className="print-technologies"><strong>{locale === 'fr' ? 'Technologies :' : 'Technologies:'}</strong> {experience.technologies.map(item => item[locale]).join(' · ')}</p>
        </article>)}
      </section>
      <section className="print-skills">
        <h2>{locale === 'fr' ? 'Compétences techniques' : 'Technical Skills'}</h2>
        {data.skills.map(skill => <p key={skill.id}><strong>{skill.title[locale]}:</strong> {skill.technologies.join(' · ')}</p>)}
      </section>
      <section className="print-education">
        <h2>{locale === 'fr' ? 'Formation & certifications' : 'Education & Certifications'}</h2>
        {data.education.map(item => <p key={item.id}><strong>{item.title[locale]}</strong> · {item.dates[locale]} · {item.description[locale].join(' · ')}</p>)}
      </section>
    </section>
  </>;
}
