import { expect, test } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { currentUser, mockApi } from '../test-support/api.js';
import { renderPage } from '../test-support/renderPage.jsx';

const createCard = (id, title) => ({
  id,
  title,
  excerpt: '',
  meetingAt: '2026-11-03T05:30:00.000Z',
  durationSec: 1500,
  shareCount: 0,
});

const getTitles = () => screen.queryAllByRole('heading', { level: 2 }).map((title) => title.textContent);

test('search filters the notes by title', async () => {
  mockApi({
    'GET /notes': { notes: [createCard(1, 'Planifikimi i sprintit'), createCard(2, 'Buxheti i marketingut')] },
  });
  renderPage('/notes');
  await screen.findByText('Planifikimi i sprintit');
  expect(getTitles()).toEqual(['Planifikimi i sprintit', 'Buxheti i marketingut']);

  const search = screen.getByRole('searchbox');
  await userEvent.type(search, 'BUXHETI');
  expect(getTitles()).toEqual(['Buxheti i marketingut']);

  await userEvent.type(search, ' xyz');
  expect(getTitles()).toEqual([]);
  expect(screen.getByText('Asnjë shënim nuk u gjet')).toBeTruthy();
});

test("switching user loads the new user's notes", async () => {
  const notesByUser = {
    1: [createCard(1, 'Planifikimi i sprintit')],
    2: [createCard(2, 'Buxheti i marketingut')],
  };
  mockApi({
    'GET /users': { users: [currentUser, { id: 2, name: 'Besnik Hoxha' }] },
    'GET /notes': (userId) => ({ notes: notesByUser[userId] }),
  });
  renderPage('/notes');
  await screen.findByText('Planifikimi i sprintit');

  await userEvent.selectOptions(screen.getByLabelText('Përdoruesi'), 'Besnik Hoxha');
  await screen.findByText('Buxheti i marketingut');
  expect(getTitles()).toEqual(['Buxheti i marketingut']);
});
