import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '@/shared/i18n/I18nProvider';
import portfolio from '../data/portfolio.json';
import { portfolioSchema } from '../data/schema';

const experiences = portfolioSchema.parse(portfolio).experiences;
import { ExperienceSection } from './ExperienceSection';

function renderSection() {
  const handlers = {
    onEnableSelection: vi.fn(),
    onExitSelection: vi.fn(),
    onDownload: vi.fn(),
    onToggle: vi.fn(),
    onSelectAll: vi.fn(),
    onClear: vi.fn(),
  };
  function Harness() {
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    return <I18nProvider>
      <ExperienceSection
        items={experiences}
        selectedIds={selectedIds}
        isSelectionMode={selectionMode}
        onEnableSelection={() => { handlers.onEnableSelection(); setSelectionMode(true); }}
        onExitSelection={() => { handlers.onExitSelection(); setSelectionMode(false); }}
        onDownload={handlers.onDownload}
        onToggle={(id) => {
          handlers.onToggle(id);
          setSelectedIds(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
        }}
        onSelectAll={() => { handlers.onSelectAll(); setSelectedIds(experiences.map(item => item.id)); }}
        onClear={() => { handlers.onClear(); setSelectedIds([]); }}
      />
    </I18nProvider>;
  }
  return { ...render(<Harness />), handlers };
}

describe('ExperienceSection CV selection', () => {
  it('keeps experience checkboxes hidden until selection mode is enabled', () => {
    renderSection();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activer la sélection des expériences pour le CV' })).toBeInTheDocument();
  });

  it('enables selection mode and disables download while nothing is selected', () => {
    const { handlers } = renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Activer la sélection des expériences pour le CV' }));
    expect(handlers.onEnableSelection).toHaveBeenCalledOnce();
    expect(screen.getByText('0 expérience(s) retenue(s)')).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(experiences.length);
    expect(screen.getByRole('button', { name: 'Télécharger le CV personnalisé' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Tout inclure' })).toBeEnabled();
  });

  it('forwards individual selection, select-all, clear and exit actions', () => {
    const { handlers } = renderSection();
    fireEvent.click(screen.getByRole('button', { name: 'Activer la sélection des expériences pour le CV' }));
    fireEvent.click(screen.getAllByRole('checkbox')[0]!);
    fireEvent.click(screen.getByRole('button', { name: 'Tout inclure' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tout retirer' }));
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    expect(handlers.onToggle).toHaveBeenCalledWith(experiences[0]!.id);
    expect(handlers.onSelectAll).toHaveBeenCalledOnce();
    expect(handlers.onClear).toHaveBeenCalledOnce();
    expect(handlers.onExitSelection).toHaveBeenCalledOnce();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
