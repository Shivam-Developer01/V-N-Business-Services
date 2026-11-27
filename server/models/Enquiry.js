import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: [true, 'Ticket ID is required'],
      unique: true,
      index: true,
      trim: true,
      match: [/^VN-\d{8}-[A-Z0-9]{6}$/, 'Ticket ID does not match expected format VN-YYYYMMDD-XXXXXX'],
    },
    fullName: {
      type: String,
      required: [true, 'Customer full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
      maxlength: [120, 'Email address cannot exceed 120 characters'],
    },
    serviceId: {
      type: String,
      required: [true, 'Service identifier is required'],
      trim: true,
      lowercase: true,
    },
    serviceName: {
      type: String,
      required: [true, 'Trusted service name is required'],
      trim: true,
    },
    serviceCategory: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: [150, 'Company/property name cannot exceed 150 characters'],
      default: '',
    },
    city: {
      type: String,
      trim: true,
      maxlength: [100, 'City cannot exceed 100 characters'],
      default: 'Delhi',
    },
    state: {
      type: String,
      trim: true,
      maxlength: [100, 'State cannot exceed 100 characters'],
      default: 'Delhi',
    },
    locationDetails: {
      type: String,
      trim: true,
      maxlength: [250, 'Location details cannot exceed 250 characters'],
      default: '',
    },
    serviceSpecificFields: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
    requirementDescription: {
      type: String,
      required: [true, 'Requirement description is required'],
      trim: true,
      minlength: [10, 'Requirement description must be at least 10 characters'],
      maxlength: [3000, 'Requirement description cannot exceed 3000 characters'],
    },
    status: {
      type: String,
      enum: ['NEW', 'IN_REVIEW', 'CONTACTED', 'CLOSED'],
      default: 'NEW',
      index: true,
    },
    notificationStatus: {
      type: String,
      enum: ['PENDING', 'SENT', 'FAILED'],
      default: 'PENDING',
      index: true,
    },
    notificationError: {
      type: String,
      default: null,
    },
    clientIp: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for querying enquiries by date and status
enquirySchema.index({ createdAt: -1, status: 1 });

export const Enquiry = mongoose.models.Enquiry || mongoose.model('Enquiry', enquirySchema);
export default Enquiry;
