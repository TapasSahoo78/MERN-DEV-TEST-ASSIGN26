import mongoose from 'mongoose';
import logger from '../utils/logger';

class Database {
    private static instance: Database;
    private isConnected = false;

    private constructor() { }

    static getInstance(): Database {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }

    async connect(): Promise<void> {
        if (this.isConnected) {
            logger.info('Using existing database connection');
            return;
        }

        try {
            const mongoURI = process.env.MONGODB_URI;

            if (!mongoURI) {
                throw new Error('MONGODB_URI is not defined in environment variables');
            }

            const options: mongoose.ConnectOptions = {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            };

            await mongoose.connect(mongoURI, options);

            this.isConnected = true;
            logger.info('MongoDB connected successfully');

            // Setup event listeners
            this.setupEventListeners();

        } catch (error) {
            logger.error('MongoDB connection error:', error);
            process.exit(1);
        }
    }

    private setupEventListeners(): void {
        mongoose.connection.on('connected', () => {
            logger.info('Mongoose connected to DB');
        });

        mongoose.connection.on('error', (err) => {
            logger.error('Mongoose connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            logger.warn('Mongoose disconnected from DB');
            this.isConnected = false;
        });

        process.on('SIGINT', async () => {
            await mongoose.connection.close();
            logger.info('Mongoose connection closed due to app termination');
            process.exit(0);
        });
    }

    async disconnect(): Promise<void> {
        if (this.isConnected) {
            await mongoose.connection.close();
            this.isConnected = false;
            logger.info('✅ MongoDB disconnected successfully');
        }
    }

    getConnectionStatus(): boolean {
        return this.isConnected;
    }

    getMongooseInstance(): typeof mongoose {
        return mongoose;
    }
}

export default Database.getInstance();