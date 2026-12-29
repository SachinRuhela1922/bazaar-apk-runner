// What every screen of the coaching / school app lists, asks and does. Read by web/src/CoachingLeaves.jsx and,
// through template/lib/coaching_views.dart (node scripts/coaching-dart.mjs), by the phone app.
// Roles: admin (institute owner), teacher, parent, user (student).
const ALL = ['user', 'teacher', 'parent', 'admin'];
const STAFF = ['teacher', 'admin'];
const f = (k, label, type = 'text', more = {}) => ({ k, label, type, ...more });
const remove = (api, roles = STAFF) => ({ label: 'Delete', roles, del: api });
const lessons = (kind, title, icon, label) => ({
  title, icon, roles: ALL, api: 'lesson_list', only: { kind }, head: '{title}', sub: '{subject} · {batch} · {at}', empty: `No ${title.toLowerCase()} yet`,
  form: { roles: STAFF, api: 'lesson_add', send: { kind }, fields: [f('title', 'Title'), f('subject', 'Subject'), f('batch', 'Batch', 'batch'), f('at', 'Date and time'), f('url', label)] },
  actions: [{ label: kind === 'live' ? 'Join' : 'Open', roles: ALL, open: 'url' }, remove('lesson_remove')],
});

export const COACHING_VIEWS = {
  live: lessons('live', 'Live classes', '🔴', 'Meeting link (Meet, Zoom, YouTube)'),
  videos: lessons('video', 'Recorded classes', '🎬', 'Video link'),
  notes: lessons('notes', 'Study material', '📄', 'File link (PDF, PPT, Doc)'),
  homework: {
    title: 'Homework', icon: '📝', roles: ALL, api: 'homework_list', head: '{title}', sub: '{subject} · {batch}\n{details}', badge: 'due', empty: 'No homework now',
    form: { roles: STAFF, api: 'homework_add', fields: [f('title', 'Title'), f('subject', 'Subject'), f('batch', 'Batch', 'batch'), f('due', 'Due date', 'date'), f('details', 'What to do', 'long')] },
    actions: [{ label: 'Submit', roles: ['user'], api: 'sub_add', send: { homework: '{id}', title: '{title}' }, ask: [f('text', 'Your answer', 'long'), f('url', 'Link to a photo or file (optional)')] }, remove('homework_remove')],
  },
  submissions: {
    title: 'Submitted work', icon: '📥', roles: ALL, api: 'sub_list', head: '{title}', sub: '{name}\n{text}\n{feedback}', badge: 'marks', empty: 'Nothing submitted yet',
    actions: [{ label: 'Open file', roles: ALL, open: 'url' }, { label: 'Give marks', roles: STAFF, api: 'sub_grade', put: true, ask: [f('marks', 'Marks'), f('feedback', 'Feedback', 'long')] }],
  },
  tests: {
    title: 'Tests & exams', icon: '⏱', roles: ALL, api: 'test_list', head: '{title}', sub: '{subject} · {batch} · {minutes} minutes · −{negative} for a wrong answer', empty: 'No tests yet',
    form: { roles: STAFF, api: 'test_add', fields: [f('title', 'Test name'), f('subject', 'Subject'), f('batch', 'Batch', 'batch'), f('minutes', 'Minutes', 'number'), f('negative', 'Marks cut for a wrong answer', 'number')] },
    actions: [
      { label: 'Start test', roles: ['user'], take: true },
      { label: 'Add question', roles: STAFF, api: 'question_add', send: { test: '{id}' }, ask: [f('text', 'Question', 'long'), f('a', 'Option A'), f('b', 'Option B'), f('c', 'Option C'), f('d', 'Option D'), f('right', 'Right option', 'choice', { options: ['A', 'B', 'C', 'D'] })] },
      remove('test_remove'),
    ],
  },
  results: { title: 'Results', icon: '📊', roles: ALL, api: 'result_list', head: '{title}', sub: '{name} · {right} right · {wrong} wrong', badge: '{score}/{total}', empty: 'Results show here after a test' },
  attendance: { title: 'Attendance record', icon: '🗓', roles: ALL, api: 'att_list', head: '{day}', sub: '{name}', badge: 'status', empty: 'No attendance marked yet', percent: 'status' },
  fees: {
    title: 'Fees', icon: '₹', roles: ['user', 'parent', 'admin'], api: 'fee_list', head: '{title} · ₹{amount}', sub: '{name} · due {due}', badge: 'status', empty: 'No fees added',
    form: { roles: ['admin'], api: 'fee_add', fields: [f('student', 'Student', 'student'), f('title', 'For (Term 1 tuition)'), f('amount', 'Amount', 'number'), f('due', 'Due date', 'date')] },
    actions: [{ label: 'Mark paid', roles: ['admin'], api: 'fee_edit', put: true, send: { status: 'Paid' }, unless: { status: 'Paid' } }, remove('fee_remove', ['admin'])],
  },
  doubts: {
    title: 'Doubts', icon: '💬', roles: ['user', 'teacher', 'admin'], api: 'doubt_list', head: '{question}', sub: '{name} · {subject}\n{answer}', badge: 'status', empty: 'No doubts yet',
    form: { roles: ['user'], api: 'doubt_add', fields: [f('subject', 'Subject'), f('question', 'Your question', 'long')] },
    actions: [{ label: 'Answer', roles: STAFF, api: 'doubt_answer', put: true, send: { status: 'Answered' }, ask: [f('answer', 'Your answer', 'long')] }],
  },
  notices: {
    title: 'Announcements', icon: '📣', roles: ALL, api: 'notice_list', head: '{title}', sub: '{message}', badge: 'batch', empty: 'No announcements',
    form: { roles: STAFF, api: 'notice_add', fields: [f('title', 'Title'), f('message', 'Message', 'long'), f('batch', 'Batch', 'batch')] },
    actions: [remove('notice_remove')],
  },
  batches: {
    title: 'Batches & timetable', icon: '🏫', roles: ALL, api: 'batch_list', head: '{name}', sub: '{timing} · {room}\n{teacher}', empty: 'No batches yet',
    form: { roles: ['admin'], api: 'batch_add', fields: [f('name', 'Batch or class name'), f('teacher', 'Teacher'), f('timing', 'Days and time'), f('room', 'Room or link')] },
    actions: [remove('batch_remove', ['admin'])],
  },
  people: {
    title: 'Students & staff', icon: '👥', roles: STAFF, api: 'member_list', head: '{name}', sub: '{email} · {batch} {child}', badge: 'role', empty: 'People show here after they sign up',
    actions: [
      { label: 'Set batch', roles: ['admin'], api: 'member_edit', put: true, ask: [f('batch', 'Batch', 'batch')] },
      { label: 'Link child', roles: ['admin'], api: 'member_edit', put: true, ask: [f('child', "Child's login email")], only: { role: 'parent' } },
    ],
  },
  leaves: {
    title: 'Leave', icon: '🌿', roles: ALL, api: 'leave_list', head: '{from} to {to}', sub: '{name} · {reason}', badge: 'status', empty: 'No leave requests',
    form: { roles: ['user', 'teacher', 'parent'], api: 'leave_add', fields: [f('from', 'From', 'date'), f('to', 'To', 'date'), f('reason', 'Reason', 'long')] },
    actions: [
      { label: 'Approve', roles: STAFF, api: 'leave_edit', put: true, send: { status: 'Approved' }, only: { status: 'Waiting' } },
      { label: 'Reject', roles: STAFF, api: 'leave_edit', put: true, send: { status: 'Rejected' }, only: { status: 'Waiting' } },
    ],
  },
  library: {
    title: 'Library', icon: '📚', roles: ['user', 'parent', 'admin'], api: 'book_list', head: '{title}', sub: '{name} · return by {due}', badge: 'status', empty: 'No books issued',
    form: { roles: ['admin'], api: 'book_add', fields: [f('title', 'Book'), f('student', 'Student', 'student'), f('due', 'Return by', 'date')] },
    actions: [{ label: 'Returned', roles: ['admin'], api: 'book_edit', put: true, send: { status: 'Returned' }, unless: { status: 'Returned' } }, remove('book_remove', ['admin'])],
  },
  transport: {
    title: 'Transport', icon: '🚌', roles: ALL, api: 'route_list', head: '{name}', sub: '{stops}\n{driver} · {phone}', empty: 'No bus routes added',
    form: { roles: ['admin'], api: 'route_add', fields: [f('name', 'Route name'), f('stops', 'Stops and times', 'long'), f('driver', 'Driver'), f('phone', 'Driver phone')] },
    actions: [remove('route_remove', ['admin'])],
  },
  events: {
    title: 'Holidays & events', icon: '🎉', roles: ALL, api: 'event_list', head: '{title}', sub: '{day}', badge: 'kind', empty: 'Nothing on the calendar',
    form: { roles: ['admin'], api: 'event_add', fields: [f('title', 'Title'), f('day', 'Date', 'date'), f('kind', 'Kind', 'choice', { options: ['Holiday', 'Exam', 'Event', 'Parent meeting'] })] },
    actions: [remove('event_remove', ['admin'])],
  },
  enquiries: {
    title: 'Admission enquiries', icon: '📞', roles: ['admin'], api: 'enquiry_list', head: '{name}', sub: '{course} · {phone}', badge: 'status', empty: 'No enquiries yet',
    form: { roles: ['admin'], api: 'enquiry_add', send: { status: 'New' }, fields: [f('name', 'Name'), f('phone', 'Phone'), f('course', 'Interested in')] },
    actions: [
      { label: 'Update', roles: ['admin'], api: 'enquiry_edit', put: true, ask: [f('status', 'Status', 'choice', { options: ['New', 'Follow up', 'Demo booked', 'Admitted', 'Closed'] })] },
      remove('enquiry_remove', ['admin']),
    ],
  },
};

/** Home tiles for each role, in order. 'mark' is the attendance register. */
export const COACHING_TILES = {
  user: ['live', 'videos', 'notes', 'homework', 'tests', 'results', 'attendance', 'batches', 'fees', 'doubts', 'notices', 'leaves', 'submissions', 'library', 'transport', 'events'],
  teacher: ['mark', 'homework', 'submissions', 'tests', 'results', 'live', 'videos', 'notes', 'doubts', 'notices', 'batches', 'people', 'leaves', 'events'],
  parent: ['attendance', 'results', 'homework', 'fees', 'batches', 'notices', 'leaves', 'transport', 'events', 'library'],
  admin: ['people', 'mark', 'batches', 'fees', 'enquiries', 'notices', 'tests', 'results', 'attendance', 'leaves', 'library', 'transport', 'events', 'homework', 'live', 'videos', 'notes', 'doubts'],
};
