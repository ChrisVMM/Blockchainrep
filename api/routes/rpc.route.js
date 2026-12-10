import express from 'express';

// Proxy de solo lectura a Polygon Amoy con varios RPC públicos de respaldo.
const RPCS = (process.env.AMOY_RPCS || [
  'https://polygon-amoy-bor-rpc.publicnode.com',
  'https://polygon-amoy.drpc.org',
  'https://rpc-amoy.polygon.technology',
].join(',')).split(',');

const ALLOWED = new Set([
  'eth_chainId', 'net_version', 'eth_blockNumber', 'eth_getBlockByNumber', 'eth_getBlockByHash',
  'eth_getTransactionByHash', 'eth_getTransactionReceipt', 'eth_getCode', 'eth_getBalance',
  'eth_call', 'eth_getLogs', 'eth_gasPrice',
]);

const router = express.Router();

router.post('/', async (req, res) => {
  const reqs = Array.isArray(req.body) ? req.body : [req.body];
  if (reqs.some((r) => !ALLOWED.has(r?.method))) {
    return res.status(400).json({ jsonrpc: '2.0', id: reqs[0]?.id ?? null, error: { code: -32601, message: 'Método no permitido' } });
  }
  for (const url of RPCS) {
    try {
      const r = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req.body),
        signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) continue;
      return res.json(await r.json());
    } catch { /* probar el siguiente */ }
  }
  res.status(502).json({ jsonrpc: '2.0', id: reqs[0]?.id ?? null, error: { code: -32000, message: 'Ningún RPC de Amoy respondió' } });
});

export default router;
