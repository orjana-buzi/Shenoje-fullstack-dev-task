import { expect, test, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getDraftKey } from '../src/lib/drafts.js';
import { currentUser, mockApi } from '../test-support/api.js';
import { renderPage } from '../test-support/renderPage.jsx';

const ownNote = {
  id: 7,
  title: 'Takimi javor',
  body: 'Teksti i ruajtur',
  meetingAt: '2026-11-03T05:30:00.000Z',
  durationSec: 1500,
  updatedAt: '2026-11-03T06:00:00.000Z',
  ownerName: currentUser.name,
  isOwner: true,
};
const sharedNote = { ...ownNote, ownerName: 'Besnik Hoxha', isOwner: false };

const openNote = (note, replies) => {
  const requests = mockApi({ 'GET /notes/7': { note }, 'GET /notes': { notes: [] }, ...replies });
  return { requests, ...renderPage('/notes/7') };
};

const findTitle = () => screen.findByRole('textbox', { name: 'Titulli' });
const clickButton = (name) => userEvent.click(screen.getByRole('button', { name }));

test('HTML in a note is shown as text and unsafe links are dropped', async () => {
  const html = '<script>alert("xss")</script>';
  const body = `Teksti ${html}\n\n<img src="x" onerror="alert(1)">\n\n[lidhja](javascript:alert(1))`;
  const { container } = openNote({ ...sharedNote, body });

  expect(await screen.findByText(`Teksti ${html}`)).toBeTruthy();
  expect(container.querySelector('script, img')).toBeNull();
  expect(screen.getByText('lidhja').getAttribute('href')).toBe('');
});

test('a shared note is read-only', async () => {
  openNote({ ...sharedNote, body: '**Vendimi**' });

  expect((await screen.findByText('Vendimi')).tagName).toBe('STRONG');
  expect(screen.getByText('Besnik Hoxha').parentElement.textContent).toBe(
    'Ndarë nga Besnik Hoxha · Vetëm për lexim',
  );
  expect(screen.queryByRole('textbox')).toBeNull();
  expect(screen.queryByRole('button')).toBeNull();
});

test('a validation error from the API shows under its field and keeps the text', async () => {
  const message = 'Titulli nuk mund të jetë bosh.';
  openNote(ownNote, { 'PATCH /notes/7': { status: 400, message, errors: { title: message } } });

  const title = await findTitle();
  await userEvent.clear(title);
  await userEvent.type(screen.getByRole('textbox', { name: 'Përmbajtja' }), ' dhe më shumë');
  await clickButton('Ruaj');

  const error = await screen.findByRole('alert');
  expect(error.textContent).toBe(message);
  expect(title.getAttribute('aria-describedby')).toBe(error.id);
  expect(screen.getByRole('textbox', { name: 'Përmbajtja' }).value).toBe('Teksti i ruajtur dhe më shumë');
});

test('leaving with unsaved changes asks first', async () => {
  openNote(ownNote);
  await userEvent.type(await findTitle(), '!');
  const backLink = screen.getByRole('link', { name: /Shënimet e mia/ });

  await userEvent.click(backLink);
  await clickButton('Qëndro');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect((await findTitle()).value).toBe('Takimi javor!');

  await userEvent.click(backLink);
  await clickButton('Vazhdo pa ruajtur');
  expect(await screen.findByText('Nuk keni asnjë shënim')).toBeTruthy();
});

test('trashing a note with unsaved changes asks first', async () => {
  const { requests } = openNote(ownNote, { 'DELETE /notes/7': {} });
  await userEvent.type(await findTitle(), '!');

  await clickButton('Hidhe në kosh');
  expect(await screen.findByRole('dialog')).toBeTruthy();
  expect(requests).not.toContain('DELETE /notes/7');

  await clickButton('Vazhdo pa ruajtur');
  expect(await screen.findByText('Nuk keni asnjë shënim')).toBeTruthy();
  expect(requests).toContain('DELETE /notes/7');
});

test('leaving after a save does not ask', async () => {
  const { requests } = openNote(ownNote, {
    'PATCH /notes/7': { note: { ...ownNote, title: 'Takimi javor!' } },
  });
  await userEvent.type(await findTitle(), '!');
  await clickButton('Ruaj');
  await screen.findByText('Shënimi u ruajt');
  expect(requests).toContain('PATCH /notes/7');

  await userEvent.click(screen.getByRole('link', { name: /Shënimet e mia/ }));
  expect(await screen.findByText('Nuk keni asnjë shënim')).toBeTruthy();
});

test('text left behind by a refresh can be continued', async () => {
  const draft = { title: 'Titulli i ri', body: 'Teksti i paruajtur' };
  localStorage.setItem(getDraftKey(currentUser.id, ownNote.id), JSON.stringify(draft));
  openNote(ownNote);

  await screen.findByRole('dialog');
  await clickButton('Vazhdo');
  await waitFor(() => expect(screen.getByRole('textbox', { name: 'Titulli' }).value).toBe(draft.title));
  expect(screen.getByRole('textbox', { name: 'Përmbajtja' }).value).toBe(draft.body);
});

test('a note still opens when the browser blocks localStorage', async () => {
  const blocked = () => {
    throw new DOMException('Access denied', 'SecurityError');
  };
  vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked, clear: () => {} });
  openNote(ownNote);

  const title = await findTitle();
  await userEvent.type(title, '!');
  expect(title.value).toBe('Takimi javor!');
});

test('a damaged draft is ignored', async () => {
  localStorage.setItem(getDraftKey(currentUser.id, ownNote.id), '{}');
  openNote(ownNote);

  expect((await findTitle()).value).toBe('Takimi javor');
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('a note that fails to load shows the message from the API and can be retried', async () => {
  const message = 'Shënimi nuk u gjet.';
  openNote(ownNote, { 'GET /notes/7': { status: 404, message } });
  expect(await screen.findByText(message)).toBeTruthy();

  mockApi({ 'GET /notes/7': { note: ownNote } });
  await clickButton('Provo përsëri');
  expect((await findTitle()).value).toBe('Takimi javor');
});
