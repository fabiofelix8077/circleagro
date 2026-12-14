import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Desmonta os componentes entre testes, para não haver estado partilhado entre eles.
// Os testes atuais não dependem de localStorage, por isso não o limpam aqui
// (o localStorage do jsdom não está disponível de forma fiável neste ambiente).
afterEach(() => {
  cleanup();
});
