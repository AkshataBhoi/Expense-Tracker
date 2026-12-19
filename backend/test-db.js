import mongoose from 'mongoose';
import { Account } from './src/models/Account.js';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');
    
    const acc = new Account({
      user: new mongoose.Types.ObjectId(),
      name: 'Test Account',
      type: 'bank'
    });
    
    await acc.save();
    console.log('Account saved:', acc);
    
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
