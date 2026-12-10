import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  signInStart,
  signInSuccess,
  signInFailure,
} from '../redux/user/userSlice';
import OAuth from '../components/OAuth';
import WalletLogin from '../components/WalletLogin';
import { useT } from '../i18n.jsx';

export default function SignIn() {
  const [formData, setFormData] = useState({});
  const { loading, error } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { t } = useT();
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      dispatch(signInStart());
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success === false) {
        dispatch(signInFailure(data.message));
        return;
      }
      dispatch(signInSuccess(data));
      navigate('/');
    } catch (error) {
      dispatch(signInFailure(error.message));
    }
  };
  return (
    <main className='flex min-h-[calc(100vh-64px)] items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-sky-50 p-4'>
      <div className='w-full max-w-md rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-200'>
        <h1 className='mb-6 text-center text-3xl font-extrabold text-slate-800'>{t('signin.title')}</h1>
        <div className='flex flex-col gap-3'>
          <WalletLogin />
          <OAuth />
        </div>
        <div className='my-5 flex items-center gap-3 text-xs uppercase text-slate-400'>
          <span className='h-px flex-1 bg-slate-200' />{t('signin.or')} email<span className='h-px flex-1 bg-slate-200' />
        </div>
        <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
          <input type='email' placeholder={t('signin.email')} className='rounded-lg border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500' id='email' onChange={handleChange} />
          <input type='password' placeholder={t('signin.password')} className='rounded-lg border border-slate-300 p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500' id='password' onChange={handleChange} />
          <button disabled={loading} className='rounded-lg bg-slate-900 p-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-80'>
            {loading ? t('signin.loading') : t('signin.submit')}
          </button>
        </form>
        <p className='mt-5 text-center text-sm text-slate-600'>
          {t('signin.noaccount')} <Link to='/sign-up' className='font-semibold text-indigo-600'>{t('signin.signup')}</Link>
        </p>
        {error && <p className='mt-4 text-center text-sm text-rose-600'>{error}</p>}
      </div>
    </main>
  );
}
