import mongoose, { Document, Schema } from 'mongoose';

export interface IErrorLog extends Document {
  message: string;
  stack?: string;
  errorType: string;
  statusCode?: number;
  path?: string;
  method?: string;
  userId?: mongoose.Types.ObjectId;
  timestamp: Date;
}

const ErrorLogSchema: Schema = new Schema({
  message: {
    type: String,
    required: true,
  },
  stack: {
    type: String,
  },
  errorType: {
    type: String,
    required: true,
  },
  statusCode: {
    type: Number,
  },
  path: {
    type: String,
  },
  method: {
    type: String,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for faster queries and cleanup
ErrorLogSchema.index({ timestamp: -1 });

export default mongoose.model<IErrorLog>('ErrorLog', ErrorLogSchema);