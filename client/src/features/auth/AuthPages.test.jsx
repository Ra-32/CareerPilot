import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Login, Register } from './AuthPages';

const { login, register } = vi.hoisted(() => ({ login: vi.fn().mockResolvedValue(undefined), register: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../../app/AuthContext', () => ({ useAuth: () => ({ user: null, ready: true, login, register }) }));

describe('authentication forms', () => {
  it('shows required field errors on login', async () => {
    render(<MemoryRouter><Login/></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(await screen.findByText('Password is required')).toBeInTheDocument();
  });
  it('submits valid login details', async () => {
    render(<MemoryRouter><Login/></MemoryRouter>);
    fireEvent.change(screen.getByPlaceholderText('alex@example.com'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), { target: { value: 'Password123456' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => expect(login).toHaveBeenCalledWith({ email: 'alex@example.com', password: 'Password123456' }));
  });
  it('requires a strong registration password', async () => {
    render(<MemoryRouter><Register/></MemoryRouter>);
    fireEvent.change(screen.getByPlaceholderText('Alex Morgan'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByPlaceholderText('alex@example.com'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('At least 12 characters'), { target: { value: 'weak' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('Use at least 12 characters')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });
});
