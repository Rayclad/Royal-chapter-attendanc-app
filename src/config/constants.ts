import type { MeetingConfig } from '../types';

export const CONFIG = {
  adminPin: '2026',
  appsScriptUrl:
    'https://script.google.com/macros/s/AKfycbz4X9QVkcpE7U35ERKxSZj0HesBnuEQI06skqNfuBU0r-x-x7gfCZIajBX3RSDvViGV/exec',
  followup: {
    ackWithinHours: 24,
    meetings: [
      { key: 'NCR', name: 'New Creation Realities', weekday: 0, time: '10:00', remind: true, eveAt: '19:00', dayAt: '07:00' },
      { key: 'PEM', name: 'Prayer & Empowerment Meeting', weekday: 3, time: '18:00', remind: true, eveAt: '19:00', dayAt: '07:00' },
      { key: 'TEN', name: 'The Expansion Nation', weekday: 5, time: '18:00', remind: true, eveAt: '19:00', dayAt: '07:00' },
    ] as MeetingConfig[],
    convertWindowDays: 56,
    ackWindowDays: 28,
    outreach: { main: [2, 6], optional: [1, 4], callOnMainDay: 1, visitOnMainDay: 2 },
    flagWindowDays: 28,
    missedLookbackDays: 7,
  },
  branches: [
    'RC ABUJA',
    'RC AMBROSE ALLI',
    'RC ASABA',
    'RC AUCHI',
    'RC AWKA',
    'RC BENIN – ADUWAWA',
    'RC BENIN – EKEHUAN ROAD',
    'RC BENIN – EKOSODIN',
    'RC BENIN – ISELU CHURCH',
    'RC BENIN – SAPELE ROAD',
    'RC BENIN – UNIBEN UGBOWO CAMPUS',
    'RC CALABAR',
    'RC CAMPUS (FUPRE)',
    'RC COLLEGE OF EDUCATION EDJEBA, WARRI',
    'RC EKPOMA',
    'RC IBADAN',
    'RC IGBARIAM',
    'RC KANO',
    'RC LAGOS IKORODU',
    'RC LAGOS ISLAND',
    'RC LAGOS ISOLO',
    'RC LAGOS LASU',
    'RC LAGOS OJODU',
    'RC LAGOS YABATECH',
    'RC OGBOMOSO',
    'RC OGUN STATE',
    'RC PORT-HARCOURT',
    'RC UNIZIK',
    'RC UNIVERSITY OF CALABAR',
    'RC WARRI',
  ],
};

export const MEETING_DEFAULTS: MeetingConfig[] = CONFIG.followup.meetings.map((m) => ({ ...m }));

export const MEETING_TYPES = [
  'NCR (Sundays)',
  'PEM (Prayer and Empowerment Meeting)',
  'TEN Meetings (Fridays)',
];

export const RESPONSIVENESS_OPTIONS = ['Very Responsive', 'Responsive', 'Not Responsive'];

export const CABINET = 'Cabinet';
export const ALL_CHAPTERS = 'ALL';
export const MESSAGING_POSITIONS = ['FFM Head'];
export const MSG_POLL_MS = 30000;
export const FOLLOWUP_GAP_DAYS = 7;
export const ABSENCE_GAP_DAYS = 14;
export const LIVE_DATA_TTL_MS = 30000;

export const BANK_TYPES = [
  { key: 'appreciation', label: 'Appreciation' },
  { key: 'encouragement', label: 'Encouragement' },
  { key: 'reminder_eve', label: 'Meeting Reminder – Day Before' },
  { key: 'reminder_day', label: 'Meeting Reminder – Day Of' },
  { key: 'commitment', label: 'Commitment' },
  { key: 'growth', label: 'Growth' },
];

export const BANK_PLACEHOLDERS: [string, string][] = [
  ['{name}', 'First name'],
  ['{worker_name}', 'Worker name'],
  ['{meeting_day}', 'Meeting day'],
  ['{meeting_date}', 'Meeting date'],
  ['{time}', 'Service time'],
  ['{venue}', 'Venue'],
  ['{chapter}', 'Royal Chapter'],
  ['{ten}', 'TEN'],
  ['{fullname}', 'Full name'],
];

export const BANK_MANAGER_POSITIONS = [
  'FFM Head',
  'Assistant FFM Head',
  'Deputy FFM Head',
  'FFM Representative',
];

export const CODE_POSITIONS = [
  'FFM Head',
  'Assistant FFM Head',
  'Deputy FFM Head',
  'FFM Representative',
];

export const TEN_CODE_POSITION = 'TEN Leader';
export const TEN_CODE_MANAGERS = ['FFM Head', 'Assistant FFM Head', 'Deputy FFM Head'];

export const CALL_OUTCOMES = ['Reached', 'No answer', 'Phone off', 'Wrong number'];
export const VISIT_OUTCOMES = ['Visited', 'Not at home', 'Rescheduled'];

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WD_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const JOURNEY_BANK_TYPES: Record<string, string[]> = {
  appreciation: ['appreciation'],
  encouragement: ['encouragement'],
  invitation: ['reminder_eve', 'reminder_day'],
  commitment: ['commitment'],
  growthResource: ['growth'],
};

export interface WeekStage {
  week: number;
  title: string;
  description: string;
  showResponsiveness?: boolean;
  sections: {
    key: string;
    label: string;
    placeholder: string;
  }[];
}

export const WEEK_CONFIG: WeekStage[] = [
  {
    week: 1,
    title: 'Acknowledgment',
    description: 'Done in person at church — no message is sent. Note who welcomed them.',
    sections: [
      {
        key: 'acknowledgment',
        label: 'Welcomed in person',
        placeholder: "e.g. Welcomed at the door by Sis Joy and seated with the first-timers' team.",
      },
    ],
  },
  {
    week: 2,
    title: 'Appreciation',
    description: 'Thank them for coming and show you value their presence.',
    sections: [
      {
        key: 'appreciation',
        label: 'Appreciation Message',
        placeholder:
          "e.g. Thank you so much for worshipping with us at RC Warri — we're truly grateful you came and can't wait to see you again!",
      },
    ],
  },
  {
    week: 3,
    title: 'Encouragement',
    description: 'Encourage them with a word from Scripture, and log your follow-up call.',
    sections: [
      {
        key: 'encouragement',
        label: 'Encouragement Message',
        placeholder:
          'e.g. Hi John, remember — "I can do all things through Christ who strengthens me" (Phil 4:13). Keep pressing on!',
      },
      {
        key: 'callResponse',
        label: 'Follow-Up Call & Their Response',
        placeholder:
          "e.g. Called on Tuesday and shared today's word — she said it really encouraged her and she's looking forward to Sunday.",
      },
    ],
  },
  {
    week: 4,
    title: 'Invitation/Meeting Reminder',
    showResponsiveness: true,
    description: 'Invite them into fellowship and remind them of upcoming meetings.',
    sections: [
      {
        key: 'invitation',
        label: 'TEN / Cell Invitation & Meeting Reminder',
        placeholder: "e.g. Invited her to God's Grace TEN meeting on Friday — she agreed to attend.",
      },
    ],
  },
  {
    week: 5,
    title: 'Participation',
    showResponsiveness: true,
    description: "Confirm how they're settling in and getting involved.",
    sections: [
      {
        key: 'checkin',
        label: 'Participation Check-In',
        placeholder: "e.g. She's now attending TEN regularly and wants to join a service unit.",
      },
    ],
  },
  {
    week: 6,
    title: 'Commitment',
    description: 'Help them take their next step of commitment.',
    sections: [
      {
        key: 'commitment',
        label: 'Commitment Made',
        placeholder: 'e.g. She has committed to water baptism and joining the choir unit.',
      },
    ],
  },
  {
    week: 7,
    title: 'Growth',
    description: 'Help them keep growing in the Word.',
    sections: [
      {
        key: 'growthResource',
        label: 'Growth Resource Shared',
        placeholder:
          'e.g. Shared a 7-day devotional booklet and encouraged her to start reading the Bible daily.',
      },
    ],
  },
];

export const STARTER_MESSAGES = `Stage 2: Appreciation: Thank you for coming
“Hi [Name], it was wonderful having you with us on Sunday! We’re so glad you came and we would love to have you back. If you have any questions, please do not hesitate to reach out. — [Worker Name], The Good-Life Nation”

Stage 3: Encouragement: God’s love and salvation
“Hello [Name], just checking on you today. Did you know God’s love for you isn’t based on anything you’ve done, but on who He is? “For God so loved the world, that he gave his only begotten Son” (John 3:16). We are praying for you!”

Stage 4: Invitation: Meeting reminder
“Hi [Name], we can’t wait to see you again this [meeting day]! Service starts at [time]. Let us know if you need anything; we will be glad to help.”

Stage 3: Encouragement: Bible study and prayer
“Hello [Name], one of the best gifts you can give yourself is a few minutes each day in God’s Word and in prayer. Even five minutes a day can make a real difference. We would like to introduce you to a simple Bible reading plan to get you started.”

Stage 4: Invitation: Meeting reminder (day before)
“Hi [Name], see you tomorrow! We’re looking forward to having you with us again for a glorious time in God’s presence at [time].”

Stage 3: Encouragement: Church family and fellowship
“Hi [Name], you’re not just a visitor to us; you’re family! We’d love to connect with you at our expansion nation meeting, where you can grow alongside others. Looking forward to seeing you.”

Stage 4: Invitation: Meeting reminder (meeting day)
“Hi [Name], another wonderful [meeting day] is almost here! We would love to see you again at [time].”

Stage 6: Commitment: Spiritual growth
“Hi [Name], how have you been faring in your walk with God lately? We have a foundational class starting soon that will help you grow with confidence. A seat has been reserved for you.”

Stage 7: Growth: Invitation to deeper commitment
“Hello [Name], we’ve loved watching you grow these past few weeks! Is there an area of ministry you’d be interested in serving in, or a question about faith you’d like to talk through? We’d love to walk that next step with you.”`;
