import mongoose from 'mongoose';

// Registro de un contrato creado desde la plataforma (real en Amoy o simulado).
const contractSchema = new mongoose.Schema(
  {
    userRef: { type: String, required: true, index: true },
    mode: { type: String, enum: ['real', 'sim'], required: true },
    network: { type: String, default: 'polygon-amoy' },
    address: { type: String, required: true, index: true },
    txHash: { type: String, index: true },
    blockNumber: Number,
    seller: String,
    buyer: String,
    price: { type: String, required: true }, // en POL
    listingId: String,
    title: { type: String, required: true },
    propertyAddress: String,
    status: { type: String, default: 'Creado' },
    notes: String,
    transactions: [{ method: String, hash: String, block: Number, at: Date }],
  },
  { timestamps: true }
);

contractSchema.index({ title: 'text', propertyAddress: 'text' });

export default mongoose.model('Contract', contractSchema);
