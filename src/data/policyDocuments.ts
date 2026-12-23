export type PolicyDocKey = 'privacy' | 'terms' | 'refund';

export interface PolicySection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
  afterParagraphs?: string[];
}

export interface PolicyDocument {
  key: PolicyDocKey;
  label: string;
  title: string;
  effectiveDate: string;
  intro?: string[];
  sections: PolicySection[];
  closing: string;
}

export const POLICY_DOCUMENTS: Record<PolicyDocKey, PolicyDocument> = {
  privacy: {
    key: 'privacy',
    label: 'Privacy Policy',
    title: 'MERILLES CHESS ACADEMY – PRIVACY POLICY',
    effectiveDate: 'November 6, 2026',
    intro: [
      'At Merilles Chess Academy (MCA), we value and respect your privacy. This Privacy Policy explains how we collect, use, and protect the information you provide through our website, enrollment forms, and academy programs.',
    ],
    sections: [
      {
        heading: 'Information We Collect',
        paragraphs: ['We may collect the following information:'],
        bullets: [
          'Student name',
          'Parent/Guardian name',
          'Email address',
          'Contact number',
          'Facebook profile link',
          'City or location',
          'Chess experience and program preferences',
          'Information submitted through our inquiry and enrollment forms',
        ],
      },
      {
        heading: 'How We Use Your Information',
        paragraphs: ['The information collected is used to:'],
        bullets: [
          'Process inquiries and enrollments',
          'Communicate class schedules and academy updates',
          'Provide educational services and student support',
          'Improve our programs and website experience',
          'Maintain academy records and administration',
        ],
      },
      {
        heading: 'Protection of Personal Information',
        paragraphs: [
          'Merilles Chess Academy takes reasonable measures to protect personal information from unauthorized access, disclosure, or misuse. Personal information will only be accessed by authorized academy personnel when necessary.',
        ],
      },
      {
        heading: 'Photos and Media',
        paragraphs: [
          'Photos, videos, testimonials, tournament highlights, and academy activities may be used on our website, social media pages, promotional materials, and academy publications.',
          'Parents or students who prefer not to appear in promotional content may request exclusion by contacting the academy.',
        ],
      },
      {
        heading: 'Information Sharing',
        paragraphs: [
          'Merilles Chess Academy does not sell, rent, or trade personal information to third parties.',
          'Information may only be disclosed when:',
        ],
        bullets: [
          'Required by law;',
          'Necessary to provide academy services; or',
          'Authorized by the student or parent/guardian.',
        ],
      },
      {
        heading: 'External Links',
        paragraphs: [
          'Our website may contain links to external websites or social media platforms. Merilles Chess Academy is not responsible for the privacy practices of third-party websites.',
        ],
      },
      {
        heading: 'Changes to this Policy',
        paragraphs: [
          'We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.',
        ],
      },
      {
        heading: 'Contact Us',
        paragraphs: [
          'For questions regarding this Privacy Policy, please contact:',
          'Merilles Chess Academy',
          'Calapan City, Oriental Mindoro, Philippines',
          'Email: merilleschessacademy@gmail.com',
        ],
      },
    ],
    closing:
      'By using our website, submitting forms, or enrolling in any academy program, you acknowledge that you have read and understood this Privacy Policy.',
  },
  terms: {
    key: 'terms',
    label: 'Terms & Conditions',
    title: 'MERILLES CHESS ACADEMY – TERMS & CONDITIONS',
    effectiveDate: 'November 6, 2026',
    sections: [
      {
        heading: '1. ACCEPTANCE OF TERMS',
        paragraphs: [
          'By accessing the Merilles Chess Academy website, enrolling in classes, participating in programs, or using our services, you agree to comply with these Terms & Conditions.',
        ],
      },
      {
        heading: '2. ENROLLMENT',
        paragraphs: ['Enrollment is confirmed only after:'],
        bullets: [
          'Submission of the required information',
          'Acceptance by the academy',
          'Payment of applicable fees',
        ],
        afterParagraphs: [
          'MCA reserves the right to accept or decline enrollment applications.',
        ],
      },
      {
        heading: '3. ATTENDANCE AND PARTICIPATION',
        paragraphs: ['Students are expected to:'],
        bullets: [
          'Attend sessions on time',
          'Demonstrate respectful behavior',
          'Follow coach instructions',
          'Maintain a positive learning environment',
        ],
        afterParagraphs: [
          'Disruptive, abusive, or inappropriate behavior may result in suspension or removal from programs.',
        ],
      },
      {
        heading: '4. FEES AND PAYMENTS',
        paragraphs: [
          'All fees must be paid according to academy requirements.',
          'Failure to complete payment may result in loss of reserved slots or suspension of participation.',
        ],
      },
      {
        heading: '5. REFUND POLICY',
        paragraphs: [
          'All payments are subject to the official MCA Refund Policy.',
          'By completing payment, students and parents acknowledge and agree to the Refund Policy posted on the website.',
        ],
      },
      {
        heading: '6. RESCHEDULING',
        paragraphs: [
          'Rescheduling requests should be made at least 24 hours before the scheduled session.',
          'Rescheduling remains subject to coach and facility availability.',
        ],
      },
      {
        heading: '7. INTELLECTUAL PROPERTY',
        paragraphs: [
          'All academy materials, training resources, documents, lesson plans, videos, graphics, logos, and website content remain the property of Merilles Chess Academy.',
          'Materials may not be reproduced, distributed, sold, or used for commercial purposes without written permission.',
        ],
      },
      {
        heading: '8. WEBSITE USE',
        paragraphs: ['Users agree not to:'],
        bullets: [
          'Submit false information',
          'Attempt unauthorized access',
          'Disrupt website functionality',
          'Use academy resources for unlawful activities',
        ],
      },
      {
        heading: '9. LIMITATION OF LIABILITY',
        paragraphs: ['MCA shall not be liable for:'],
        bullets: [
          'Internet disruptions',
          'Device failures',
          'Third-party platform outages',
          'Missed opportunities, tournaments, or personal outcomes',
          'Indirect losses resulting from participation in academy activities',
        ],
        afterParagraphs: [
          'Participation in academy programs does not guarantee specific tournament results, ratings, titles, scholarships, or achievements.',
        ],
      },
      {
        heading: '10. CHANGES TO PROGRAMS',
        paragraphs: ['MCA reserves the right to:'],
        bullets: [
          'Modify schedules',
          'Change venues',
          'Adjust coaching assignments',
          'Revise program structures when necessary',
        ],
        afterParagraphs: [
          'Reasonable notice will be provided whenever possible.',
        ],
      },
      {
        heading: '11. TERMINATION OF SERVICES',
        paragraphs: [
          'MCA may suspend or terminate participation if a student violates academy rules, engages in misconduct, or compromises the safety and learning environment of others.',
        ],
      },
      {
        heading: '12. GOVERNING LAW',
        paragraphs: [
          'These Terms & Conditions shall be governed by the laws of the Republic of the Philippines.',
        ],
      },
      {
        heading: '13. CONTACT INFORMATION',
        paragraphs: [
          'Merilles Chess Academy',
          'Email: merilleschessacademy@gmail.com',
          'Calapan City, Oriental Mindoro, Philippines',
        ],
      },
    ],
    closing:
      'By using our website and services, you acknowledge that you have read, understood, and agreed to these Terms & Conditions.',
  },
  refund: {
    key: 'refund',
    label: 'Refund Policy',
    title: 'MERILLES CHESS ACADEMY (MCA) – REFUND POLICY',
    effectiveDate: 'November 6, 2026',
    intro: [
      'Thank you for choosing Merilles Chess Academy (MCA). We are committed to providing high-quality chess education through face-to-face classes, online coaching, training programs, workshops, camps, and related chess development activities.',
      'By enrolling in any MCA program or service, you agree to the terms outlined in this Refund Policy.',
    ],
    sections: [
      {
        heading: '1. GENERAL POLICY',
        paragraphs: [
          'All enrollment fees, registration fees, coaching fees, training packages, workshops, camps, and other program payments are generally non-refundable once payment has been made and a slot has been reserved.',
          'Payments are used to secure coaching schedules, venue arrangements, instructional resources, and class allocations.',
        ],
      },
      {
        heading: '2. NON-REFUNDABLE FEES',
        paragraphs: ['The following payments are non-refundable:'],
        bullets: [
          'Registration and enrollment fees',
          'Group class fees',
          'Online coaching fees',
          'Training package fees',
          'Elite Master Class fees',
          'School chess clinic and workshop fees',
          'Tournament-related training fees',
          'Reserved but unused class slots',
          'Missed sessions due to student absence',
        ],
      },
      {
        heading: '3. MISSED OR UNUSED SESSIONS',
        paragraphs: ['No refund will be provided if a student:'],
        bullets: [
          'Fails to attend a scheduled session',
          'Arrives significantly late',
          'Chooses to discontinue participation',
          "Experiences internet, device, or connectivity issues on the student's side",
          'Becomes unavailable during the scheduled session',
        ],
        afterParagraphs: [
          'Such sessions shall be considered consumed and completed.',
        ],
      },
      {
        heading: '4. RESCHEDULING POLICY',
        paragraphs: [
          'Students may request to reschedule a session at least 24 hours before the scheduled class.',
          'Requests made less than 24 hours before the session may be treated as a missed session and may not be eligible for rescheduling.',
          'All rescheduling requests remain subject to coach, venue, and schedule availability.',
        ],
      },
      {
        heading: '5. COACH OR ACADEMY CANCELLATIONS',
        paragraphs: ['If a class is cancelled by MCA due to:'],
        bullets: [
          'Coach unavailability',
          'Emergency situations',
          'Venue issues',
          'Weather-related concerns',
          "Technical problems on the academy's side",
        ],
        afterParagraphs: [
          'The session will be rescheduled or a make-up session will be provided.',
          'Refunds are generally not issued for these situations unless MCA determines that the session cannot reasonably be delivered.',
        ],
      },
      {
        heading: '6. PROGRAM WITHDRAWAL',
        paragraphs: [
          'Students who voluntarily withdraw from a program after enrollment are not entitled to a refund for payments already made.',
          "Any remaining unused sessions may be reviewed on a case-by-case basis, subject to MCA's discretion.",
        ],
      },
      {
        heading: '7. SPECIAL EVENTS, CAMPS, AND WORKSHOPS',
        paragraphs: [
          'Payments for special events, workshops, seminars, camps, tournaments, and chess clinics are non-refundable.',
          'If an event is cancelled by MCA, participants may receive:',
        ],
        bullets: [
          'Event credit,',
          'Transfer to a future event, or',
          "A refund, at MCA's sole discretion.",
        ],
      },
      {
        heading: '8. EXCEPTIONAL CIRCUMSTANCES',
        paragraphs: [
          'MCA may review refund requests involving serious medical emergencies or other extraordinary circumstances on a case-by-case basis.',
          'Approval of such requests is not guaranteed and remains solely at the discretion of the academy.',
        ],
      },
      {
        heading: '9. CONTACT INFORMATION',
        paragraphs: [
          'For concerns regarding payments, rescheduling, or enrollment matters, please contact:',
          'Merilles Chess Academy (MCA)',
          'Email: merilleschessacademy@gmail.com',
          'Facebook: Merilles Chess Academy',
          'Website: www.merilleschessacademy.com',
        ],
      },
    ],
    closing:
      'By completing payment and enrollment, students and parents acknowledge that they have read, understood, and agreed to this Refund Policy.',
  },
};

export const POLICY_ORDER: PolicyDocKey[] = ['privacy', 'terms', 'refund'];
