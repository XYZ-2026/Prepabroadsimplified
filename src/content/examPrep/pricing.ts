/** Prep kit price in rupees, and how much of a kit is open without paying. Safe to import in the browser. */
export const KIT_PRICE = 500;
export const KIT_FULL_PRICE = 1000;
export const FREE_SHARE = 0.25;

/**
 * The videos are other teachers' work, embedded from YouTube, and YouTube's developer policies do not allow
 * charging people to watch an embedded video. Set this to false to keep every video open and
 * lock only the notes, practice questions and full mocks.
 */
export const LOCK_VIDEOS = true;

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
export const unlockUrl = (examId: string) => `/exam-prep/${examId}#unlock`;
