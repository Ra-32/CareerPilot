import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ApplicationForm } from './ApplicationForm';

vi.mock('../../app/ToastContext', () => ({ useToast: () => vi.fn() }));
it('requires company and job title before an application can be submitted', async () => {
  const client = new QueryClient();
  render(<QueryClientProvider client={client}><MemoryRouter><ApplicationForm/></MemoryRouter></QueryClientProvider>);
  fireEvent.click(screen.getByRole('button', { name: /create application/i }));
  expect(await screen.findByText('Company is required')).toBeInTheDocument();
  expect(await screen.findByText('Job title is required')).toBeInTheDocument();
});
