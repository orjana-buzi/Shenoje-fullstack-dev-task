import { expect, test } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi } from '../test-support/api.js';
import { renderPage } from '../test-support/renderPage.jsx';

const trashedNote = { id: 5, title: 'Retrospektiva', trashedAt: '2026-10-28T12:49:00.000Z' };
const deleteRequest = 'DELETE /trash/5';

const openTrash = async () => {
  const requests = mockApi({ 'GET /trash': { notes: [trashedNote] }, [deleteRequest]: {} });
  renderPage('/trash');
  await screen.findByText('Retrospektiva');
  return requests;
};

const getButton = (name) => screen.getByRole('button', { name });

test('deleting permanently needs a second click', async () => {
  const requests = await openTrash();

  await userEvent.click(getButton('Fshi përgjithmonë'));
  expect(requests).not.toContain(deleteRequest);

  await userEvent.click(getButton('Konfirmo fshirjen'));
  expect(await screen.findByText('Shënimi u fshi përgjithmonë')).toBeTruthy();
  expect(requests).toContain(deleteRequest);
});

test('a double click or Escape does not delete', async () => {
  const requests = await openTrash();

  await userEvent.dblClick(getButton('Fshi përgjithmonë'));
  expect(getButton('Konfirmo fshirjen')).toBeTruthy();

  await userEvent.keyboard('{Escape}');
  expect(getButton('Fshi përgjithmonë')).toBeTruthy();
  expect(requests).not.toContain(deleteRequest);
});
