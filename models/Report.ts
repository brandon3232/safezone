import mongoose, { Schema, Document, Model } from 'mongoose'

export type RiskLevel = 'Seguro' | 'Precaución' | 'Riesgo'

export type ReportStatus = 'verified' | 'pending'

export interface IReport extends Document {
  title: string
  description: string
  riskLevel: RiskLevel
  zone: string
  status: ReportStatus
  imageUrl?: string
  authorId: string
  location: {
    type: 'Point'
    coordinates: [number, number]
  }
  createdAt: Date
  updatedAt: Date
}

const ReportSchema = new Schema<IReport>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    riskLevel: {
      type: String,
      enum: ['Seguro', 'Precaución', 'Riesgo'],
      required: true,
    },
    zone: { type: String, required: true, trim: true, maxlength: 100, index: true },
    status: {
      type: String,
      enum: ['verified', 'pending'],
      default: 'verified',
    },
    imageUrl: { type: String },
    authorId: { type: String, required: true, index: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: { type: [Number], required: true },
    },
  },
  { timestamps: true }
)

ReportSchema.index({ location: '2dsphere' })
ReportSchema.index({ zone: 1, createdAt: -1 })

const Report: Model<IReport> =
  mongoose.models.Report ?? mongoose.model<IReport>('Report', ReportSchema)

export default Report
