import { useState } from 'react';
import { Copy } from '@/shared/i18n/Copy';
import { useI18n } from '@/shared/i18n/I18nProvider';
import type { CopyKey } from '@/shared/i18n/I18nProvider';
import type { Portfolio } from '../data/schema';
import { SectionHeading } from './SectionHeading';

type Filter = 'all' | 'engineering' | 'finance';
const filters: readonly { value: Filter; label: CopyKey }[] = [{ value: 'all', label: 'filterAll' }, { value: 'engineering', label: 'filterEngineering' }, { value: 'finance', label: 'filterFinance' }];

type Props = {
  items: Portfolio['experiences'];
  selectedIds: string[];
  isSelectionMode: boolean;
  onEnableSelection: () => void;
  onExitSelection: () => void;
  onDownload: () => void;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function ExperienceSection({ items, selectedIds, isSelectionMode, onEnableSelection, onExitSelection, onDownload, onToggle, onSelectAll, onClear }: Props) {
  const { locale, text } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');
  const visible = items.filter(item => filter === 'all' || item.category === filter);
  const allSelected = selectedIds.length === items.length;

  return <section className={`section experience-section${isSelectionMode ? ' selection-mode' : ''}`} id="parcours" aria-labelledby="experience-title">
    <div className="wrap">
      <SectionHeading id="experience-title" eyebrow="experienceEyebrow" title="experienceTitle">
        <div className="experience-controls">
          <div className="filters" role="group" aria-label={text('filterLabel')}>
            {filters.map(item => <button type="button" key={item.value} className={filter === item.value ? 'active' : undefined} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}><Copy message={item.label} /></button>)}
          </div>
          {!isSelectionMode ? <button className="cv-selection-trigger" type="button" onClick={onEnableSelection} aria-label={locale === 'fr' ? 'Activer la sélection des expériences pour le CV' : 'Enable experience selection for résumé'} title={locale === 'fr' ? 'Personnaliser le CV' : 'Customize résumé'}>
            <span aria-hidden="true">⋮</span>
          </button> : <div className="cv-selection-panel">
            <div className="cv-selection-toolbar">
              <span className="cv-selection-count">{locale === 'fr' ? `${selectedIds.length} expérience(s) retenue(s)` : `${selectedIds.length} experience(s) selected`}</span>
              <button type="button" onClick={onSelectAll} disabled={allSelected}>{locale === 'fr' ? 'Tout inclure' : 'Select all'}</button>
              <button type="button" onClick={onClear} disabled={selectedIds.length === 0}>{locale === 'fr' ? 'Tout retirer' : 'Clear all'}</button>
              <button type="button" className="cv-selection-exit" onClick={onExitSelection}>{locale === 'fr' ? 'Fermer' : 'Close'}</button>
            </div>
            <button className="button button-small" type="button" onClick={onDownload} disabled={selectedIds.length === 0}>
              <span>{locale === 'fr' ? 'Télécharger le CV personnalisé' : 'Download customized résumé'}</span><span aria-hidden="true">↓</span>
            </button>
          </div>}
        </div>
      </SectionHeading>
      <p className="sr-only" role="status" aria-live="polite">{locale === 'fr' ? `${visible.length} expérience(s) affichée(s). ${selectedIds.length} sélectionnée(s) pour le CV.` : `${visible.length} experience(s) shown. ${selectedIds.length} selected for the résumé.`}</p>
      <div className="timeline">{visible.map(item => {
        const isSelected = selectedIds.includes(item.id);
        return <article className={`experience${isSelectionMode ? (isSelected ? ' is-included' : ' is-excluded') : ''}`} key={item.id}>
          <div className="experience-date">
            {isSelectionMode && <label className="cv-experience-toggle">
              <input type="checkbox" checked={isSelected} onChange={() => onToggle(item.id)} />
              <span>{locale === 'fr' ? 'Inclure dans le CV' : 'Include in résumé'}</span>
            </label>}
            {item.current && <span className="current-tag"><Copy message="current" /></span>}
            <span>{item.dates[locale]}</span><small>{item.location}</small>
          </div>
          <div className="experience-body">
            <div className="experience-heading"><div><p className="company">{item.company}</p><h3>{item.role[locale]}</h3></div><span className="experience-arrow" aria-hidden="true">↗</span></div>
            <p>{item.summary[locale]}</p>
            <details open={item.id === 'saegus' ? true : undefined}><summary><Copy message="missionDetails" /></summary><ul>{item.contributions[locale].map((line, index) => <li key={index}>{line}</li>)}</ul></details>
            <div className="tags">{item.technologies.map((tag, index) => <span key={index}>{tag[locale]}</span>)}</div>
          </div>
        </article>;
      })}</div>
    </div>
  </section>;
}
