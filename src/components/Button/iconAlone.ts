/** A button with no label: nothing, false or an empty string. An icon alone is then square (8 Dec 2026). Shared by the React and the Respawn Button. */
export const iconAlone = (children: unknown): boolean => children === undefined || children === null || children === false || children === '';
