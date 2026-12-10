import { useEffect, useState } from 'react';
import { FaSearch, FaBars, FaTimes } from 'react-icons/fa';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useT } from '../i18n.jsx';

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const { t, lang, setLang } = useT();
  const [searchTerm, setSearchTerm] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const term = new URLSearchParams(location.search).get('searchTerm');
    if (term) setSearchTerm(term);
  }, [location.search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const term = searchTerm.trim();
    // Un hash o dirección 0x… se busca en el explorador de contratos.
    if (/^0x[0-9a-fA-F]{40}([0-9a-fA-F]{24})?$/.test(term)) return navigate(`/explorer?q=${term}`);
    const params = new URLSearchParams(window.location.search);
    params.set('searchTerm', term);
    navigate(`/search?${params.toString()}`);
  };

  const links = [
    ['/', 'nav.home'],
    ['/search', 'home.start'],
    ['/contractpage', 'nav.contracts'],
    ['/explorer', 'nav.explorer'],
    ...(currentUser ? [['/mis-contratos', 'nav.mine']] : []),
    ['/documents', 'nav.docs'],
  ];
  const linkCls = ({ isActive }) =>
    `rounded-full px-3 py-1.5 transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:text-white'}`;

  return (
    <header className='sticky top-0 z-50 border-b border-white/5 bg-slate-900/90 text-white backdrop-blur'>
      <div className='mx-auto flex max-w-6xl items-center justify-between gap-3 p-3'>
        <Link to='/' className='shrink-0'>
          <h1 className='text-lg font-extrabold sm:text-2xl'>
            <span className='bg-gradient-to-r from-indigo-400 to-sky-300 bg-clip-text text-transparent'>Blockchain</span>
            <span>Estate</span>
          </h1>
        </Link>
        <form onSubmit={handleSubmit} className='hidden items-center rounded-full bg-slate-800 px-3 py-2 ring-1 ring-slate-700 focus-within:ring-indigo-500 md:flex'>
          <input
            type='text'
            placeholder={t('nav.search')}
            className='w-56 bg-transparent text-sm text-slate-200 placeholder-slate-500 focus:outline-none lg:w-72'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type='submit' aria-label='search'><FaSearch className='text-slate-400' /></button>
        </form>
        <nav className='hidden items-center gap-1 text-sm lg:flex'>
          {links.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'} className={linkCls}>{t(k)}</NavLink>)}
        </nav>
        <div className='flex items-center gap-2'>
          <button
            onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
            className='rounded-full border border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-300 hover:text-white'
            title='Idioma / Language'
          >
            {lang === 'es' ? 'EN' : 'ES'}
          </button>
          <Link to='/profile'>
            {currentUser ? (
              <img className='h-8 w-8 rounded-full object-cover ring-2 ring-indigo-500' src={currentUser.avatar} alt='profile' />
            ) : (
              <span className='rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-semibold hover:bg-indigo-500'>{t('nav.signin')}</span>
            )}
          </Link>
          <button className='p-2 lg:hidden' onClick={() => setOpen(!open)} aria-label='menu'>{open ? <FaTimes /> : <FaBars />}</button>
        </div>
      </div>
      {open && (
        <div className='border-t border-white/5 px-3 pb-3 lg:hidden'>
          <form onSubmit={handleSubmit} className='my-3 flex items-center rounded-full bg-slate-800 px-3 py-2 md:hidden'>
            <input className='flex-1 bg-transparent text-sm focus:outline-none' placeholder={t('nav.search')} value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            <FaSearch className='text-slate-400' />
          </form>
          <nav className='flex flex-col gap-1 text-sm'>
            {links.map(([to, k]) => <NavLink key={to} to={to} end={to === '/'} className={linkCls}>{t(k)}</NavLink>)}
          </nav>
        </div>
      )}
    </header>
  );
}
