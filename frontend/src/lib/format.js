// Not every browser has Albanian month names.
const MONTHS = [
  'janar',
  'shkurt',
  'mars',
  'prill',
  'maj',
  'qershor',
  'korrik',
  'gusht',
  'shtator',
  'tetor',
  'nëntor',
  'dhjetor',
];

export const formatDate = (isoDate) => {
  const date = new Date(isoDate);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatTime = (isoDate) => {
  const date = new Date(isoDate);
  return [date.getHours(), date.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
};

export const formatDuration = (seconds) => `${Math.round(seconds / 60)} min`;

export const formatMeeting = ({ meetingAt, durationSec }) =>
  [formatDate(meetingAt), formatTime(meetingAt), formatDuration(durationSec)].join(' · ');

export const formatTimeAgo = (isoDate) => {
  const minutes = Math.floor((Date.now() - new Date(isoDate)) / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'tani';
  if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minutë' : 'minuta'} më parë`;
  if (hours < 24) return `${hours} orë më parë`;
  if (days < 30) return `${days} ditë më parë`;
  return `më ${formatDate(isoDate)}`;
};
