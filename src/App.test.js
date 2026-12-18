import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the Bilgi Arena admin login page', () => {
  window.history.pushState({}, 'Login', '/login');
  render(<App />);
  expect(screen.getByRole('heading', { name: /bilgi arena/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /giriş yap/i })).toBeInTheDocument();
});
