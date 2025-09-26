import { z } from 'zod';
import { FormFactoryConfig } from '../FormFactory';

// Validation schema for performance review form
export const performanceReviewValidationSchema = z.object({
  reviewPeriodStart: z.string().min(1, 'Review period start date is required'),
  reviewPeriodEnd: z.string().min(1, 'Review period end date is required'),
  overallRating: z.number().min(1, 'Overall rating is required').max(5, 'Rating must be between 1 and 5'),
  achievements: z.string().optional(),
  areasForImprovement: z.string().optional(),
  performanceGoals: z.string().optional(),
  reviewerComments: z.string().optional()
}).refine((data) => {
  if (data.reviewPeriodStart && data.reviewPeriodEnd) {
    return new Date(data.reviewPeriodStart) <= new Date(data.reviewPeriodEnd);
  }
  return true;
}, {
  message: "Review period end date must be after start date",
  path: ["reviewPeriodEnd"]
});

export type PerformanceReviewFormData = z.infer<typeof performanceReviewValidationSchema>;

// Rating options for the star rating
export const ratingOptions = [
  { value: 1, label: '1 Star - Needs Improvement' },
  { value: 2, label: '2 Stars - Below Expectations' },
  { value: 3, label: '3 Stars - Meets Expectations' },
  { value: 4, label: '4 Stars - Exceeds Expectations' },
  { value: 5, label: '5 Stars - Outstanding' }
];

export const performanceReviewFormConfig: FormFactoryConfig = {
  title: 'Performance Review',
  description: 'Create a comprehensive performance review',
  layout: 'two-column',
  submitLabel: 'Create Review',
  cancelLabel: 'Cancel', 
  sections: [
    {
      title: 'Review Period',
      description: 'Define the time period for this performance review',
      fields: [
        {
          name: 'reviewPeriodStart',
          label: 'Review Period Start',
          type: 'date',
          required: true,
          placeholder: 'Select start date'
        },
        {
          name: 'reviewPeriodEnd',
          label: 'Review Period End',
          type: 'date',
          required: true,
          placeholder: 'Select end date'
        }
      ]
    },
    
    {
      title: 'Overall Rating',
      description: 'Provide an overall performance rating',
      fields: [
        {
          name: 'overallRating',
          label: 'Overall Rating',
          type: 'select',
          required: true,
          options: ratingOptions.map(opt => ({ value: opt.value.toString(), label: opt.label })),
          placeholder: 'Select rating'
        }
      ]
    },
    
    {
      title: 'Performance Details',
      description: 'Detailed performance feedback and assessment',
      fields: [
        {
          name: 'achievements',
          label: 'Key Achievements',
          type: 'textarea',
          placeholder: 'Describe key achievements during this review period...',
          rows: 4
        },
        {
          name: 'areasForImprovement',
          label: 'Areas for Improvement',
          type: 'textarea',
          placeholder: 'Identify areas where the employee can improve...',
          rows: 4
        },
        {
          name: 'performanceGoals',
          label: 'Performance Goals',
          type: 'textarea',
          placeholder: 'Set performance goals for the next review period...',
          rows: 4
        },
        {
          name: 'reviewerComments',
          label: 'Reviewer Comments',
          type: 'textarea',
          placeholder: 'Additional comments from the reviewer...',
          rows: 4
        }
      ]
    }
  ]
};