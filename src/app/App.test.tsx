import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { AppProviders } from './AppProviders';
import { createPortfolioRepository } from '@/features/portfolio/data/repository';

const config = { dataSource: 'bundled', apiBaseUrl: '', portfolioEndpoint: '/portfolio', siteUrl: '' } as const;
function renderApp() { return render(<AppProviders><App repository={createPortfolioRepository(config)} /></AppProviders>); }

describe('portfolio interactions', () => {
  it('renders preserved sections and switches the complete page to English', () => {
    const { container } = renderApp();
    expect(container.querySelectorAll('.profile-strip svg')).toHaveLength(4);
    expect(screen.getByText('4 ans')).toBeInTheDocument();
    expect(screen.getByText('Norauto International')).toBeInTheDocument();
    expect(container.querySelector('.hero .cv-download-button')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));
    expect(screen.getByText('4 years')).toBeInTheDocument();
    expect(screen.getByText('Since 2025')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByRole('heading', { name: /Backend & Platform Engineer/ })).toBeInTheDocument();
  });
  it('filters experience without altering the source records', () => {
    const { container } = renderApp();
    const filters = screen.getByRole('group', { name: 'Filtrer les expériences' });
    expect(container.querySelectorAll('.experience')).toHaveLength(5);
    fireEvent.click(within(filters).getByRole('button', { name: 'Finance' }));
    expect(container.querySelectorAll('.experience')).toHaveLength(1);
    expect(screen.getByText('Smart Engine Advisory')).toBeInTheDocument();
    fireEvent.click(within(filters).getByRole('button', { name: 'Ingénierie' }));
    expect(container.querySelectorAll('.experience')).toHaveLength(4);
    fireEvent.click(within(filters).getByRole('button', { name: 'Tout' }));
    expect(container.querySelectorAll('.experience')).toHaveLength(5);
  });
  it('preselects services, composes an email draft, and preserves inputs when editing', () => {
    renderApp();
    fireEvent.click(screen.getByRole('link', { name: /Échanger sur vos objectifs/ }));
    expect(screen.getByLabelText('Le sujet')).toHaveValue('finance');
    fireEvent.change(screen.getByLabelText('Votre nom'), { target: { value: 'Céline' } });
    fireEvent.change(screen.getByLabelText('Votre idée ou votre besoin'), { target: { value: 'Une idée & un objectif.' } });
    fireEvent.click(screen.getByRole('button', { name: /Préparer l’email/ }));
    const link = screen.getByRole('link', { name: /Ouvrir la messagerie/ });
    const href = new URL(link.getAttribute('href') ?? '');
    expect(href.pathname).toBe('marcombella.pro@gmail.com');
    expect(href.searchParams.get('body')).toContain('Une idée & un objectif.');
    expect(href.searchParams.get('subject')).toContain('Accompagnement financier');
    fireEvent.click(screen.getByRole('button', { name: 'Modifier' }));
    expect(screen.getByLabelText('Votre nom')).toHaveValue('Céline');
    expect(screen.getByLabelText('Votre idée ou votre besoin')).toHaveValue('Une idée & un objectif.');
  });
  it('exposes a retry action when the repository fails', async () => {
    render(<AppProviders><App repository={{ initialData: undefined, read: async () => { throw new ApiErrorForTest(); } }} /></AppProviders>);
    expect(await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 5000 })).toBeInTheDocument();
  });
  it('prints only engineering experience in the French light CV', async () => {
    const { container } = renderApp();
    vi.stubGlobal('print', vi.fn());
    fireEvent.click(container.querySelector('.hero .cv-download-button')!);
    await waitFor(() => expect(window.print).toHaveBeenCalledOnce());
    expect(container.querySelector('.print-cv-header')?.textContent).toContain('Ingénieur Backend & Platform');
    expect(container.querySelectorAll('.print-experience')).toHaveLength(4);
    expect(container.querySelector('.print-cv')?.textContent).not.toContain('Smart Engine Advisory');
    expect(container.querySelector('.print-experience')?.textContent).toContain('SAEGUS');
  });
  it('uses the active English locale when printing the light CV', async () => {
    const { container } = renderApp();
    vi.stubGlobal('print', vi.fn());
    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));
    fireEvent.click(container.querySelector('.hero .cv-download-button')!);
    await waitFor(() => expect(window.print).toHaveBeenCalledOnce());
    expect(container.querySelector('.print-cv-header')?.textContent).toContain('Backend & Platform Engineer');
    expect(container.querySelector('.print-cv')?.textContent).toContain('Professional Experience');
    expect(container.querySelector('.print-experience')?.textContent).toContain('SAEGUS');
    expect(container.querySelector('.print-cv')?.textContent).not.toContain('Smart Engine Advisory');
  });

});
class ApiErrorForTest extends Error { }
