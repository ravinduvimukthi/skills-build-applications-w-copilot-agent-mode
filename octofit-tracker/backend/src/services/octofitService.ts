import { Activity, Team, User, Workout } from '../models/index.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  if (!isActivityInput(_input)) {
    throw Object.assign(new Error('Activity requires valid userId, teamId, type, and minutes'), { status: 400 });
  }
  if (!/^[\da-f]{24}$/i.test(_input.userId) || !/^[\da-f]{24}$/i.test(_input.teamId)) {
    throw Object.assign(new Error('Activity userId and teamId must be valid IDs'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(_input.userId),
    Team.findById(_input.teamId),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('Activity user and team must exist'), { status: 400 });
  }

  return Activity.create({
    user: user._id,
    team: team._id,
    type: _input.type,
    minutes: _input.minutes,
    points: _input.minutes,
    occurredAt: new Date(),
  });
}

function isActivityInput(input: unknown): input is { userId: string; teamId: string; type: string; minutes: number } {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return false;
  const candidate = input as Record<string, unknown>;
  return typeof candidate.userId === 'string'
    && typeof candidate.teamId === 'string'
    && typeof candidate.type === 'string'
    && candidate.type.trim().length > 0
    && typeof candidate.minutes === 'number'
    && Number.isFinite(candidate.minutes)
    && candidate.minutes > 0;
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isTeamInput(input)) {
    throw Object.assign(new Error('Team requires a name, mascot, and valid member IDs'), { status: 400 });
  }

  const memberIds = input.members ?? [];
  const users = memberIds.length
    ? await User.find({ _id: { $in: memberIds } }).select('_id')
    : [];
  const existingUserIds = new Set(users.map(({ _id }) => _id.toString().toLowerCase()));
  if (memberIds.some((memberId) => !existingUserIds.has(memberId.toLowerCase()))) {
    throw Object.assign(new Error('All team members must reference existing users'), { status: 400 });
  }

  return Team.create({
    name: input.name.trim(),
    mascot: input.mascot.trim(),
    members: memberIds,
  });
}

function isTeamInput(input: unknown): input is { name: string; mascot: string; members?: string[] } {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return false;
  const candidate = input as Record<string, unknown>;
  return typeof candidate.name === 'string'
    && candidate.name.trim().length > 0
    && typeof candidate.mascot === 'string'
    && candidate.mascot.trim().length > 0
    && (candidate.members === undefined
      || (Array.isArray(candidate.members)
        && candidate.members.every((memberId) => typeof memberId === 'string' && /^[\da-f]{24}$/i.test(memberId))));
}

export async function getLeaderboard() {
  const [teams, pointTotals] = await Promise.all([
    Team.find().lean(),
    Activity.aggregate([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const totalsByTeam = new Map(pointTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: totalsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail });
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const [recentActivities, workouts] = await Promise.all([
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean(),
    Workout.find().lean(),
  ]);
  const goal = user.fitnessGoal.trim().toLowerCase();
  const suggestions = workouts.flatMap((workout) => {
    const focus = workout.focus.trim().toLowerCase();
    const activity = recentActivities.find((recent) => activityFocus(recent.type) === focus);
    const matchesGoal = focus === goal;
    if (!matchesGoal && !activity) return [];

    const reason = matchesGoal && activity
      ? `Matches your ${user.fitnessGoal} fitness goal and recent ${activity.type} activity.`
      : matchesGoal
        ? `Matches your ${user.fitnessGoal} fitness goal.`
        : `Matches your recent ${activity?.type} activity.`;
    return [{ ...workout, reason, score: Number(matchesGoal) + Number(Boolean(activity)) }];
  });

  return suggestions
    .sort((left, right) => right.score - left.score)
    .map(({ score: _score, ...suggestion }) => suggestion);
}

function activityFocus(type: string) {
  const normalizedType = type.trim().toLowerCase();
  if (normalizedType === 'run' || normalizedType === 'cycle') return 'endurance';
  return normalizedType;
}

export { User };
