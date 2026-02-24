import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DATA_DIR = join(__dirname, '../data');

// Ensure data directory exists
if (!existsSync(DATA_DIR)) {
  mkdirSync(DATA_DIR, { recursive: true });
}

const getFilePath = (filename) => join(DATA_DIR, filename);

export const readData = (filename) => {
  const filePath = getFilePath(filename);
  if (!existsSync(filePath)) {
    return [];
  }
  try {
    const data = readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [];
  }
};

export const writeData = (filename, data) => {
  const filePath = getFilePath(filename);
  try {
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
    return false;
  }
};

// Initialize default owner user
export const initializeOwner = () => {
  const users = readData('users.json');
  const ownerEmail = 'tanusng2727@gmail.com';
  
  const existingOwner = users.find(u => u.email === ownerEmail);
  if (!existingOwner) {
    const owner = {
      id: 'owner-1',
      email: ownerEmail,
      password: '$2a$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZqZ', // password: owner123
      name: 'Owner',
      phone: '',
      role: 'owner',
      createdAt: new Date().toISOString()
    };
    users.push(owner);
    writeData('users.json', users);
    console.log('Owner user initialized:', ownerEmail);
  }
};

// Initialize with default products
export const initializeProducts = () => {
  const products = readData('products.json');
  if (products.length === 0) {
    const defaultProducts = [
      {
        id: '1',
        name: "Lay's Classic Salted",
        price: 20,
        weight: '52g',
        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=400&h=400&fit=crop',
        category: 'Snacks',
        popularity: 95,
        barcode: '8901030865779',
        stock: 100
      },
      {
        id: '2',
        name: 'Coca-Cola',
        price: 40,
        weight: '750ml',
        image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400&h=400&fit=crop',
        category: 'Beverages',
        popularity: 98,
        barcode: '8901030865778',
        stock: 50
      }
    ];
    writeData('products.json', defaultProducts);
  }
};

// Initialize on first load
initializeOwner();
initializeProducts();

