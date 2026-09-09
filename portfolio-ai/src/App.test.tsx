import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppRoutes } from './App';

function renderRoute(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('public portfolio', () => {
  it('shows curated non-medical fallback content when the home API is unavailable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    renderRoute('/');

    expect((await screen.findAllByText(/Enterprise Knowledge RAG/i)).length).toBeGreaterThan(0);
    expect(screen.getByText(/Showing curated portfolio content/i)).toBeInTheDocument();
  });

  it('keeps the AI Lab available with an empty curated catalog', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    renderRoute('/lab');

    expect(await screen.findByRole('heading', { name: /AI demonstrations/i })).toBeVisible();
    expect(screen.getByText(/No AI demos are currently published/i)).toBeVisible();

  });
});

describe('admin authentication gate', () => {
  it('keeps protected admin screens behind the login form', async () => {
    vi.stubGlobal('fetch', vi.fn().mockImplementation((input: RequestInfo | URL) => {
      if (String(input).includes('/auth/me')) {
        return Promise.resolve(new Response('', { status: 401 }));
      }
      return Promise.reject(new Error('Unexpected request'));
    }));

    renderRoute('/admin/projects');

    await waitFor(() => expect(screen.getByRole('heading', { name: /Admin sign in/i })).toBeVisible());
    expect(screen.queryByRole('heading', { name: /^Projects$/i })).not.toBeInTheDocument();
  });
});
