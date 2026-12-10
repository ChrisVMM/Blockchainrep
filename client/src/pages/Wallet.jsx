import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaWallet, FaFileContract, FaExternalLinkAlt } from 'react-icons/fa';
import { connectWallet, short } from '../utils/chain';

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [error, setError] = useState('');

  const connect = async () => {
    setError('');
    try { setWallet(await connectWallet()); } catch (e) { setError(e.message); }
  };

  return (
    <main className='min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50 px-4 py-12'>
      <div className='mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200'>
        <h1 className='flex items-center gap-3 text-2xl font-extrabold text-slate-800'><FaWallet className='text-indigo-600' /> Mi billetera</h1>
        {!wallet ? (
          <button onClick={connect} className='mt-6 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700'>Conectar MetaMask (Polygon Amoy)</button>
        ) : (
          <div className='mt-6 rounded-xl bg-slate-50 p-4'>
            <p className='text-xs uppercase text-slate-500'>Dirección</p>
            <p className='font-mono break-all'>{wallet.address}</p>
            <p className='mt-3 text-xs uppercase text-slate-500'>Saldo</p>
            <p className='text-xl font-bold'>{Number(wallet.balance).toFixed(4)} POL</p>
            <a className='mt-3 inline-flex items-center gap-1 text-sm text-indigo-600 hover:underline' target='_blank' rel='noreferrer'
              href={`https://amoy.polygonscan.com/address/${wallet.address}`}>Historial de {short(wallet.address)} en PolygonScan <FaExternalLinkAlt /></a>
          </div>
        )}
        {error && <p className='mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700'>{error}</p>}
        <Link to='/contractpage' className='mt-6 flex items-center justify-center gap-2 rounded-lg bg-slate-900 py-3 font-semibold text-white hover:bg-slate-800'>
          <FaFileContract /> Crear o simular un contrato
        </Link>
      </div>
    </main>
  );
}
