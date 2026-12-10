import Contract from '../models/contract.model.js';
import { errorHandler } from '../utils/error.js';

const EDITABLE = ['status', 'notes', 'buyer', 'title', 'propertyAddress', 'price', 'blockNumber'];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

export const createContract = async (req, res, next) => {
  try {
    const c = await Contract.create({ ...req.body, userRef: req.user.id });
    res.status(201).json(c);
  } catch (e) { next(e); }
};

export const myContracts = async (req, res, next) => {
  try {
    const q = { userRef: req.user.id };
    if (req.query.mode) q.mode = req.query.mode;
    res.json(await Contract.find(q).sort({ createdAt: -1 }));
  } catch (e) { next(e); }
};

// Búsqueda pública por dirección, hash, título o dirección del inmueble.
export const searchContracts = async (req, res, next) => {
  try {
    const term = (req.query.q || '').trim();
    const limit = Math.min(parseInt(req.query.limit) || 20, 50);
    let q = {};
    if (/^0x[0-9a-fA-F]{64}$/.test(term)) q = { $or: [{ txHash: new RegExp(`^${term}$`, 'i') }, { 'transactions.hash': new RegExp(`^${term}$`, 'i') }] };
    else if (/^0x[0-9a-fA-F]{40}$/.test(term)) q = { $or: ['address', 'seller', 'buyer'].map((f) => ({ [f]: new RegExp(`^${term}$`, 'i') })) };
    else if (term) {
      const rx = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      q = { $or: [{ title: rx }, { propertyAddress: rx }, { listingId: term }] };
    }
    res.json(await Contract.find(q).sort({ createdAt: -1 }).limit(limit));
  } catch (e) { next(e); }
};

export const getContract = async (req, res, next) => {
  try {
    const c = await Contract.findById(req.params.id).catch(() => null);
    if (!c) return next(errorHandler(404, 'Contrato no encontrado'));
    res.json(c);
  } catch (e) { next(e); }
};

const own = async (req, next) => {
  const c = await Contract.findById(req.params.id).catch(() => null);
  if (!c) { next(errorHandler(404, 'Contrato no encontrado')); return null; }
  if (c.userRef !== req.user.id) { next(errorHandler(401, 'Solo puedes modificar tus contratos')); return null; }
  return c;
};

export const updateContract = async (req, res, next) => {
  try {
    const c = await own(req, next); if (!c) return;
    Object.assign(c, pick(req.body, EDITABLE));
    if (req.body.transaction) c.transactions.push({ ...req.body.transaction, at: new Date() });
    await c.save();
    res.json(c);
  } catch (e) { next(e); }
};

export const deleteContract = async (req, res, next) => {
  try {
    const c = await own(req, next); if (!c) return;
    await c.deleteOne();
    res.json({ success: true });
  } catch (e) { next(e); }
};
