import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '../../../i18n';
import { ScoutingCopilotProvider } from '../context/ScoutingCopilotContext';
import { ScoutingCopilotWidget } from '../components/ScoutingCopilotWidget';

function renderCopilot() {
  return render(
    <MemoryRouter>
      <ScoutingCopilotProvider>
        <ScoutingCopilotWidget />
      </ScoutingCopilotProvider>
    </MemoryRouter>,
  );
}

describe('ScoutingCopilotWidget', () => {
  it('opens drawer and answers niche player academy, terrain, and formation questions', async () => {
    renderCopilot();

    fireEvent.click(screen.getByRole('button', { name: 'Recruiter Copilot' }));
    expect(screen.getByRole('dialog', { name: 'MercatoIQ Recruiter Copilot' })).toBeInTheDocument();

    const input = screen.getByPlaceholderText(
      'Ask about terrain, academy, formation, or compare two players...',
    );
    fireEvent.change(input, {
      target: { value: 'Where did Kylian Mbappé train and what formation?' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(
        screen.getAllByText(/INF Clairefontaine & AS Monaco Academy/i).length,
      ).toBeGreaterThanOrEqual(1);
    });
    expect(screen.getAllByText(/4-3-3/).length).toBeGreaterThanOrEqual(1);
  });

  it('answers head-to-head player comparisons with grounded metrics', async () => {
    renderCopilot();
    fireEvent.click(screen.getByRole('button', { name: 'Recruiter Copilot' }));

    fireEvent.click(screen.getByRole('button', { name: 'Compare Mbappé and Bellingham' }));

    await waitFor(() => {
      expect(screen.getByText(/Tactical head-to-head Kylian Mbappé vs Jude Bellingham/i)).toBeInTheDocument();
    });
  });
});
