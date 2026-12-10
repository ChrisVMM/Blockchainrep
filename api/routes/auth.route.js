import express from 'express';
import { google, signOut, signin, signup, walletNonce, walletLogin } from '../controllers/auth.controller.js';

const router = express.Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.post('/google', google);
router.get('/signout', signOut)
router.get('/wallet/nonce/:address', walletNonce);
router.post('/wallet', walletLogin);

export default router;