import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document {
  userId: mongoose.Types.ObjectId;
  token: string;
  type: 'email-verification' | 'password-reset' | 'refresh';
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TokenSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  token: {
    type: String,
    required: true,
    index: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['email-verification', 'password-reset', 'refresh'],
  },
  expiresAt: {
    type: Date,
    required: true,
    index: true,
    expires: 0, // Auto delete after expiresAt
  },
}, {
  timestamps: true,
});

// Create compound index for faster lookups
TokenSchema.index({ userId: 1, type: 1 });
TokenSchema.index({ token: 1, type: 1 });

export default mongoose.model<IToken>('Token', TokenSchema);