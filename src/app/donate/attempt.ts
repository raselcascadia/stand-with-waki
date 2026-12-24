// Serialize the reservation, before sending anything to the payment API.
// Releases must compare the reference so a late return cannot erase a newer one.
export async function reserveAttempt(
  key: string,
  valid: RegExp,
  retry: string | null
) {
  const reserve = () => {
    const id = retry || crypto.randomUUID();
    try {
      const saved = localStorage.getItem(key);
      if (saved && valid.test(saved) && saved !== retry)
        return { reference: saved, submit: false };
      localStorage.setItem(key, id);
      const winner = localStorage.getItem(key);
      if (winner && valid.test(winner) && winner !== id)
        return { reference: winner, submit: false };
    } catch {
      // Private browsing can disable persistent storage. Keep the in-tab ID.
    }
    return { reference: id, submit: true };
  };
  return navigator.locks ? navigator.locks.request(key, reserve) : reserve();
}
export function releaseAttempt(key: string, reference: string) {
  try {
    if (localStorage.getItem(key) === reference) localStorage.removeItem(key);
  } catch {
    /* Storage is optional. */
  }
}
