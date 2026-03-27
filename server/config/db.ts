import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const liveDB = 'mongodb+srv://ali-islamic:xlUR8DWnt7jpcw2M@cluster0.0nsjvku.mongodb.net/gamerNew?retryWrites=true&w=majority';
    const localDB = 'mongodb://127.0.0.1:27017/elitebet';
    
    let mongoURI = process.env.MONGO_URI;
    if (!mongoURI) {
      mongoURI = process.env.NODE_ENV === 'production' ? liveDB : localDB;
    }

    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host} (${process.env.NODE_ENV === 'production' ? 'Live' : 'Local'})`);
  } catch (error: any) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
