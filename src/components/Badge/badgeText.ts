/**
 * The text a badge shows: the count, or "max+" past max. With `more` it leads with a plus ("+2": two more than are
 * shown); past max it keeps the one plus, at the end. No React here: the React Badge and the React Native one
 * (@nurvus/native) share it.
 */
export const badgeText = (count: number, max = 99, more = false) => (count > max ? `${max}+` : `${more ? '+' : ''}${count}`);

/** What a `more` badge says to a screen reader when it is given no label of its own: "2 more". */
export const moreLabel = (count: number) => `${count} more`;
