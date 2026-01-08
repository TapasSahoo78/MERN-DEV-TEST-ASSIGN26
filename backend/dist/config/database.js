"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = __importDefault(require("../utils/logger"));
class Database {
    constructor() {
        this.isConnected = false;
    }
    static getInstance() {
        if (!Database.instance) {
            Database.instance = new Database();
        }
        return Database.instance;
    }
    async connect() {
        if (this.isConnected) {
            logger_1.default.info('Using existing database connection');
            return;
        }
        try {
            const mongoURI = process.env.MONGODB_URI;
            if (!mongoURI) {
                throw new Error('MONGODB_URI is not defined in environment variables');
            }
            const options = {
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            };
            await mongoose_1.default.connect(mongoURI, options);
            this.isConnected = true;
            logger_1.default.info('MongoDB connected successfully');
            // Setup event listeners
            this.setupEventListeners();
        }
        catch (error) {
            logger_1.default.error('MongoDB connection error:', error);
            process.exit(1);
        }
    }
    setupEventListeners() {
        mongoose_1.default.connection.on('connected', () => {
            logger_1.default.info('Mongoose connected to DB');
        });
        mongoose_1.default.connection.on('error', (err) => {
            logger_1.default.error('Mongoose connection error:', err);
        });
        mongoose_1.default.connection.on('disconnected', () => {
            logger_1.default.warn('Mongoose disconnected from DB');
            this.isConnected = false;
        });
        process.on('SIGINT', async () => {
            await mongoose_1.default.connection.close();
            logger_1.default.info('Mongoose connection closed due to app termination');
            process.exit(0);
        });
    }
    async disconnect() {
        if (this.isConnected) {
            await mongoose_1.default.connection.close();
            this.isConnected = false;
            logger_1.default.info('✅ MongoDB disconnected successfully');
        }
    }
    getConnectionStatus() {
        return this.isConnected;
    }
    getMongooseInstance() {
        return mongoose_1.default;
    }
}
exports.default = Database.getInstance();
