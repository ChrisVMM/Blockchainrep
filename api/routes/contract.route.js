import express from 'express';
import { verifyToken } from '../utils/verifyUser.js';
import {
  createContract, myContracts, searchContracts, getContract, updateContract, deleteContract,
} from '../controllers/contract.controller.js';

const router = express.Router();
router.get('/search', searchContracts);
router.get('/mine', verifyToken, myContracts);
router.post('/', verifyToken, createContract);
router.get('/:id', getContract);
router.put('/:id', verifyToken, updateContract);
router.delete('/:id', verifyToken, deleteContract);
export default router;
