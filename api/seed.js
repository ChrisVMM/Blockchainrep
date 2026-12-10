// Datos de prueba: node api/seed.js  (usa la variable MONGO del .env)
// Crea un usuario demo y propiedades con imágenes. Es idempotente: borra solo lo creado por el seed.
import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/user.model.js';
import Listing from './models/listing.model.js';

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
];

async function main() {
  if (!process.env.MONGO) throw new Error('Falta la variable MONGO');
  await mongoose.connect(process.env.MONGO);
  let user = await User.findOne({ email: DEMO_USER.email });
  if (!user) {
    user = await User.create({ ...DEMO_USER, password: bcryptjs.hashSync(DEMO_USER.password, 10) });
  }
  await Listing.deleteMany({ userRef: user._id.toString() });
  const docs = await Listing.insertMany(LISTINGS.map((l) => ({ ...l, userRef: user._id.toString() })));
  console.log(`Usuario demo: ${DEMO_USER.email}`);
  console.log(`Propiedades creadas: ${docs.length}`);
  await mongoose.disconnect();
}

main().catch((e) => { console.error(e.message); process.exit(1); });
