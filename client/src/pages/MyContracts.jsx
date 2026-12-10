import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaPlus } from 'react-icons/fa';
import { api, STATES } from '../utils/chain';
import { useT } from '../i18n.jsx';
import ContractCard from '../components/ContractCard';

export default function MyContracts() {
  const { t } = useT();
  const { currentUser } = useSelector((s) => s.user);
  const navigate = useNavigate();
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.mine().then(setList).catch((e) => setError(e.message));
  useEffect(() => { if (currentUser) load(); }, [currentUser]);

  if (!currentUser) {
    return (
      <main className='mx-auto max-w-xl px-4 py-20 text-center'>
        <p className='text-slate-600'>{t('mine.login')}</p>
        <Link to='/sign-in' className='mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white'>{t('nav.signin')}</Link>
      </main>
    );
  }

  const shown = list.filter((c) => filter === 'all' || c.mode === filter);
  const counts = { all: list.length, real: list.filter((c) => c.mode === 'real').length, sim: list.filter((c) => c.mode === 'sim').length };

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.update(editing._id, { status: editing.status, notes: editing.notes, title: editing.title });
      setEditing(null); load();
    } catch (err) { setError(err.message); }
  };
  const remove = async (c) => {
    if (!window.confirm(t('common.confirmDelete'))) return;
    try { await api.remove(c._id); load(); } catch (err) { setError(err.message); }
  };

  return (
    <main className='min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50'>
      <section className='mx-auto max-w-6xl px-4 pt-12 pb-6'>
        <div className='flex flex-wrap items-end justify-between gap-4'>
          <div>
            <h1 className='text-3xl font-extrabold text-slate-800 sm:text-4xl'>{t('mine.title')}</h1>
            <p className='mt-2 text-slate-600'>{t('mine.sub')}</p>
          </div>
          <Link to='/contractpage' className='inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white hover:bg-indigo-700'>
            <FaPlus /> {t('mine.new')}
          </Link>
        </div>
        <div className='mt-6 inline-flex rounded-xl bg-slate-200/70 p-1 text-sm'>
          {['all', 'real', 'sim'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-lg px-4 py-1.5 font-semibold ${filter === f ? 'bg-white text-indigo-700 shadow' : 'text-slate-600'}`}>
              {t(`mine.${f}`)} ({counts[f]})
            </button>
          ))}
        </div>
      </section>
      <section className='mx-auto max-w-6xl px-4 pb-16'>
        {error && <p className='mb-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700'>{error}</p>}
        {shown.length === 0 && <p className='text-slate-500'>{t('mine.empty')}</p>}
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {shown.map((c) => (
            <ContractCard key={c._id} c={c} onView={(v) => navigate(`/explorer?q=${v}`)} onEdit={setEditing} onDelete={remove} />
          ))}
        </div>
      </section>

      {editing && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4' onClick={() => setEditing(null)}>
          <form onSubmit={save} onClick={(e) => e.stopPropagation()} className='w-full max-w-md rounded-2xl bg-white p-6 shadow-xl'>
            <h2 className='mb-4 text-lg font-bold'>{t('common.edit')}</h2>
            <label className='mb-3 block text-sm'>Título
              <input className='mt-1 w-full rounded-lg border px-3 py-2' value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </label>
            <label className='mb-3 block text-sm'>{t('common.status')}
              <select className='mt-1 w-full rounded-lg border px-3 py-2' value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className='mb-4 block text-sm'>{t('common.notes')}
              <textarea rows={3} className='mt-1 w-full rounded-lg border px-3 py-2' value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            </label>
            <div className='flex justify-end gap-2'>
              <button type='button' onClick={() => setEditing(null)} className='rounded-lg px-4 py-2 text-slate-600'>{t('common.cancel')}</button>
              <button className='rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white'>{t('common.save')}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
