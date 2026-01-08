import mongoose, { Document, Schema, HydratedDocument } from 'mongoose';

export interface IPost extends Document {
  title: string;
  content: string;
  slug: string;
  author: mongoose.Types.ObjectId;
  isDeleted: boolean;
  deletedAt?: Date;
}

const PostSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Generate slug from title
PostSchema.pre(
  'save',
  async function (this: HydratedDocument<IPost>) {
    if (!this.isModified('title')) return;
    if (!this.title) return;

    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
);

export default mongoose.model<IPost>('Post', PostSchema);