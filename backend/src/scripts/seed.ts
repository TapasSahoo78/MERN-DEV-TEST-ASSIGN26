import 'module-alias/register';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import path from 'path';
import User from '../models/User';
import logger from '../utils/logger';

// Load environment variables
dotenv.config({ 
  path: path.resolve(process.cwd(), '.env.development')
});

const seedAdmin = async () => {
  try {
    // Connect to database
    const mongoURI = process.env.MONGODB_URI;
    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined');
    }

    await mongoose.connect(mongoURI);
    logger.info('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@blog.com' });
    
    if (existingAdmin) {
      logger.info('Admin user already exists');
      
      // Update existing admin if needed
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      await existingAdmin.save();
      logger.info('Updated existing admin user');
    } else {
      // Create new admin user
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);

      const adminUser = new User({
        username: 'admin',
        email: 'admin@blog.com',
        password: hashedPassword,
        role: 'admin',
        isActive: true,
      });

      await adminUser.save();
      logger.info('Admin user created successfully');
    }

    // Create sample regular user
    const existingUser = await User.findOne({ email: 'user@blog.com' });
    
    if (!existingUser) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('User@123', salt);

      const regularUser = new User({
        username: 'testuser',
        email: 'user@blog.com',
        password: hashedPassword,
        role: 'user',
        isActive: true,
      });

      await regularUser.save();
      logger.info('Regular user created successfully');
    }

    // Display created users
    const users = await User.find().select('username email role isActive');
    logger.info('📋 Users in database:', users);

    // Close connection
    await mongoose.connection.close();
    logger.info('Database connection closed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedAdmin();