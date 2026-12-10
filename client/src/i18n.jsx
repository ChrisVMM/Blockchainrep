import { createContext, useContext, useEffect, useState } from 'react';

const dict = {
  es: {
    'nav.home': 'Inicio', 'nav.about': 'Nosotros', 'nav.contracts': 'Contratos', 'nav.explorer': 'Explorador',
    'nav.mine': 'Mis contratos', 'nav.docs': 'Documentos', 'nav.signin': 'Entrar', 'nav.search': 'Buscar…',
    'home.title1': 'Encuentra tu próximo', 'home.perfect': 'hogar ideal', 'home.title2': 'con contratos en blockchain',
    'home.sub': 'Compra o alquila propiedades y cierra el trato con un contrato inteligente verificable en Polygon.',
    'home.start': 'Ver propiedades', 'home.create': 'Crear un contrato',
    'home.offers': 'Ofertas recientes', 'home.rent': 'En alquiler', 'home.sale': 'En venta', 'home.more': 'Ver más',
    'home.stat.listings': 'Propiedades', 'home.stat.contracts': 'Contratos registrados', 'home.stat.network': 'Red',
    'signin.title': 'Iniciar sesión', 'signin.email': 'Correo', 'signin.password': 'Contraseña', 'signin.submit': 'Entrar',
    'signin.loading': 'Cargando…', 'signin.noaccount': '¿No tienes cuenta?', 'signin.signup': 'Regístrate',
    'signin.or': 'o continúa con', 'signin.metamask': 'Entrar con MetaMask', 'signin.google': 'Continuar con Google',
    'wallet.nometamask': 'No se detectó MetaMask. Instálala para entrar con tu billetera.',
    'wallet.signing': 'Firma el mensaje en MetaMask…',
    'explorer.title': 'Explorador de contratos',
    'explorer.sub': 'Busca por hash de transacción, dirección de contrato o billetera, o por nombre del inmueble. Leemos directamente la blockchain de Polygon Amoy y los registros de la plataforma.',
    'explorer.placeholder': '0x… hash, dirección o nombre de la propiedad', 'explorer.search': 'Buscar',
    'explorer.onchain': 'En la blockchain', 'explorer.platform': 'Registrados en la plataforma',
    'explorer.none': 'Sin resultados.', 'explorer.recent': 'Contratos recientes',
    'mine.title': 'Mis contratos', 'mine.sub': 'Todos los contratos que creaste desde la plataforma, reales y simulados.',
    'mine.login': 'Inicia sesión para ver tus contratos.', 'mine.empty': 'Todavía no tienes contratos.',
    'mine.new': 'Nuevo contrato', 'mine.all': 'Todos', 'mine.real': 'Reales', 'mine.sim': 'Simulados',
    'common.view': 'Ver', 'common.edit': 'Editar', 'common.delete': 'Eliminar', 'common.save': 'Guardar',
    'common.cancel': 'Cancelar', 'common.status': 'Estado', 'common.notes': 'Notas', 'common.price': 'Precio',
    'common.created': 'Creado', 'common.confirmDelete': '¿Eliminar este registro? (el contrato en la blockchain no se borra)',
    'common.real': 'Real', 'common.sim': 'Simulado', 'common.saved': 'Guardado en tu cuenta',
    'common.loginToSave': 'Inicia sesión para guardar tus contratos en tu cuenta.',
    'common.contract': 'Contrato', 'status.Creado': 'Creado', 'status.Con fondos': 'Con fondos', 'status.Completado': 'Completado', 'status.Cancelado': 'Cancelado',
  },
  en: {
    'nav.home': 'Home', 'nav.about': 'About', 'nav.contracts': 'Contracts', 'nav.explorer': 'Explorer',
    'nav.mine': 'My contracts', 'nav.docs': 'Docs', 'nav.signin': 'Sign in', 'nav.search': 'Search…',
    'home.title1': 'Find your next', 'home.perfect': 'perfect home', 'home.title2': 'with blockchain contracts',
    'home.sub': 'Buy or rent properties and close the deal with a verifiable smart contract on Polygon.',
    'home.start': 'Browse properties', 'home.create': 'Create a contract',
    'home.offers': 'Recent offers', 'home.rent': 'For rent', 'home.sale': 'For sale', 'home.more': 'See more',
    'home.stat.listings': 'Properties', 'home.stat.contracts': 'Registered contracts', 'home.stat.network': 'Network',
    'signin.title': 'Sign in', 'signin.email': 'Email', 'signin.password': 'Password', 'signin.submit': 'Sign in',
    'signin.loading': 'Loading…', 'signin.noaccount': "Don't have an account?", 'signin.signup': 'Sign up',
    'signin.or': 'or continue with', 'signin.metamask': 'Sign in with MetaMask', 'signin.google': 'Continue with Google',
    'wallet.nometamask': 'MetaMask not detected. Install it to sign in with your wallet.',
    'wallet.signing': 'Sign the message in MetaMask…',
    'explorer.title': 'Contract explorer',
    'explorer.sub': 'Search by transaction hash, contract or wallet address, or property name. We read the Polygon Amoy blockchain directly plus the platform records.',
    'explorer.placeholder': '0x… hash, address or property name', 'explorer.search': 'Search',
    'explorer.onchain': 'On-chain', 'explorer.platform': 'Registered on the platform',
    'explorer.none': 'No results.', 'explorer.recent': 'Recent contracts',
    'mine.title': 'My contracts', 'mine.sub': 'Every contract you created on the platform, real and simulated.',
    'mine.login': 'Sign in to see your contracts.', 'mine.empty': "You don't have contracts yet.",
    'mine.new': 'New contract', 'mine.all': 'All', 'mine.real': 'Real', 'mine.sim': 'Simulated',
    'common.view': 'View', 'common.edit': 'Edit', 'common.delete': 'Delete', 'common.save': 'Save',
    'common.cancel': 'Cancel', 'common.status': 'Status', 'common.notes': 'Notes', 'common.price': 'Price',
    'common.created': 'Created', 'common.confirmDelete': 'Delete this record? (the on-chain contract is not removed)',
    'common.real': 'Real', 'common.sim': 'Simulated', 'common.saved': 'Saved to your account',
    'common.loginToSave': 'Sign in to save your contracts to your account.',
    'common.contract': 'Contract', 'status.Creado': 'Created', 'status.Con fondos': 'Funded', 'status.Completado': 'Completed', 'status.Cancelado': 'Cancelled',
  },
};

const LangCtx = createContext({ lang: 'es', setLang: () => {}, t: (k) => k });

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || 'es');
  useEffect(() => { localStorage.setItem('lang', lang); document.documentElement.lang = lang; }, [lang]);
  const t = (k) => dict[lang][k] ?? dict.es[k] ?? k;
  return <LangCtx.Provider value={{ lang, setLang, t }}>{children}</LangCtx.Provider>;
}

export const useT = () => useContext(LangCtx);
