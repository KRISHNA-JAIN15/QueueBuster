import mongoose, { Schema, Document, Model } from 'mongoose';

// User Interface
export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  name: string;
  businessName: string;
  password: string;
  createdAt: Date;
  updatedAt: Date;
}

// Business Interface
export interface IBusiness extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  ownerId: mongoose.Types.ObjectId;
  queueCode: string;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Token Interface
export interface IToken extends Document {
  _id: mongoose.Types.ObjectId;
  queueCode: string;
  number: number;
  status: 'waiting' | 'serving' | 'completed' | 'no-show';
  customerName?: string;
  phoneNumber?: string;
  createdAt: Date;
  servedAt?: Date;
  completedAt?: Date;
  estimatedWaitTime?: number;
}

// Queue Interface
export interface IQueue extends Document {
  _id: mongoose.Types.ObjectId;
  queueCode: string;
  nextNumber: number;
  isOpen: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// User Schema
const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Business Schema
const BusinessSchema = new Schema<IBusiness>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    queueCode: {
      type: String,
      required: true,
      unique: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Token Schema
const TokenSchema = new Schema<IToken>(
  {
    queueCode: {
      type: String,
      required: true,
      index: true,
    },
    number: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'serving', 'completed', 'no-show'],
      default: 'waiting',
    },
    customerName: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    servedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
    estimatedWaitTime: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for queueCode and number
TokenSchema.index({ queueCode: 1, number: 1 });

// Queue Schema
const QueueSchema = new Schema<IQueue>(
  {
    queueCode: {
      type: String,
      required: true,
      unique: true,
    },
    nextNumber: {
      type: Number,
      default: 1,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Export models (handle hot reloading in development)
export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export const Business: Model<IBusiness> =
  mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);

export const Token: Model<IToken> =
  mongoose.models.Token || mongoose.model<IToken>('Token', TokenSchema);

export const Queue: Model<IQueue> =
  mongoose.models.Queue || mongoose.model<IQueue>('Queue', QueueSchema);
