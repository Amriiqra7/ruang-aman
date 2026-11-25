import toast from 'react-hot-toast';

// Wraps a mutation (POST/PUT/DELETE) in a promise toast. Returns ok so the
// caller can decide whether to re-fetch. Never throws.
export async function withToast(promise, { loading, success }) {
  try {
    const result = await toast.promise(promise, {
      loading,
      success: (r) => (typeof success === 'function' ? success(r) : success),
      error: (e) => e?.message || 'Terjadi kesalahan. Coba lagi.',
    });
    return { ok: true, result };
  } catch (error) {
    return { ok: false, error };
  }
}