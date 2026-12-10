import { FaExternalLinkAlt, FaFlask, FaGlobeAmericas, FaSearch, FaEdit, FaTrash } from 'react-icons/fa';
import { explorers, short } from '../utils/chain';
import { useT } from '../i18n.jsx';

const statusColor = {
  Creado: 'bg-slate-100 text-slate-700',
  'Con fondos': 'bg-amber-100 text-amber-800',
  Completado: 'bg-emerald-100 text-emerald-800',
  Cancelado: 'bg-rose-100 text-rose-800',
};

export default function ContractCard({ c, onView, onEdit, onDelete }) {
  const { t } = useT();
  const real = c.mode === 'real';
  return (
    <article className='flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 transition hover:shadow-md'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <h3 className='font-bold text-slate-800'>{c.title}</h3>
          {c.propertyAddress && <p className='text-xs text-slate-500'>{c.propertyAddress}</p>}
        </div>
        <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${real ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}>
          {real ? <FaGlobeAmericas /> : <FaFlask />} {real ? t('common.real') : t('common.sim')}
        </span>
      </div>
      <dl className='grid grid-cols-2 gap-x-4 gap-y-1 text-xs'>
        <dt className='text-slate-500'>{t('common.price')}</dt><dd className='font-semibold'>{c.price} POL</dd>
        <dt className='text-slate-500'>{t('common.status')}</dt>
        <dd><span className={`rounded-full px-2 py-0.5 ${statusColor[c.status] || statusColor.Creado}`}>{t(`status.${c.status}`)}</span></dd>
        <dt className='text-slate-500'>{t('common.contract')}</dt><dd className='font-mono'>{short(c.address)}</dd>
        {c.txHash && (<><dt className='text-slate-500'>Hash</dt><dd className='font-mono'>{short(c.txHash, 8)}</dd></>)}
        <dt className='text-slate-500'>{t('common.created')}</dt><dd>{new Date(c.createdAt).toLocaleDateString()}</dd>
      </dl>
      {c.notes && <p className='rounded-lg bg-slate-50 p-2 text-xs text-slate-600'>{c.notes}</p>}
      <div className='mt-auto flex flex-wrap items-center gap-3 text-xs'>
        {real && onView && (
          <button onClick={() => onView(c.txHash || c.address)} className='inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline'>
            <FaSearch /> {t('common.view')}
          </button>
        )}
        {real && (
          <a href={explorers.polygonscan.address(c.address)} target='_blank' rel='noreferrer' className='inline-flex items-center gap-1 text-indigo-600 hover:underline'>
            PolygonScan <FaExternalLinkAlt />
          </a>
        )}
        {onEdit && <button onClick={() => onEdit(c)} className='ml-auto inline-flex items-center gap-1 text-slate-600 hover:text-slate-900'><FaEdit /> {t('common.edit')}</button>}
        {onDelete && <button onClick={() => onDelete(c)} className='inline-flex items-center gap-1 text-rose-600 hover:text-rose-800'><FaTrash /> {t('common.delete')}</button>}
      </div>
    </article>
  );
}
