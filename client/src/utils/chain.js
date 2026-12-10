import {
  BrowserProvider,
  ContractFactory,
  Contract,
  Wallet,
  keccak256,
  toUtf8Bytes,
  getCreateAddress,
  parseEther,
  formatEther,
  isAddress,
  JsonRpcProvider,
  Interface,
} from 'ethers';
import { PROPERTY_SALE_ABI, PROPERTY_SALE_BYTECODE } from './PropertySale';

// ---------- Red real: Polygon Amoy (testnet) ----------
export const AMOY = {
  chainId: '0x13882', // 80002
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
  rpcUrls: ['https://polygon-amoy-bor-rpc.publicnode.com', 'https://rpc-amoy.polygon.technology'],
  blockExplorerUrls: ['https://amoy.polygonscan.com'],
};

export const explorers = {
  polygonscan: {
    name: 'PolygonScan',
    tx: (h) => `https://amoy.polygonscan.com/tx/${h}`,
    address: (a) => `https://amoy.polygonscan.com/address/${a}`,
  },
  oklink: {
    name: 'OKLink',
    tx: (h) => `https://www.oklink.com/amoy/tx/${h}`,
    address: (a) => `https://www.oklink.com/amoy/address/${a}`,
  },
};

export const STATES = ['Creado', 'Con fondos', 'Completado', 'Cancelado'];

async function ensureAmoy() {
  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: AMOY.chainId }],
    });
  } catch (e) {
    if (e.code === 4902) {
      await window.ethereum.request({ method: 'wallet_addEthereumChain', params: [AMOY] });
    } else throw e;
  }
}

export async function connectWallet() {
  if (!window.ethereum) throw new Error('No se detectó MetaMask. Instálala o usa el modo simulación.');
  await window.ethereum.request({ method: 'eth_requestAccounts' });
  await ensureAmoy();
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  const balance = formatEther(await provider.getBalance(address));
  return { provider, signer, address, balance };
}

/** Despliega PropertySale. onSent se llama con el hash apenas se envía. */
export async function deployReal(signer, { buyer, price, listingId, title, addr }, onSent) {
  if (!isAddress(buyer)) throw new Error('La dirección del comprador no es válida.');
  const factory = new ContractFactory(PROPERTY_SALE_ABI, PROPERTY_SALE_BYTECODE, signer);
  const contract = await factory.deploy(buyer, parseEther(String(price)), listingId, title, addr);
  const tx = contract.deploymentTransaction();
  onSent?.(tx.hash);
  const receipt = await tx.wait();
  return {
    hash: tx.hash,
    address: await contract.getAddress(),
    block: receipt.blockNumber,
    gasUsed: receipt.gasUsed.toString(),
  };
}

export function attach(address, signer) {
  return new Contract(address, PROPERTY_SALE_ABI, signer);
}

export async function readContract(c) {
  const [seller, buyer, price, state, buyerApproved, sellerApproved, title, addr, listingId] =
    await Promise.all([
      c.seller(), c.buyer(), c.price(), c.state(), c.buyerApproved(), c.sellerApproved(),
      c.propertyTitle(), c.propertyAddress(), c.listingId(),
    ]);
  return {
    seller, buyer, price: formatEther(price), state: Number(state),
    buyerApproved, sellerApproved, title, addr, listingId,
  };
}

export async function sendReal(c, method, price, onSent) {
  const tx = method === 'deposit' ? await c.deposit({ value: parseEther(String(price)) }) : await c[method]();
  onSent?.(tx.hash);
  const r = await tx.wait();
  return { hash: tx.hash, block: r.blockNumber, gasUsed: r.gasUsed.toString() };
}

// ---------- Modo simulación (cadena local en el navegador) ----------
// Reproduce la misma lógica que contracts/PropertySale.sol sin gastar gas real.
const GAS = { deploy: 812345, deposit: 52310, approve: 48122, approveFinal: 71904, cancel: 39870 };
const GAS_PRICE_GWEI = 30;

export function createSimChain() {
  const seller = Wallet.createRandom();
  const buyer = Wallet.createRandom();
  return {
    block: 7_340_000 + Math.floor(Math.random() * 10000),
    accounts: {
      [seller.address]: { label: 'Vendedor', balance: 100 },
      [buyer.address]: { label: 'Comprador', balance: 500 },
    },
    seller: seller.address,
    buyer: buyer.address,
    nonce: {},
    contracts: {},
    txs: [],
  };
}

const fee = (gas) => (gas * GAS_PRICE_GWEI) / 1e9;

function mine(chain, { from, to, method, value = 0, gas, events }) {
  const n = chain.nonce[from] ?? 0;
  chain.nonce[from] = n + 1;
  chain.block += 1 + Math.floor(Math.random() * 3);
  const hash = keccak256(toUtf8Bytes(`${from}:${n}:${method}:${Date.now()}:${Math.random()}`));
  const tx = {
    hash, from, to, method, value, gasUsed: gas, fee: fee(gas),
    block: chain.block, timestamp: new Date().toISOString(), status: 'Éxito', events,
  };
  chain.accounts[from].balance -= fee(gas) + value;
  chain.txs.unshift(tx);
  return tx;
}

function fail(chain, from, method, reason) {
  const err = new Error(`Transacción revertida: ${reason}`);
  err.reverted = true;
  return err;
}

export function simDeploy(chain, { price, listingId, title, addr }) {
  const from = chain.seller;
  const n = chain.nonce[from] ?? 0;
  const address = getCreateAddress({ from, nonce: n });
  if (!(Number(price) > 0)) throw fail(chain, from, 'deploy', 'datos invalidos');
  const tx = mine(chain, { from, to: null, method: 'constructor', gas: GAS.deploy, events: ['Contrato creado'] });
  tx.contractAddress = address;
  chain.contracts[address] = {
    seller: chain.seller, buyer: chain.buyer, price: Number(price), listingId, title, addr,
    state: 0, buyerApproved: false, sellerApproved: false, balance: 0,
  };
  return { ...tx, address };
}

export function simCall(chain, address, method, as) {
  const c = chain.contracts[address];
  const from = as === 'buyer' ? c.buyer : c.seller;
  if (method === 'deposit') {
    if (from !== c.buyer) throw fail(chain, from, method, 'NotParty()');
    if (c.state !== 0) throw fail(chain, from, method, 'BadState()');
    if (chain.accounts[from].balance < c.price) throw fail(chain, from, method, 'saldo insuficiente');
    c.state = 1; c.balance = c.price;
    return mine(chain, { from, to: address, method: 'deposit()', value: c.price, gas: GAS.deposit, events: [`Funded(${c.price} POL)`] });
  }
  if (method === 'approve') {
    if (c.state !== 1) throw fail(chain, from, method, 'BadState()');
    if (from === c.buyer) c.buyerApproved = true; else c.sellerApproved = true;
    const events = [`Approved(${as === 'buyer' ? 'comprador' : 'vendedor'})`];
    let gas = GAS.approve;
    if (c.buyerApproved && c.sellerApproved) {
      c.state = 2; chain.accounts[c.seller].balance += c.balance; c.balance = 0;
      events.push(`Completed(${c.price} POL → vendedor)`); gas = GAS.approveFinal;
    }
    return mine(chain, { from, to: address, method: 'approve()', gas, events });
  }
  if (method === 'cancel') {
    if (c.state >= 2) throw fail(chain, from, method, 'BadState()');
    const events = ['Cancelled'];
    if (c.state === 1) { chain.accounts[c.buyer].balance += c.balance; c.balance = 0; events.push('Reembolso al comprador'); }
    c.state = 3;
    return mine(chain, { from, to: address, method: 'cancel()', gas: GAS.cancel, events });
  }
  throw new Error('Método desconocido');
}

export const short = (s, n = 6) => (s ? `${s.slice(0, n + 2)}…${s.slice(-4)}` : '');

// ---------- Lectura pública de la blockchain (sin billetera) ----------
let readProvider;
// Lee a través del backend (/api/rpc), que reparte entre varios RPC públicos.
const rpc = () => (readProvider ??= new JsonRpcProvider(`${window.location.origin}/api/rpc`, 80002, { staticNetwork: true, batchMaxCount: 1 }));
const iface = new Interface(PROPERTY_SALE_ABI);

/** Lee un hash de transacción o una dirección en Polygon Amoy. */
export async function readOnChain(query) {
  const p = rpc();
  const q = query.trim();
  if (/^0x[0-9a-fA-F]{64}$/.test(q)) {
    const [tx, receipt] = await Promise.all([p.getTransaction(q), p.getTransactionReceipt(q)]);
    if (!tx) return null;
    const block = receipt ? await p.getBlock(receipt.blockNumber) : null;
    let method = tx.to ? 'call' : 'constructor';
    try { if (tx.to) method = iface.parseTransaction({ data: tx.data, value: tx.value })?.name ?? method; } catch { /* otro contrato */ }
    const events = (receipt?.logs ?? []).map((l) => { try { return iface.parseLog(l)?.name; } catch { return null; } }).filter(Boolean);
    return {
      kind: 'tx', hash: q, from: tx.from, to: tx.to, contractAddress: receipt?.contractAddress ?? null,
      value: formatEther(tx.value), block: receipt?.blockNumber ?? null,
      status: receipt ? (receipt.status === 1 ? 'Éxito' : 'Fallida') : 'Pendiente',
      gasUsed: receipt?.gasUsed?.toString(), method, events,
      timestamp: block ? new Date(block.timestamp * 1000).toISOString() : null,
    };
  }
  if (/^0x[0-9a-fA-F]{40}$/.test(q)) {
    const [code, balance] = await Promise.all([p.getCode(q), p.getBalance(q)]);
    const out = { kind: code === '0x' ? 'wallet' : 'contract', address: q, balance: formatEther(balance) };
    if (out.kind === 'contract') {
      try { out.propertySale = await readContract(new Contract(q, PROPERTY_SALE_ABI, p)); } catch { out.propertySale = null; }
    }
    return out;
  }
  return null;
}

// ---------- Inicio de sesión con MetaMask ----------
export async function walletSignIn() {
  if (!window.ethereum) throw new Error('NO_METAMASK');
  const [address] = await window.ethereum.request({ method: 'eth_requestAccounts' });
  const { message } = await (await fetch(`/api/auth/wallet/nonce/${address}`)).json();
  const signature = await window.ethereum.request({ method: 'personal_sign', params: [message, address] });
  const res = await fetch('/api/auth/wallet', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ address, signature }),
  });
  const data = await res.json();
  if (data.success === false) throw new Error(data.message);
  return data;
}

// ---------- Registro de contratos en la plataforma ----------
const json = async (r) => { const d = await r.json(); if (d?.success === false) throw new Error(d.message); return d; };
export const api = {
  save: (c) => fetch('/api/contract', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }).then(json),
  update: (id, c) => fetch(`/api/contract/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) }).then(json),
  remove: (id) => fetch(`/api/contract/${id}`, { method: 'DELETE' }).then(json),
  mine: () => fetch('/api/contract/mine').then(json),
  search: (q) => fetch(`/api/contract/search?q=${encodeURIComponent(q)}`).then(json),
};
