// The community apps: tournament, team, video channel and gamer friends. What each one holds, who may
// write it, and the guides it ships with. Read by the server (clubBackend.js), the web preview
// (ClubLeaves.jsx) and the phone app (scripts/tool-dart.mjs).

import { COMMUNITY_KINDS } from './communityKinds.js';

const f = (key, label, type = 'text') => ({ key, label, type });
// by: who adds it ('admin' or 'member'). review: a member's post waits for the admin. own: only its writer and
// the admin see it. parent: it lives inside another kind. mark: what tapping it does for a member.
const part = (id, more) => ({ id, label: id, by: 'member', fields: [], need: ['title'], ...more });
const guide = (title, body) => ({ title, body });

export const CLUB_KINDS = [
  {
    id: 'tourney', wait: false, head: 'Play. Score. Win.', about: 'Register your team, follow fixtures and the points table.',
    parts: [
      part('event', { label: 'Tournaments', one: 'tournament', by: 'admin', fields: [f('title', 'Tournament name'), f('extra', 'Game or sport'), f('day', 'Start date', 'date'), f('link', 'Entry fee and prize'), f('body', 'Rules', 'long')] }),
      part('team', { label: 'Teams', one: 'team', parent: 'event', fields: [f('title', 'Team name'), f('extra', 'Captain phone'), f('body', 'Player names, one per line', 'long')] }),
      part('match', { label: 'Matches', one: 'match', by: 'admin', parent: 'event', need: ['title', 'extra'], fields: [f('title', 'Team A', 'team'), f('extra', 'Team B', 'team'), f('day', 'Match date', 'date'), f('link', 'Time and ground'), f('num', 'Team A score', 'score'), f('num2', 'Team B score', 'score')] }),
      part('notice', { label: 'News', one: 'announcement', by: 'admin', fields: [f('title', 'Headline'), f('body', 'Details', 'long')] }),
    ],
    guides: [
      guide('Choose a format', 'League: every team plays every other team. It is the fairest, and needs the most matches. For 6 teams that is 15 matches.\n\nKnockout: lose once and you are out. 8 teams need only 7 matches.\n\nGroups then knockout: two groups of 4, top two go to the semi finals. A good choice for one weekend.'),
      guide('How the points table works', 'A win gives 2 points, a draw gives 1 each, a loss gives 0. Teams level on points are ordered by score difference: what they scored minus what was scored against them.'),
      guide('Rules to write before you start', 'Reporting time and what happens to a late team.\nNumber of players and substitutes.\nLength of a match.\nHow a tie is broken.\nWho decides a dispute. One named referee is enough.\nRefund rule if the day is cancelled.'),
      guide('Match day checklist', 'Ground or room booked. Equipment and one spare. Drinking water. First aid box. Score sheet or this app open on the organiser phone. Chargers. Prizes ready before the final.'),
      guide('For captains', 'Register early and check the spelling of every player. Reach 30 minutes before your match. Agree on the score with the other captain before you leave the ground.'),
    ],
  },
  {
    id: 'squad', wait: true, head: 'Your team, in order.', about: 'Approved members only: announcements, duties, equipment and team chat.',
    parts: [
      part('notice', { label: 'News', one: 'announcement', by: 'admin', fields: [f('title', 'Headline'), f('body', 'Details', 'long')] }),
      part('duty', { label: 'Duties', one: 'duty', by: 'admin', fields: [f('title', 'What is to be done'), f('extra', 'Who'), f('day', 'When', 'date'), f('body', 'Notes', 'long')], mark: 'Done' }),
      part('gear', { label: 'My gear', one: 'item', own: true, fields: [f('title', 'Item name'), f('num', 'Quantity', 'number'), f('extra', 'Condition'), f('body', 'Notes', 'long')] }),
      part('msg', { label: 'Chat', one: 'message', chat: true, need: ['body'], fields: [f('body', 'Message', 'long')] }),
    ],
    guides: [
      guide('Joining the team', 'Make an account with your own name. Your request waits until the admin approves it. After that you see announcements, duties and chat.'),
      guide('Looking after equipment', 'Write every item with its quantity and condition. Check the list on the first of each month. Report damage the same day, with a note on the item.'),
      guide('Running a good briefing', 'Start on time. Say what changed, who is doing what, and by when. Keep it under fifteen minutes. End by asking who is blocked.'),
      guide('Safety first', 'Know the meeting point and two emergency numbers. Nobody works alone on a risky job. Share your location only when you choose to, from your own phone.'),
      guide('Chat manners', 'One topic in one message. No forwards without checking them. Private matters go to the person, not the group.'),
    ],
  },
  {
    id: 'channel', wait: false, head: 'Watch something good.', about: 'Videos from our creators. Like, save and comment.',
    parts: [
      part('video', { label: 'Videos', one: 'video', review: true, need: ['title', 'link'], fields: [f('title', 'Video title'), f('link', 'Video link (YouTube or MP4)', 'link'), f('extra', 'Category'), f('photo', 'Cover picture link', 'link'), f('body', 'Description', 'long')], mark: 'Like' }),
      part('comment', { label: 'Comments', one: 'comment', parent: 'video', need: ['body'], fields: [f('body', 'Your comment', 'long')] }),
      part('notice', { label: 'News', one: 'announcement', by: 'admin', fields: [f('title', 'Headline'), f('body', 'Details', 'long')] }),
    ],
    guides: [
      guide('Shoot better on a phone', 'Clean the lens. Face a window, do not stand with it behind you. Hold the phone sideways for long videos and upright for short ones. Keep it still: a stack of books works as a tripod.'),
      guide('Sound matters more than picture', 'Record in a room with curtains or clothes in it. Keep the phone an arm away. Switch off the fan while speaking. Earphones with a mic are already a big step up.'),
      guide('Titles that are honest and clear', 'Say what the viewer gets: "Paneer tikka without an oven" beats "You will not believe this". Keep it under 60 letters.'),
      guide('The first five seconds', 'Show the result first, then how you got there. Skip long greetings.'),
      guide('Community rules', 'Upload only what you made or may use. No private videos of other people. No abuse in comments. The admin approves every video before it is shown.'),
    ],
  },
  {
    id: 'gamers', wait: false, head: 'Find your squad.', about: 'Post what you want to play, share your world and chat in groups.',
    parts: [
      part('call', { label: 'Players', one: 'player post', fields: [f('title', 'What do you want to play?'), f('extra', 'Your gamer name'), f('link', 'When are you online?'), f('body', 'Tell them more', 'long')], mark: 'I am in' }),
      part('world', { label: 'Worlds', one: 'world', fields: [f('title', 'World or server name'), f('extra', 'Mode: survival, creative, mini games'), f('link', 'Invite code or address'), f('body', 'What is there to do', 'long')], mark: 'Like' }),
      part('group', { label: 'Groups', one: 'group', fields: [f('title', 'Group name'), f('extra', 'Language'), f('body', 'About the group', 'long')], mark: 'Join' }),
      part('msg', { label: 'Chat', one: 'message', chat: true, parent: 'group', need: ['body'], fields: [f('body', 'Message', 'long')] }),
    ],
    guides: [
      guide('Stay safe online', 'Never share your password, phone number, address or school. A real player does not need them. Block and report anyone who asks, and tell an adult you trust.'),
      guide('Good squad habits', 'Ask before taking from another player chest or base. Say when you have to leave. Explain things to new players instead of laughing.'),
      guide('First night survival', 'Collect wood, make a crafting table, then stone tools. Find food before dark. A small shelter with a door and light is enough for night one.'),
      guide('Building ideas', 'A bridge village over a river. A library inside a hill. A lighthouse with a working path to it. A market where each friend runs one stall.'),
      guide('Run a mini game night', 'Pick one game, write three rules, set a start time in your post and keep a spare round for late players. Change the host each week.'),
    ],
  },
  ...COMMUNITY_KINDS,
];

export const clubKindOf = (id) => CLUB_KINDS.find((k) => k.id === id) || CLUB_KINDS[0];
export const isClubKind = (id) => CLUB_KINDS.some((k) => k.id === id);
