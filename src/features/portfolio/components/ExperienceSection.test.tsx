import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '@/shared/i18n/I18nProvider';
import portfolio from '../data/portfolio.json';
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
  const view = render(
    <I18nProvider>
      <ExperienceSection
        items={portfolio.experiences}
        selectedIds={[]}
        isSelectionMode={false}
        {...handlers}
      />
    </I18nProvider>,
  );
  return { ...view, handlers };
}

describe('ExperienceSection CV selection', () => {
  it('keeps experience checkboxes hidden until selection mode is enabled', () => {
    renderSection();

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activer la sélection des expériences pour le CV' })).toBeInTheDocument();
  });

  it('enables selection mode and exposes selection actions', () => {
    const { handlers } = renderSection();

    fireEvent.click(screen.getByRole('button', { name: 'Activer la sélection des expériences pour le CV' }));

    expect(handlers.onEnableSelection).toHaveBeenCalledOnce();
    expect(screen.getByText('0 expérience(s) retenue(s)')).toBeInTheDocument();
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

    expect(handlers.onToggle).toHaveBeenCalledWith(portfolio.experiences[0]!.id);
    expect(handlers.onSelectAll).toHaveBeenCalledOnce();
    expect(handlers.onClear).toHaveBeenCalledOnce();
    expect(handlers.onExitSelection).toHaveBeenCalledOnce();
  });
});
