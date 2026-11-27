import mongoose from 'mongoose';

/**
 * PoshRequest Schema
 * Dedicated, discreet storage model for POSH Policy & Complaint Support follow-up requests.
 * Stored in collection 'posh_requests', completely isolated from ordinary 'enquiries'.
 * 
 * Strict Privacy Guardrails:
 * - Does NOT store complaint narratives, allegation descriptions, witness details, or evidence.
 * - Stores only minimal safe contact details and preferences needed for an authorized consultant to follow up.
 */
const poshRequestSchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: [true, 'Reference ID is required'],
      unique: true,
      index: true,
      trim: true,
      match: [/^VN-POSH-\d{8}-[A-Z0-9]{6}$/, 'Reference ID does not match expected format VN-POSH-YYYYMMDD-XXXXXX'],
    },
    assistanceType: {
      type: String,
      required: [true, 'Type of assistance requested is required'],
      enum: {
        values: [
          'POSH policy and workplace compliance assistance',
          'Confidential complaint-support discussion',
          'General POSH-related consultation',
        ],
        message: 'Invalid assistance type selected.',
      },
      trim: true,
    },
    contactName: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      minlength: [2, 'Contact name must be at least 2 characters'],
      maxlength: [100, 'Contact name cannot exceed 100 characters'],
    },
    preferredContactMethod: {
      type: String,
      required: [true, 'Preferred safe contact method is required'],
      enum: {
        values: ['Telephone', 'Email', 'WhatsApp'],
        message: 'Preferred contact method must be Telephone, Email, or WhatsApp.',
      },
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [120, 'Email address cannot exceed 120 characters'],
      default: '',
    },
    safeToLeaveMessage: {
      type: Boolean,
      default: false,
    },
    preferredContactTime: {
      type: String,
      trim: true,
      maxlength: [100, 'Preferred contact time cannot exceed 100 characters'],
      default: 'Anytime',
    },
    organisationName: {
      type: String,
      trim: true,
      maxlength: [150, 'Organisation name cannot exceed 150 characters'],
      default: '',
    },
    consentAcknowledged: {
      type: Boolean,
      required: [true, 'Consent acknowledgement is required'],
      validate: {
        validator: (v) => v === true,
        message: 'Consent acknowledgement must be confirmed before submission.',
      },
    },
    consentTimestamp: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['NEW', 'CONTACTED', 'IN_PROGRESS', 'CLOSED'],
      default: 'NEW',
      index: true,
    },
    notificationStatus: {
      type: String,
      enum: ['PENDING', 'SENT', 'FAILED', 'UNCONFIGURED'],
      default: 'UNCONFIGURED',
      index: true,
    },
    notificationRecipient: {
      type: String,
      default: null,
    },
    notificationError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'posh_requests',
  }
);

export const PoshRequest = mongoose.model('PoshRequest', poshRequestSchema);
export default PoshRequest;
