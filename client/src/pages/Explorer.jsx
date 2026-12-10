import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaExternalLinkAlt, FaCube, FaFileContract, FaWallet } from 'react-icons/fa';
import { readOnChain, api, explorers, STATES } from '../utils/chain';
import { useT } from '../i18n.jsx';
import ContractCard from '../components/ContractCard';

const card = 'rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200';

function Row({ k, v, mono }) {
  if (v === undefined || v === null || v === '') return null;
  return (
    <div className='flex flex-col gap-0.5 border-b border-slate-100 py-2 sm:flex-row sm:gap-4'>
      <span className='w-40 shrink-0 text-xs uppercase tracking-wide text-slate-500'>{k}</span>
      <span className={`break-all text-sm ${mono ? 'font-mono' : ''}`}>{v}</span>
    </div>
  );
}

function Links({ kind, value }) {
  return (
    <div className='mt-3 flex flex-wrap gap-3 text-sm'>
      {Object.values(explorers).map((e) => (
        <a key={e.name} href={e[kind](value)} target='_blank' rel='noreferrer' className='inline-flex items-center gap-1 text-indigo-600 hover:underline'>
          {e.name} <FaExternalLinkAlt className='text-xs' />
        </a>
      ))}
    </div>
  );
}

function OnChain({ r }) {
  if (r.kind === 'tx') {
    return (
      <div className={card}>
        <h3 className='mb-2 flex items-center gap-2 font-bold'><FaCube className='text-indigo-600' /> Transacción</h3>
        <Row k='Hash' v={r.hash} mono />
        <Row k='Estado' v={r.status} />
        <Row k='Bloque' v={r.block} />
        <Row k='Fecha' v={r.timestamp && new Date(r.timestamp).toLocaleString()} />
        <Row k='Método' v={r.method} mono />
        <Row k='De' v={r.from} mono />
        <Row k='Para' v={r.to ?? 'Creación de contrato'} mono />
        <Row k='Contrato creado' v={r.contractAddress} mono />
        <Row k='Valor' v={`${r.value} POL`} />
        <Row k='Gas usado' v={r.gasUsed} />
        <Row k='Eventos' v={r.events.join(', ')} />
        <Links kind='tx' value={r.hash} />
      </div>
    );
  }
  const ps = r.propertySale;
  return (
    <div className={card}>
      <h3 className='mb-2 flex items-center gap-2 font-bold'>
        {r.kind === 'wallet' ? <FaWallet className='text-indigo-600' /> : <FaFileContract className='text-indigo-600' />}
        {r.kind === 'wallet' ? 'Billetera' : ps ? 'Contrato PropertySale' : 'Contrato'}
      </h3>
      <Row k='Dirección' v={r.address} mono />
      <Row k='Saldo' v={`${r.balance} POL`} />
      {ps && (
        <>
          <Row k='Inmueble' v={ps.title} />
          <Row k='Dirección inmueble' v={ps.addr} />
          <Row k='Precio' v={`${ps.price} POL`} />
          <Row k='Vendedor' v={ps.seller} mono />
          <Row k='Comprador' v={ps.buyer} mono />
          <Row k='Estado' v={STATES[ps.state]} />
          <Row k='Aprobaciones' v={`comprador ${ps.buyerApproved ? '✅' : '—'} · vendedor ${ps.sellerApproved ? '✅' : '—'}`} />
        </>
      )}
      <Links kind='address' value={r.address} />
    </div>
  );
}

export default function Explorer() {
  const { t } = useT();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [chain, setChain] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const run = async (term) => {
    setLoading(true); setError(''); setChain(null);
    try {
      const isHex = /^0x[0-9a-fA-F]+$/.test(term);
      const [onchain, recs] = await Promise.all([
        isHex ? readOnChain(term).catch((e) => { setError(`RPC: ${e.shortMessage || e.message}`); return null; }) : null,
        api.search(term).catch(() => []),
      ]);
      setChain(onchain);
      setRecords(recs);
    } finally { setLoading(false); }
  };

  useEffect(() => { run(params.get('q') || ''); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e) => { e.preventDefault(); setParams(q.trim() ? { q: q.trim() } : {}); };
  const term = params.get('q');

  return (
    <main className='min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50'>
      <section className='mx-auto max-w-5xl px-4 pt-12 pb-6'>
        <h1 className='text-3xl font-extrabold text-slate-800 sm:text-4xl'>{t('explorer.title')}</h1>
        <p className='mt-2 max-w-3xl text-slate-600'>{t('explorer.sub')}</p>
        <form onSubmit={submit} className='mt-6 flex gap-2'>
          <input
            value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('explorer.placeholder')}
            className='flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500'
          />
          <button className='inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700'>
            <FaSearch /> {t('explorer.search')}
          </button>
        </form>
      </section>
      <section className='mx-auto flex max-w-5xl flex-col gap-6 px-4 pb-16'>
        {loading && <p className='text-slate-500'>…</p>}
        {error && <p className='rounded-lg bg-amber-50 p-3 text-sm text-amber-800'>{error}</p>}
        {chain && (
          <div>
            <h2 className='mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500'>{t('explorer.onchain')}</h2>
            <OnChain r={chain} />
          </div>
        )}
        {!loading && (
          <div>
            <h2 className='mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500'>
              {term ? t('explorer.platform') : t('explorer.recent')}
            </h2>
            {records.length === 0 && !chain && <p className='text-slate-500'>{t('explorer.none')}</p>}
            <div className='grid gap-4 sm:grid-cols-2'>
              {records.map((c) => <ContractCard key={c._id} c={c} onView={(v) => setParams({ q: v })} />)}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

