import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { signInSuccess } from '../redux/user/userSlice';
import { walletSignIn } from '../utils/chain';
import { useT } from '../i18n.jsx';

export default function WalletLogin() {
  const { t } = useT();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const login = async () => {
    setError(''); setBusy(true);
    try {
      const user = await walletSignIn();
      dispatch(signInSuccess(user));
      navigate('/mis-contratos');
    } catch (e) {
      setError(e.message === 'NO_METAMASK' ? t('wallet.nometamask') : (e.shortMessage || e.message));
    }
    setBusy(false);
  };

  return (
    <>
      <button type='button' onClick={login} disabled={busy}
        className='flex items-center justify-center gap-2 rounded-lg bg-orange-500 p-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-60'>
        <img src='https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg' alt='' className='h-5 w-5' />
        {busy ? t('wallet.signing') : t('signin.metamask')}
      </button>
      {error && <p className='text-sm text-rose-600'>{error}</p>}
    </>
  );
}
