import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css/bundle';
import { FaFileContract, FaShieldAlt, FaSearch, FaBolt } from 'react-icons/fa';
import ListingItem from '../components/ListingItem';
import { useT } from '../i18n.jsx';

const get = (q) => fetch(`/api/listing/get?${q}`).then((r) => r.json()).then((d) => (Array.isArray(d) ? d : [])).catch(() => []);

function Section({ title, more, items }) {
  const { t } = useT();
  if (!items.length) return null;
  return (
    <div>
      <div className='mb-4 flex items-end justify-between'>
        <h2 className='text-2xl font-bold text-slate-800'>{title}</h2>
        <Link className='text-sm font-semibold text-indigo-600 hover:underline' to={more}>{t('home.more')} →</Link>
      </div>
      <div className='flex flex-wrap gap-4'>
        {items.map((l) => <ListingItem listing={l} key={l._id} />)}
      </div>
    </div>
  );
}

export default function Home() {
  const { t, lang } = useT();
  const [offer, setOffer] = useState([]);
  const [rent, setRent] = useState([]);
  const [sale, setSale] = useState([]);
  const [contracts, setContracts] = useState(0);

  useEffect(() => {
    get('offer=true&limit=4').then(setOffer);
    get('type=rent&limit=4').then(setRent);
    get('type=sale&limit=4').then(setSale);
    fetch('/api/contract/search?limit=50').then((r) => r.json()).then((d) => setContracts(Array.isArray(d) ? d.length : 0)).catch(() => {});
  }, []);

  const hero = offer[0]?.imageUrls?.[0];
  const features = lang === 'es'
    ? [[FaShieldAlt, 'Escrow on-chain', 'Los fondos quedan en el contrato hasta que ambas partes aprueban.'],
       [FaSearch, 'Verificable', 'Cada contrato y transacción tiene hash público en PolygonScan.'],
       [FaBolt, 'Simulación gratis', 'Prueba el flujo completo sin gastar dinero real.']]
    : [[FaShieldAlt, 'On-chain escrow', 'Funds stay in the contract until both parties approve.'],
       [FaSearch, 'Verifiable', 'Every contract and transaction has a public hash on PolygonScan.'],
       [FaBolt, 'Free simulation', 'Try the full flow without spending real money.']];

  return (
    <div className='bg-slate-50'>
      <section className='relative overflow-hidden bg-slate-900 text-white'>
        {hero && <img src={hero} alt='' className='absolute inset-0 h-full w-full object-cover opacity-30' />}
        <div className='absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent' />
        <div className='relative mx-auto flex max-w-6xl flex-col gap-6 px-4 py-24 sm:py-32'>
          <h1 className='max-w-3xl text-4xl font-extrabold leading-tight lg:text-6xl'>
            {t('home.title1')} <span className='bg-gradient-to-r from-indigo-400 to-sky-300 bg-clip-text text-transparent'>{t('home.perfect')}</span>
            <br />{t('home.title2')}
          </h1>
          <p className='max-w-xl text-slate-300'>{t('home.sub')}</p>
          <div className='flex flex-wrap gap-3'>
            <Link to='/search' className='rounded-lg bg-white px-5 py-3 font-semibold text-slate-900 hover:bg-slate-100'>{t('home.start')}</Link>
            <Link to='/contractpage' className='inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold hover:bg-indigo-500'>
              <FaFileContract /> {t('home.create')}
            </Link>
          </div>
          <dl className='mt-6 grid max-w-xl grid-cols-3 gap-4'>
            {[[offer.length + rent.length + sale.length, t('home.stat.listings')], [contracts, t('home.stat.contracts')], ['Amoy', t('home.stat.network')]].map(([v, k]) => (
              <div key={k} className='rounded-xl bg-white/10 p-4 backdrop-blur'>
                <dt className='text-xs text-slate-300'>{k}</dt>
                <dd className='text-2xl font-bold'>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className='mx-auto grid max-w-6xl gap-4 px-4 py-12 sm:grid-cols-3'>
        {features.map(([Icon, title, text]) => (
          <div key={title} className='rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200'>
            <Icon className='mb-3 text-2xl text-indigo-600' />
            <h3 className='font-bold text-slate-800'>{title}</h3>
            <p className='mt-1 text-sm text-slate-600'>{text}</p>
          </div>
        ))}
      </section>

      {offer.length > 0 && (
        <Swiper navigation autoplay={{ delay: 4000 }} modules={[Navigation, Autoplay]}>
          {offer.map((l) => (
            <SwiperSlide key={l._id}>
              <Link to={`/listing/${l._id}`}>
                <div style={{ background: `url(${l.imageUrls[0]}) center / cover no-repeat` }} className='h-[420px]' />
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      <div className='mx-auto my-12 flex max-w-6xl flex-col gap-12 px-4'>
        <Section title={t('home.offers')} more='/search?offer=true' items={offer} />
        <Section title={t('home.rent')} more='/search?type=rent' items={rent} />
        <Section title={t('home.sale')} more='/search?type=sale' items={sale} />
      </div>
    </div>
  );
}
