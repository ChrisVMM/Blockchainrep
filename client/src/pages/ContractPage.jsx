import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FaFlask, FaGlobeAmericas, FaFileContract, FaExternalLinkAlt, FaCopy, FaCheck,
  FaWallet, FaHandshake, FaBan, FaCoins,
} from 'react-icons/fa';
import {
  connectWallet, deployReal, attach, readContract, sendReal, explorers, STATES,
  createSimChain, simDeploy, simCall, short, api,
} from '../utils/chain';
import { useT } from '../i18n.jsx';

// Guarda/actualiza el registro del contrato en la cuenta del usuario (si inició sesión).
function useRecord() {
  const { currentUser } = useSelector((s) => s.user);
  const [id, setId] = useState(null);
  const [saved, setSaved] = useState(false);
  const create = async (data) => {
    if (!currentUser) return;
    try { const r = await api.save(data); setId(r._id); setSaved(true); } catch { setSaved(false); }
  };
  const update = async (data) => { if (id) { try { await api.update(id, data); } catch { /* sin conexión */ } } };
  // Vincula un contrato cargado por dirección con su registro en tu cuenta (si existe).
  const link = async (address, status) => {
    if (!currentUser) return;
    try {
      const r = (await api.mine()).find((c) => c.address.toLowerCase() === address.toLowerCase());
      if (r) {
        setId(r._id); setSaved(true);
        if (status && r.status !== status) await api.update(r._id, { status });
      }
    } catch { /* sin registro */ }
  };
  return { loggedIn: !!currentUser, saved, create, update, link, reset: () => { setId(null); setSaved(false); } };
}

function SaveNotice({ rec }) {
  const { t } = useT();
  if (rec.saved) return <p className='mt-3 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-700'>✓ {t('common.saved')} · <Link className='underline' to='/mis-contratos'>{t('nav.mine')}</Link></p>;
  if (!rec.loggedIn) return <p className='mt-3 rounded-lg bg-slate-50 p-2 text-xs text-slate-600'>{t('common.loginToSave')} <Link className='text-indigo-600 underline' to='/sign-in'>{t('nav.signin')}</Link></p>;
  return null;
}

const card = 'bg-white/80 backdrop-blur rounded-2xl shadow-lg ring-1 ring-slate-200 p-6';
const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
const btn = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed';
const stateColor = ['bg-slate-100 text-slate-700', 'bg-amber-100 text-amber-800', 'bg-emerald-100 text-emerald-800', 'bg-rose-100 text-rose-800'];

function Copy({ text }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type='button'
      title='Copiar'
      className='text-slate-400 hover:text-indigo-600'
      onClick={() => { navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); }}
    >
      {ok ? <FaCheck className='text-emerald-500' /> : <FaCopy />}
    </button>
  );
}

function Hash({ label, value, links }) {
  return (
    <div className='flex flex-col gap-1'>
      <span className='text-xs uppercase tracking-wide text-slate-500'>{label}</span>
      <div className='flex items-center gap-2 font-mono text-sm break-all'>
        <span>{value}</span>
        <Copy text={value} />
      </div>
      {links && (
        <div className='flex flex-wrap gap-3 text-xs'>
          {links.map((l) => (
            <a key={l.href} href={l.href} target='_blank' rel='noreferrer' className='inline-flex items-center gap-1 text-indigo-600 hover:underline'>
              Ver en {l.name} <FaExternalLinkAlt />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function Stepper({ state }) {
  const steps = ['Desplegado', 'Depósito', 'Aprobaciones', 'Pagado'];
  const reached = state === 3 ? -1 : state === 2 ? 4 : state + 1;
  return (
    <ol className='flex items-center gap-2 text-xs'>
      {steps.map((s, i) => (
        <li key={s} className='flex items-center gap-2'>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full font-bold ${i < reached ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{i + 1}</span>
          <span className={i < reached ? 'text-slate-800' : 'text-slate-400'}>{s}</span>
          {i < steps.length - 1 && <span className='h-px w-6 bg-slate-300' />}
        </li>
      ))}
    </ol>
  );
}

function ContractStatus({ info }) {
  return (
    <div className='grid gap-3 sm:grid-cols-2 text-sm'>
      <div><span className='text-slate-500'>Inmueble:</span> {info.title || '—'}</div>
      <div><span className='text-slate-500'>Precio:</span> <b>{info.price} POL</b></div>
      <div><span className='text-slate-500'>Vendedor:</span> <span className='font-mono'>{short(info.seller)}</span></div>
      <div><span className='text-slate-500'>Comprador:</span> <span className='font-mono'>{short(info.buyer)}</span></div>
      <div><span className='text-slate-500'>Aprobó comprador:</span> {info.buyerApproved ? '✅' : '—'}</div>
      <div><span className='text-slate-500'>Aprobó vendedor:</span> {info.sellerApproved ? '✅' : '—'}</div>
      <div className='sm:col-span-2 flex items-center gap-3'>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stateColor[info.state]}`}>{STATES[info.state]}</span>
        <Stepper state={info.state} />
      </div>
    </div>
  );
}

function ContractForm({ form, setForm, showBuyer }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  return (
    <div className='grid gap-3 sm:grid-cols-2'>
      <label className='sm:col-span-2 text-sm'>Título del inmueble<input className={input} value={form.title} onChange={set('title')} /></label>
      <label className='sm:col-span-2 text-sm'>Dirección<input className={input} value={form.addr} onChange={set('addr')} /></label>
      <label className='text-sm'>Precio (POL)<input type='number' min='0' step='0.0001' className={input} value={form.price} onChange={set('price')} /></label>
      <label className='text-sm'>ID del anuncio<input className={input} value={form.listingId} onChange={set('listingId')} /></label>
      {showBuyer && (
        <label className='sm:col-span-2 text-sm'>Billetera del comprador (0x…)
          <input className={`${input} font-mono`} placeholder='0x…' value={form.buyer} onChange={set('buyer')} />
        </label>
      )}
    </div>
  );
}

// ---------------- Simulación ----------------
function SimulationMode({ initial }) {
  const [chain, setChain] = useState(createSimChain);
  const [form, setForm] = useState(initial);
  const [address, setAddress] = useState(null);
  const [error, setError] = useState('');
  const [, force] = useState(0);
  const refresh = () => force((x) => x + 1);

  const rec = useRecord();
  const run = (fn) => { setError(''); try { fn(); } catch (e) { setError(e.message); } refresh(); };
  const deploySim = () => run(() => {
    const tx = simDeploy(chain, form);
    setAddress(tx.address);
    rec.create({ mode: 'sim', network: 'simulada', address: tx.address, txHash: tx.hash, blockNumber: tx.block,
      seller: chain.seller, buyer: chain.buyer, price: String(form.price), listingId: form.listingId,
      title: form.title, propertyAddress: form.addr, status: STATES[0] });
  });
  const callSim = (method, as) => run(() => {
    const tx = simCall(chain, address, method, as);
    rec.update({ status: STATES[chain.contracts[address].state], transaction: { method: tx.method, hash: tx.hash, block: tx.block } });
  });
  const c = address && chain.contracts[address];
  const reset = () => { setChain(createSimChain()); setAddress(null); setError(''); rec.reset(); };

  return (
    <div className='grid gap-6 lg:grid-cols-5'>
      <div className='lg:col-span-3 flex flex-col gap-6'>
        <div className={card}>
          <h3 className='mb-1 text-lg font-bold'>1. Crear contrato (simulado)</h3>
          <p className='mb-4 text-sm text-slate-500'>Se ejecuta la misma lógica que <code>PropertySale.sol</code> en una cadena local dentro del navegador. No se gasta dinero real.</p>
          <ContractForm form={form} setForm={setForm} />
          <button className={`${btn} mt-4 w-full bg-indigo-600 text-white hover:bg-indigo-700`} disabled={!!address}
            onClick={deploySim}>
            <FaFileContract /> Desplegar contrato
          </button>
          {address && <SaveNotice rec={rec} />}
        </div>

        {c && (
          <div className={card}>
            <h3 className='mb-4 text-lg font-bold'>2. Interactuar</h3>
            <Hash label='Dirección del contrato' value={address} />
            <div className='my-4'><ContractStatus info={c} /></div>
            <div className='grid gap-2 sm:grid-cols-2'>
              <button className={`${btn} bg-amber-500 text-white hover:bg-amber-600`} onClick={() => callSim('deposit', 'buyer')}><FaCoins /> Comprador deposita</button>
              <button className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`} onClick={() => callSim('approve', 'buyer')}><FaHandshake /> Comprador aprueba</button>
              <button className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`} onClick={() => callSim('approve', 'seller')}><FaHandshake /> Vendedor aprueba</button>
              <button className={`${btn} bg-rose-600 text-white hover:bg-rose-700`} onClick={() => callSim('cancel', 'seller')}><FaBan /> Cancelar</button>
            </div>
          </div>
        )}
        {error && <p className='rounded-lg bg-rose-50 p-3 text-sm text-rose-700'>{error}</p>}
      </div>

      <div className='lg:col-span-2 flex flex-col gap-6'>
        <div className={card}>
          <div className='mb-3 flex items-center justify-between'>
            <h3 className='font-bold'>Cuentas de prueba</h3>
            <button className='text-xs text-indigo-600 hover:underline' onClick={reset}>Reiniciar</button>
          </div>
          {Object.entries(chain.accounts).map(([a, acc]) => (
            <div key={a} className='mb-2 flex items-center justify-between text-sm'>
              <span><b>{acc.label}</b> <span className='font-mono text-slate-500'>{short(a)}</span></span>
              <span className='font-mono'>{acc.balance.toFixed(4)} POL</span>
            </div>
          ))}
          <p className='mt-2 text-xs text-slate-400'>Bloque actual #{chain.block.toLocaleString()}</p>
        </div>
        <div className={card}>
          <h3 className='mb-3 font-bold'>Explorador simulado</h3>
          {chain.txs.length === 0 && <p className='text-sm text-slate-400'>Aún no hay transacciones.</p>}
          <ul className='flex flex-col gap-3 max-h-[480px] overflow-auto'>
            {chain.txs.map((t) => (
              <li key={t.hash} className='rounded-lg border border-slate-200 p-3 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='font-semibold text-indigo-700'>{t.method}</span>
                  <span className='rounded bg-emerald-100 px-2 text-emerald-700'>{t.status}</span>
                </div>
                <div className='mt-1 flex items-center gap-2 font-mono break-all'>{t.hash}<Copy text={t.hash} /></div>
                <div className='mt-1 text-slate-500'>Bloque #{t.block} · Gas {t.gasUsed.toLocaleString()} · Comisión {t.fee.toFixed(6)} POL{t.value ? ` · Valor ${t.value} POL` : ''}</div>
                <div className='text-slate-500'>De {short(t.from)} → {t.to ? short(t.to) : 'Creación de contrato'}</div>
                {t.events?.length > 0 && <div className='mt-1 text-slate-700'>Eventos: {t.events.join(', ')}</div>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// ---------------- Red real ----------------
function RealMode({ initial }) {
  const [wallet, setWallet] = useState(null);
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [contract, setContract] = useState(null); // { address, deployHash }
  const [info, setInfo] = useState(null);
  const [txs, setTxs] = useState([]);
  const [loadAddr, setLoadAddr] = useState('');
  const rec = useRecord();

  // Si el usuario cambia de cuenta en MetaMask, reconectamos con la nueva.
  useEffect(() => {
    if (!window.ethereum?.on || !wallet) return undefined;
    const onChange = () => connectWallet().then(setWallet).catch(() => setWallet(null));
    window.ethereum.on('accountsChanged', onChange);
    return () => window.ethereum.removeListener?.('accountsChanged', onChange);
  }, [!!wallet]); // eslint-disable-line react-hooks/exhaustive-deps

  const links = (kind, v) => Object.values(explorers).map((e) => ({ name: e.name, href: e[kind](v) }));
  const wrap = async (label, fn) => {
    setError(''); setBusy(label);
    try { await fn(); } catch (e) { setError(e.shortMessage || e.reason || e.message); }
    setBusy('');
  };
  const reload = async (addr, w = wallet) => setInfo(await readContract(attach(addr, w.signer)));

  const connect = () => wrap('Conectando…', async () => setWallet(await connectWallet()));

  const deploy = () => wrap('Esperando firma…', async () => {
    const r = await deployReal(wallet.signer, form, (hash) => {
      setBusy('Minando…');
      setTxs((t) => [{ method: 'constructor', hash, pending: true }, ...t]);
    });
    setTxs((t) => t.map((x) => (x.hash === r.hash ? { ...x, ...r, pending: false } : x)));
    setContract({ address: r.address, deployHash: r.hash });
    await reload(r.address);
    rec.create({ mode: 'real', address: r.address, txHash: r.hash, blockNumber: r.block, seller: wallet.address,
      buyer: form.buyer, price: String(form.price), listingId: form.listingId, title: form.title,
      propertyAddress: form.addr, status: STATES[0] });
  });

  const call = (method) => wrap('Esperando firma…', async () => {
    const r = await sendReal(attach(contract.address, wallet.signer), method, info.price, (hash) => {
      setBusy('Minando…');
      setTxs((t) => [{ method: `${method}()`, hash, pending: true }, ...t]);
    });
    setTxs((t) => t.map((x) => (x.hash === r.hash ? { ...x, ...r, pending: false } : x)));
    const fresh = await readContract(attach(contract.address, wallet.signer));
    setInfo(fresh);
    rec.update({ status: STATES[fresh.state], transaction: { method: `${method}()`, hash: r.hash, block: r.block } });
  });

  const load = () => wrap('Cargando…', async () => {
    const fresh = await readContract(attach(loadAddr.trim(), wallet.signer));
    setInfo(fresh);
    setContract({ address: loadAddr.trim() });
    rec.reset();
    await rec.link(loadAddr.trim(), STATES[fresh.state]);
  });

  if (!wallet) {
    return (
      <div className={`${card} mx-auto max-w-xl text-center`}>
        <FaWallet className='mx-auto mb-3 text-4xl text-indigo-600' />
        <h3 className='text-lg font-bold'>Conecta tu billetera</h3>
        <p className='mt-2 text-sm text-slate-500'>
          Los contratos se despliegan de verdad en <b>Polygon Amoy</b> (red de pruebas). Necesitas MetaMask y algo de POL de prueba del{' '}
          <a className='text-indigo-600 hover:underline' href='https://faucet.polygon.technology/' target='_blank' rel='noreferrer'>faucet de Polygon</a>.
        </p>
        <button className={`${btn} mt-5 bg-indigo-600 text-white hover:bg-indigo-700`} onClick={connect} disabled={!!busy}>
          <FaWallet /> {busy || 'Conectar MetaMask'}
        </button>
        {error && <p className='mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700'>{error}</p>}
      </div>
    );
  }

  const me = wallet.address.toLowerCase();
  const isBuyer = info && info.buyer.toLowerCase() === me;
  const isSeller = info && info.seller.toLowerCase() === me;

  return (
    <div className='grid gap-6 lg:grid-cols-5'>
      <div className='lg:col-span-3 flex flex-col gap-6'>
        <div className={card}>
          <div className='mb-4 flex flex-wrap items-center justify-between gap-2 text-sm'>
            <span>Conectado: <span className='font-mono'>{short(wallet.address)}</span></span>
            <span className='rounded-full bg-indigo-50 px-3 py-1 font-mono text-indigo-700'>{Number(wallet.balance).toFixed(4)} POL</span>
          </div>
          <h3 className='mb-1 text-lg font-bold'>Crear contrato en la blockchain</h3>
          <p className='mb-4 text-sm text-slate-500'>Tú serás el vendedor. El comprador deposita el precio y, cuando ambos aprueban, el contrato te transfiere los fondos.</p>
          <ContractForm form={form} setForm={setForm} showBuyer />
          <button className={`${btn} mt-4 w-full bg-indigo-600 text-white hover:bg-indigo-700`} onClick={deploy} disabled={!!busy}>
            <FaFileContract /> {busy || 'Desplegar en Polygon Amoy'}
          </button>
          <div className='mt-5 flex gap-2'>
            <input className={`${input} font-mono`} placeholder='…o carga un contrato existente 0x…' value={loadAddr} onChange={(e) => setLoadAddr(e.target.value)} />
            <button className={`${btn} bg-slate-800 text-white`} onClick={load} disabled={!loadAddr || !!busy}>Cargar</button>
          </div>
        </div>

        {contract && info && (
          <div className={card}>
            <h3 className='mb-4 text-lg font-bold'>Tu contrato</h3>
            <Hash label='Dirección del contrato' value={contract.address} links={links('address', contract.address)} />
            <SaveNotice rec={rec} />
            {contract.deployHash && <div className='mt-3'><Hash label='Hash de despliegue' value={contract.deployHash} links={links('tx', contract.deployHash)} /></div>}
            <div className='my-4'><ContractStatus info={info} /></div>
            <div className='grid gap-2 sm:grid-cols-3'>
              <button className={`${btn} bg-amber-500 text-white hover:bg-amber-600`} disabled={!isBuyer || info.state !== 0 || !!busy} onClick={() => call('deposit')}><FaCoins /> Depositar</button>
              <button className={`${btn} bg-emerald-600 text-white hover:bg-emerald-700`} disabled={!(isBuyer || isSeller) || info.state !== 1 || !!busy} onClick={() => call('approve')}><FaHandshake /> Aprobar</button>
              <button className={`${btn} bg-rose-600 text-white hover:bg-rose-700`} disabled={!(isBuyer || isSeller) || info.state > 1 || !!busy} onClick={() => call('cancel')}><FaBan /> Cancelar</button>
            </div>
            {!isBuyer && !isSeller && <p className='mt-3 text-xs text-slate-500'>Tu billetera no es parte de este contrato: solo puedes verlo.</p>}
            {isSeller && info.state === 0 && <p className='mt-3 text-xs text-slate-500'>Comparte la dirección del contrato con el comprador para que deposite desde su billetera.</p>}
          </div>
        )}
        {error && <p className='rounded-lg bg-rose-50 p-3 text-sm text-rose-700 break-words'>{error}</p>}
      </div>

      <div className='lg:col-span-2'>
        <div className={card}>
          <h3 className='mb-3 font-bold'>Transacciones</h3>
          {txs.length === 0 && <p className='text-sm text-slate-400'>Las transacciones que firmes aparecerán aquí con su hash.</p>}
          <ul className='flex flex-col gap-3'>
            {txs.map((t) => (
              <li key={t.hash} className='rounded-lg border border-slate-200 p-3 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='font-semibold text-indigo-700'>{t.method}</span>
                  <span className={`rounded px-2 ${t.pending ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{t.pending ? 'Pendiente' : `Bloque #${t.block}`}</span>
                </div>
                <div className='mt-1 flex items-center gap-2 font-mono break-all'>{t.hash}<Copy text={t.hash} /></div>
                {t.gasUsed && <div className='text-slate-500'>Gas usado {Number(t.gasUsed).toLocaleString()}</div>}
                <div className='mt-1 flex gap-3'>
                  {links('tx', t.hash).map((l) => (
                    <a key={l.href} href={l.href} target='_blank' rel='noreferrer' className='inline-flex items-center gap-1 text-indigo-600 hover:underline'>{l.name} <FaExternalLinkAlt /></a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function ContractPage() {
  const { state } = useLocation();
  const l = state?.listing;
  const initial = {
    title: l?.name ?? 'Casa de ejemplo',
    addr: l?.address ?? 'Calle 123, Ciudad',
    price: '0.01',
    listingId: l?._id ?? 'demo-001',
    buyer: '',
  };
  const [mode, setMode] = useState('sim');
  const tab = (m) => `${btn} ${mode === m ? 'bg-white text-indigo-700 shadow' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <main className='min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50'>
      <section className='mx-auto max-w-6xl px-4 pt-12 pb-6'>
        <span className='rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700'>Contratos inteligentes</span>
        <h1 className='mt-3 text-3xl font-extrabold text-slate-800 sm:text-5xl'>
          Compraventa con <span className='bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent'>escrow on-chain</span>
        </h1>
        <p className='mt-3 max-w-2xl text-slate-600'>
          El comprador deposita, ambas partes aprueban y el contrato libera los fondos. Pruébalo gratis en modo simulación o despliégalo de verdad y verifica el hash en PolygonScan u OKLink.
        </p>
        <div className='mt-6 inline-flex rounded-xl bg-slate-200/70 p-1'>
          <button className={tab('sim')} onClick={() => setMode('sim')}><FaFlask /> Simulación</button>
          <button className={tab('real')} onClick={() => setMode('real')}><FaGlobeAmericas /> Red real (Amoy)</button>
        </div>
      </section>
      <section className='mx-auto max-w-6xl px-4 pb-16'>
        {mode === 'sim' ? <SimulationMode initial={initial} /> : <RealMode initial={initial} />}
      </section>
    </main>
  );
}
