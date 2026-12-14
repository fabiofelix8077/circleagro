import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';
import { AuthContext } from '../../context/AuthContext.jsx';
import Login from './Login.jsx';

// Contexto mínimo: sem sessão, para o formulário de login ser renderizado.
const semSessao = { utilizador: null, estado: 'pronto', entrar: async () => {}, registar: async () => {}, sair: () => {}, tentarNovamente: async () => {} };

function renderizarEmEcraEstreito() {
  return render(
    <AuthContext.Provider value={semSessao}>
      <MemoryRouter initialEntries={['/entrar']}>
        <div style={{ width: '375px' }} data-testid="ecra">
          <Login />
        </div>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Login a 375 px', () => {
  test('o formulário renderiza sem largura fixa maior que o ecrã', () => {
    renderizarEmEcraEstreito();
    const seccao = screen.getByRole('heading', { name: 'Entrar' }).closest('section');
    // A secção usa max-width (não width fixa), por isso adapta-se ao contentor de 375 px.
    expect(seccao.className).toContain('max-w-md');
    expect(seccao.className).not.toMatch(/(^|\s)w-\[/);
    expect(seccao.className).not.toMatch(/(^|\s)w-(\d+)(\s|$)/);
  });

  test('o botão Entrar e os campos estão presentes e acessíveis', () => {
    renderizarEmEcraEstreito();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Palavra-passe')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeVisible();
  });
});
