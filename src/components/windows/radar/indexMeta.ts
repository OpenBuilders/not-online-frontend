/** The two ways in that Radar lists, as the stickers and the filter name them. */
export const ACCESS = {
  everyone: {
    label: 'For everyone',
    icon: 'public',
    tone: 'lime',
    hint: 'Anyone can apply: an open call, open show or competition, sometimes with a fee.',
  },
  apply: {
    label: 'Through apply',
    icon: 'edit_note',
    tone: 'pink',
    hint: 'An application with conditions: age, country, years of practice. Usually competitive.',
  },
} as const;
