import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Applications } from './Applications';

const { get } = vi.hoisted(() => ({ get: vi.fn().mockResolvedValue({ data: { data: { items: [], pagination: { page: 1, pages: 0, total: 0 } } } }) }));
vi.mock('../../lib/api', () => ({ api: { get }, messageOf: () => 'Request failed' }));

it('sends the entered search term and status to the applications endpoint', async () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={queryClient}><MemoryRouter><Applications/></MemoryRouter></QueryClientProvider>);
  fireEvent.change(screen.getByRole('textbox', { name: 'Search applications' }), { target: { value: 'Acme' } });
  fireEvent.change(screen.getByRole('combobox', { name: 'Filter by status' }), { target: { value: 'Applied' } });
  await waitFor(() => expect(get).toHaveBeenCalledWith('/applications', { params: { search: 'Acme', status: 'Applied', sort: 'updatedAt', page: 1, limit: 10 } }));
});
