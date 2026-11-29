import toast from 'react-hot-toast';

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