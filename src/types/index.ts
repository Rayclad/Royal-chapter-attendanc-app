export type AppView =
  | 'home'
  | 'firstTimer'
  | 'attendance'
  | 'history'
  | 'monitor'
  | 'manual'
  | 'admin'
  | 'profile'
  | 'chapters'
  | 'chapterDetail'
  | 'messages'
  | 'thread'
  | 'followup'
  | 'mycode';

export type LoginMode = 'branch' | 'admin' | 'ten';

export interface UserState {
  name: string;
  branch: string;
  position: string;
  adminPin: string;
  ten: string;
  tenKey: string;
  isAdmin: boolean;
  code: string;
  codeIsDefault: boolean;
}

export interface NavSnapshot {
  view: AppView;
  phone: string | null;
  branch: string | null;
  thread: string;
  tenFilter: string | null;
}

export interface FirstTimerRecord {
  fullName: string;
  phone: string;
  email?: string;
  gender?: string;
  dob?: string;
  address?: string;
  invitedBy?: string;
  visitDate?: string;
  meetingType?: string;
  meetingDate?: string;
  branch: string;
  ten?: string;
  occupation?: string;
  bornAgain?: string;
  filledHolySpirit?: string;
  loggedBy?: string;
  savedAt?: number;
}

export interface AttendanceRecord {
  fullName: string;
  phone: string;
  branch: string;
  ten?: string;
  meetingDate: string;
  meetingType: string;
  attended: string;
  remarks?: string;
  loggedBy?: string;
  savedAt?: number;
}

export interface CommentRecord {
  phone: string;
  fullName?: string;
  week: number;
  responsiveness?: string;
  comment: string;
  loggedBy?: string;
  savedAt?: number;
}

export interface MessageRecord {
  id?: string;
  from: string;
  sender?: string;
  to: string;
  body: string;
  savedAt: number;
}

export interface BankMessage {
  id: string;
  type: string;
  body: string;
  active?: string;
  addedBy?: string;
  savedAt?: number;
}

export interface SendLogRecord {
  phone: string;
  fullName?: string;
  branch?: string;
  ten?: string;
  type: string;
  occurrence: string;
  status: string;
  sentBy?: string;
  scheduledFor?: string;
  messageId?: string;
  savedAt?: number;
}

export interface ContactLogRecord {
  id: string;
  phone: string;
  fullName?: string;
  branch?: string;
  ten?: string;
  kind: 'Call' | 'Visit';
  outcome: string;
  note?: string;
  doneOn?: string;
  loggedBy?: string;
  savedAt?: number;
}

export interface SettingRecord {
  id: string;
  value: string;
  updatedBy?: string;
  savedAt?: number;
}

export interface ProfileEditRecord {
  originalPhone: string;
  fields: Partial<FirstTimerRecord>;
  savedAt: number;
  loggedBy?: string;
}

export interface MeetingConfig {
  key: string;
  name: string;
  weekday: number;
  time: string;
  remind: boolean;
  eveAt: string;
  dayAt: string;
}

export interface LiveData {
  firstTimers: FirstTimerRecord[];
  attendance: AttendanceRecord[];
  comments: CommentRecord[];
  messages: MessageRecord[];
  bankMessages: BankMessage[];
  sendLog: SendLogRecord[];
  contactLog: ContactLogRecord[];
  settings?: SettingRecord[];
  source: 'sheet' | 'local';
  fetchedAt: number;
}

export interface TenStat {
  branch: string;
  key: string;
  label: string;
  brought: number;
  kept: number;
}

export interface FollowupStatusItem {
  state: 'ok' | 'late' | 'pending' | 'warn' | 'none';
  text: string;
  due?: Date | null;
}

export interface FollowupFlag {
  kind: 'message' | 'call' | 'visit';
  label: string;
  detail: string;
}

export interface FollowupSummaryResult {
  message: FollowupStatusItem;
  call: FollowupStatusItem;
  visit: FollowupStatusItem;
  flags: FollowupFlag[];
  logs: ContactLogRecord[];
}

export interface ScheduledMessageItem {
  key: string;
  person: FirstTimerRecord;
  type: string;
  occurrence: string;
  at: number;
  deadline: number;
  status: 'sent' | 'upcoming' | 'overdue' | 'due';
  meeting: MeetingConfig | null;
  meetingDate: Date | null;
}

export interface ToastState {
  id: number;
  msg: string;
  type: 'success' | 'error' | '';
}

export interface MsgAlertState {
  title: string;
  body: string;
  threadKey: string;
}
