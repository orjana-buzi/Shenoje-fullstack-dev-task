import { expect, test } from 'vitest';
import { screen, within } from '@testing-library/react';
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

test('a note can be restored', async () => {
  const requests = mockApi({ 'GET /trash': { notes: [trashedNote] }, 'POST /trash/5/restore': {} });
  renderPage('/trash');

  await userEvent.click(await screen.findByRole('button', { name: 'Rikthe' }));
  expect(await screen.findByText('Shënimi u rikthye')).toBeTruthy();
  expect(requests).toContain('POST /trash/5/restore');
});

test('bulk delete needs a second click and keeps the failed note selected', async () => {
  const requests = mockApi({
    'GET /trash': { notes: [trashedNote, { ...trashedNote, id: 6, title: 'Buxheti' }] },
    'DELETE /trash/5': {},
    'DELETE /trash/6': { status: 500, message: 'Ndodhi një gabim në server.' },
  });
  renderPage('/trash');

  await userEvent.click(await screen.findByRole('checkbox', { name: 'Zgjidh të gjitha' }));
  const toolbar = within(screen.getByRole('group', { name: 'Shënimet e zgjedhura' }));
  await userEvent.click(toolbar.getByRole('button', { name: 'Fshi përgjithmonë' }));
  expect(requests).not.toContain('DELETE /trash/5');

  // The reload after the delete.
  mockApi({
    'GET /trash': { notes: [{ ...trashedNote, id: 6, title: 'Buxheti' }] },
    'DELETE /trash/5': {},
    'DELETE /trash/6': { status: 500, message: 'Ndodhi një gabim në server.' },
  });
  await userEvent.click(toolbar.getByRole('button', { name: 'Konfirmo fshirjen' }));

  expect(await screen.findByText('1 shënim u fshi përgjithmonë, 1 dështoi')).toBeTruthy();
  expect(screen.getByText('Ndodhi një gabim në server.')).toBeTruthy();
  expect(screen.queryByText('Retrospektiva')).toBeNull();
  expect(screen.getByRole('checkbox', { name: 'Buxheti' }).checked).toBe(true);
});
