// Datos de prueba: node api/seed.js  (usa la variable MONGO del .env)
// Crea un usuario demo y propiedades con imágenes. Es idempotente: borra solo lo creado por el seed.
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/user.model.js';
import Listing from './models/listing.model.js';
import Contract from './models/contract.model.js';
import { Wallet, keccak256, toUtf8Bytes, getCreateAddress } from 'ethers';

dotenv.config();

export const DEMO_USER = {
  username: 'demo',
  email: 'demo@blockchainestate.test',
  password: 'Demo-Estate-2026', // cuenta de prueba, no usar en producción
};

const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const LISTINGS = [
  {
    name: 'Casa moderna con piscina',
    description: 'Casa de dos plantas con piscina, jardín y cocina abierta. Ideal para familias.',
    address: 'Av. Los Pinos 450, Lima',
    regularPrice: 320000, discountPrice: 295000, bathrooms: 3, bedrooms: 4,
    furnished: true, parking: true, type: 'sale', offer: true,
    imageUrls: [img('1600596542815-ffad4c1539a9'), img('1600585154340-be6161a56a0c')],
  },
  {
    name: 'Departamento céntrico con vista',
    description: 'Departamento luminoso en piso 12 con balcón y vista a la ciudad.',
    address: 'Calle Las Begonias 120, Miraflores',
    regularPrice: 1800, discountPrice: 1600, bathrooms: 2, bedrooms: 2,
    furnished: true, parking: true, type: 'rent', offer: true,
    imageUrls: [img('1502672260266-1c1ef2d93688'), img('1522708323590-d24dbb6b0267')],
  },
  {
    name: 'Loft industrial',
    description: 'Loft de techos altos, ladrillo visto y espacio de trabajo.',
    address: 'Jr. Unión 88, Barranco',
    regularPrice: 1200, discountPrice: 0, bathrooms: 1, bedrooms: 1,
    furnished: false, parking: false, type: 'rent', offer: false,
    imageUrls: [img('1505691938895-1758d7feb511')],
  },
  {
    name: 'Villa frente al mar',
    description: 'Villa con acceso directo a la playa, terraza y cuatro dormitorios en suite.',
    address: 'Playa Asia km 97, Cañete',
    regularPrice: 750000, discountPrice: 0, bathrooms: 5, bedrooms: 4,
    furnished: true, parking: true, type: 'sale', offer: false,
    imageUrls: [img('1613490493576-7fde63acd811'), img('1613977257363-707ba9348227')],
  },
  {
    name: 'Casa de campo',
    description: 'Casa rústica rodeada de naturaleza, chimenea y huerto.',
    address: 'Camino a Cieneguilla s/n',
    regularPrice: 180000, discountPrice: 165000, bathrooms: 2, bedrooms: 3,
    furnished: false, parking: true, type: 'sale', offer: true,
    imageUrls: [img('1568605114967-8130f3a36994')],
  },
  {
    name: 'Estudio para estudiantes',
    description: 'Estudio compacto cerca de universidades, servicios incluidos.',
    address: 'Av. Universitaria 1800, San Miguel',
    regularPrice: 650, discountPrice: 0, bathrooms: 1, bedrooms: 1,
    furnished: true, parking: false, type: 'rent', offer: false,
    imageUrls: [img('1554995207-c18c203602cb')],
  },
  {
    name: 'Penthouse con terraza',
    description: 'Penthouse de 220 m² con terraza panorámica, jacuzzi y dos estacionamientos.',
    address: 'Av. El Golf 300, San Isidro',
    regularPrice: 540000, discountPrice: 510000, bathrooms: 3, bedrooms: 3,
    furnished: true, parking: true, type: 'sale', offer: true,
    imageUrls: [img('1512917774080-9991f1c4c750'), img('1600607687939-ce8a6c25118c')],
  },
  {
    name: 'Casa familiar con jardín',
    description: 'Amplia casa con jardín trasero, zona de parrilla y cuarto de servicio.',
    address: 'Calle Los Cedros 77, La Molina',
    regularPrice: 2600, discountPrice: 2400, bathrooms: 3, bedrooms: 4,
    furnished: false, parking: true, type: 'rent', offer: true,
    imageUrls: [img('1570129477492-45c003edd2be'), img('1600566753190-17f0baa2a6c3')],
  },
  {
    name: 'Departamento minimalista',
    description: 'Departamento nuevo con acabados de lujo, gimnasio y coworking en el edificio.',
    address: 'Av. Pardo 610, Miraflores',
    regularPrice: 210000, discountPrice: 0, bathrooms: 2, bedrooms: 2,
    furnished: false, parking: true, type: 'sale', offer: false,
    imageUrls: [img('1560448204-e02f11c3d0e2'), img('1484154218962-a197022b5858')],
  },
  {
    name: 'Cabaña en la montaña',
    description: 'Cabaña de madera con vista a los Andes, ideal para descanso.',
    address: 'Sector Los Pinos, Huaraz',
    regularPrice: 95000, discountPrice: 89000, bathrooms: 1, bedrooms: 2,
    furnished: true, parking: true, type: 'sale', offer: true,
    imageUrls: [img('1449158743715-0a90ebb6d2d8')],
  },
  {
    name: 'Dúplex con piscina común',
    description: 'Dúplex en condominio con piscina, áreas verdes y seguridad 24h.',
    address: 'Av. Primavera 1450, Surco',
    regularPrice: 2100, discountPrice: 0, bathrooms: 2, bedrooms: 3,
    furnished: true, parking: true, type: 'rent', offer: false,
    imageUrls: [img('1600047509807-ba8f99d2cdde'), img('1600210492486-724fe5c67fb0')],
  },
  {
    name: 'Casa colonial restaurada',
    description: 'Casona colonial restaurada en el centro histórico, patio interior y balcones.',
    address: 'Jr. Ica 245, Cercado de Lima',
    regularPrice: 410000, discountPrice: 0, bathrooms: 4, bedrooms: 5,
    furnished: false, parking: false, type: 'sale', offer: false,
    imageUrls: [img('1572120360610-d971b9d7767c')],
  },
];

async function main() {
  if (!process.env.MONGO) throw new Error('Falta la variable MONGO');
  await mongoose.connect(process.env.MONGO);
  let user = await User.findOne({ email: DEMO_USER.email });
  if (!user) {
    user = await User.create({ ...DEMO_USER, password: bcryptjs.hashSync(DEMO_USER.password, 10) });
  }
  // Segundo usuario (otro vendedor) para que el catálogo tenga varios dueños.
  let seller2 = await User.findOne({ email: 'vendedor@blockchainestate.test' });
  if (!seller2) {
    seller2 = await User.create({ username: 'inmobiliaria_sol', email: 'vendedor@blockchainestate.test',
      password: bcryptjs.hashSync(DEMO_USER.password, 10),
      avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=Sol' });
  }
  const owners = [user, seller2].map((u) => u._id.toString());
  await Listing.deleteMany({ userRef: { $in: owners } });
  const docs = await Listing.insertMany(LISTINGS.map((l, i) => ({ ...l, userRef: owners[i % 2] })));

  // Contratos simulados de ejemplo (modo "sim": no existen en la blockchain real).
  await Contract.deleteMany({ userRef: { $in: owners }, mode: 'sim' });
  const states = ['Creado', 'Con fondos', 'Completado', 'Completado', 'Cancelado', 'Con fondos', 'Creado', 'Completado'];
  const contracts = docs.slice(0, states.length).map((l, i) => {
    const seller = Wallet.createRandom().address;
    const buyer = Wallet.createRandom().address;
    const h = (x) => keccak256(toUtf8Bytes(`${l._id}:${x}`));
    const txs = [{ method: 'constructor', hash: h('deploy'), block: 7340000 + i * 37 }];
    if (states[i] !== 'Creado' && states[i] !== 'Cancelado') txs.push({ method: 'deposit()', hash: h('deposit'), block: 7340005 + i * 37 });
    if (states[i] === 'Completado') txs.push({ method: 'approve()', hash: h('a1'), block: 7340009 + i * 37 }, { method: 'approve()', hash: h('a2'), block: 7340012 + i * 37 });
    if (states[i] === 'Cancelado') txs.push({ method: 'cancel()', hash: h('cancel'), block: 7340007 + i * 37 });
    return {
      userRef: l.userRef, mode: 'sim', network: 'simulada', address: getCreateAddress({ from: seller, nonce: 0 }),
      txHash: txs[0].hash, blockNumber: txs[0].block, seller, buyer,
      price: String(Math.max(0.01, Math.round(l.regularPrice / 1000) / 100)),
      listingId: l._id.toString(), title: l.name, propertyAddress: l.address, status: states[i],
      notes: i % 3 === 0 ? 'Contrato de ejemplo creado por el script de datos de prueba.' : undefined,
      transactions: txs.map((t) => ({ ...t, at: new Date(Date.now() - (states.length - i) * 86400000) })),
      createdAt: new Date(Date.now() - (states.length - i) * 86400000),
    };
  });
  await Contract.insertMany(contracts);
  console.log(`Usuarios demo: ${DEMO_USER.email}, vendedor@blockchainestate.test`);
  console.log(`Propiedades creadas: ${docs.length}`);
  console.log(`Contratos simulados creados: ${contracts.length}`);
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e.message); process.exit(1); });
