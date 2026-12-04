import User from '../models/User.js';
import { PLANS, getPlan } from '../config/plans.js';

const UNLIMITED = -1;

function isUnlimited(value) {
  return value === UNLIMITED;
}

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfMonth(date = new Date()) {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isStaffUser(user) {
  return user?.role === 'admin' || user?.role === 'moderator';
}

export function getEffectivePlanId(user) {
  if (isStaffUser(user)) return 'pro';
  if (!user?.membershipPlan || user.membershipPlan === 'free') return 'free';
  if (user.membershipExpiresAt && new Date(user.membershipExpiresAt) < new Date()) return 'free';
  return user.membershipPlan;
}

export function getEffectivePlan(user) {
  return getPlan(getEffectivePlanId(user));
}

/** Study PDF downloads require login + paid plan (not free tier). */
export function canDownloadPremiumPdfs(user) {
  if (!user) return false;
  if (isStaffUser(user)) return true;
  return getEffectivePlanId(user) !== 'free';
}

export async function resetUsageIfNeeded(user) {
  const now = new Date();
  let changed = false;

  if (!user.usage) {
    user.usage = {
      mockTestsThisMonth: 0,
      chatMessagesToday: 0,
      fullSolutionsToday: 0,
      lastDailyReset: now,
      lastMonthlyReset: now,
    };
    changed = true;
  }

  const lastDaily = user.usage.lastDailyReset ? new Date(user.usage.lastDailyReset) : null;
  if (!lastDaily || lastDaily < startOfDay(now)) {
    user.usage.chatMessagesToday = 0;
    user.usage.fullSolutionsToday = 0;
    user.usage.lastDailyReset = now;
    changed = true;
  }

  const lastMonthly = user.usage.lastMonthlyReset ? new Date(user.usage.lastMonthlyReset) : null;
  if (!lastMonthly || lastMonthly < startOfMonth(now)) {
    user.usage.mockTestsThisMonth = 0;
    user.usage.lastMonthlyReset = now;
    changed = true;
  }

  if (changed) await user.save();
  return user;
}

function remaining(limit, used) {
  if (isUnlimited(limit)) return null;
  return Math.max(0, limit - used);
}

export function buildMembershipSummary(user) {
  const planId = getEffectivePlanId(user);
  const plan = getPlan(planId);
  const usage = user.usage || {};

  return {
    planId,
    planName: plan.name,
    priceLabel: plan.priceLabel,
    expiresAt: planId === 'free' ? null : user.membershipExpiresAt || null,
    isPremium: planId !== 'free',
    isStaff: isStaffUser(user),
    limits: plan.limits,
    usage: {
      mockTestsThisMonth: usage.mockTestsThisMonth || 0,
      chatMessagesToday: usage.chatMessagesToday || 0,
      fullSolutionsToday: usage.fullSolutionsToday || 0,
    },
    remaining: {
      mockTestsThisMonth: remaining(plan.limits.mockTestsPerMonth, usage.mockTestsThisMonth || 0),
      chatMessagesToday: remaining(plan.limits.chatMessagesPerDay, usage.chatMessagesToday || 0),
      fullSolutionsToday: remaining(plan.limits.fullSolutionsPerDay, usage.fullSolutionsToday || 0),
      dailyQuizQuestions: isUnlimited(plan.limits.dailyQuizQuestions)
        ? null
        : plan.limits.dailyQuizQuestions,
    },
  };
}

export function attachMembership(user) {
  const obj = user.toJSON ? user.toJSON() : { ...user };
  obj.membership = buildMembershipSummary(user);
  return obj;
}

export async function loadUserWithMembership(userId) {
  const user = await User.findById(userId);
  if (!user) return null;
  await resetUsageIfNeeded(user);
  return user;
}

function checkLimit(limit, used) {
  if (isUnlimited(limit)) return { ok: true };
  if (used >= limit) {
    return { ok: false, message: 'You have reached your plan limit. Upgrade to continue.' };
  }
  return { ok: true };
}

export async function assertMockTestAccess(user) {
  if (isStaffUser(user)) return { ok: true, user };
  await resetUsageIfNeeded(user);
  const plan = getEffectivePlan(user);
  const used = user.usage?.mockTestsThisMonth || 0;
  const check = checkLimit(plan.limits.mockTestsPerMonth, used);
  if (!check.ok) {
    return {
      ok: false,
      code: 'UPGRADE_REQUIRED',
      message: check.message,
      membership: buildMembershipSummary(user),
    };
  }
  return { ok: true, user };
}

export async function incrementMockTestUsage(user) {
  if (isStaffUser(user)) return user;
  await resetUsageIfNeeded(user);
  user.usage.mockTestsThisMonth = (user.usage.mockTestsThisMonth || 0) + 1;
  await user.save();
  return user;
}

export async function assertChatAccess(user, mode) {
  if (isStaffUser(user)) return { ok: true, user };
  await resetUsageIfNeeded(user);
  const plan = getEffectivePlan(user);

  if (mode === 'study_plan' && !plan.limits.studyPlan) {
    return {
      ok: false,
      code: 'UPGRADE_REQUIRED',
      message: 'Study plans require Study Plus or Complete Prep membership.',
      membership: buildMembershipSummary(user),
    };
  }

  const used = user.usage?.chatMessagesToday || 0;
  const check = checkLimit(plan.limits.chatMessagesPerDay, used);
  if (!check.ok) {
    return {
      ok: false,
      code: 'UPGRADE_REQUIRED',
      message: 'Daily AI message limit reached. Upgrade for more messages.',
      membership: buildMembershipSummary(user),
    };
  }
  return { ok: true, user };
}

export async function incrementChatUsage(user) {
  if (isStaffUser(user)) return user;
  await resetUsageIfNeeded(user);
  user.usage.chatMessagesToday = (user.usage.chatMessagesToday || 0) + 1;
  await user.save();
  return user;
}

export async function assertSolutionAccess(user) {
  if (isStaffUser(user)) return { ok: true, user, full: true };
  if (!user) {
    return {
      ok: true,
      user: null,
      full: false,
      previewOnly: true,
    };
  }

  await resetUsageIfNeeded(user);
  const plan = getEffectivePlan(user);
  const used = user.usage?.fullSolutionsToday || 0;
  const check = checkLimit(plan.limits.fullSolutionsPerDay, used);

  if (!check.ok) {
    return {
      ok: true,
      user,
      full: false,
      previewOnly: true,
      membership: buildMembershipSummary(user),
    };
  }

  return { ok: true, user, full: true };
}

export async function incrementSolutionUsage(user) {
  if (isStaffUser(user)) return user;
  await resetUsageIfNeeded(user);
  user.usage.fullSolutionsToday = (user.usage.fullSolutionsToday || 0) + 1;
  await user.save();
  return user;
}

export function trimSolution(solution, maxLen = 180) {
  const obj = solution.toObject ? solution.toObject() : { ...solution };
  const explanation = obj.explanation || '';
  obj.explanation =
    explanation.length > maxLen ? `${explanation.slice(0, maxLen).trim()}…` : explanation;
  obj.steps = [];
  obj.alternativeMethods = [];
  obj.locked = true;
  obj.upgradeMessage = 'Upgrade to Study Plus or Complete Prep to view the full step-by-step solution.';
  return obj;
}

export async function subscribeUser(userId, planId, billingPeriod = 'monthly') {
  if (planId === 'free') {
    const user = await User.findById(userId);
    user.membershipPlan = 'free';
    user.membershipExpiresAt = null;
    await user.save();
    await resetUsageIfNeeded(user);
    return attachMembership(user);
  }

  if (!PLANS[planId]) throw new Error('Invalid plan');

  const now = new Date();
  const expires = new Date(now);
  if (billingPeriod === 'yearly' && PLANS[planId].yearlyPrice) {
    expires.setFullYear(expires.getFullYear() + 1);
  } else {
    expires.setMonth(expires.getMonth() + 1);
  }

  const user = await User.findById(userId);
  user.membershipPlan = planId;
  user.membershipExpiresAt = expires;
  await user.save();
  await resetUsageIfNeeded(user);
  return attachMembership(user);
}

export function getDailyQuizLimit(user) {
  if (isStaffUser(user)) return UNLIMITED;
  const plan = getEffectivePlan(user);
  return plan.limits.dailyQuizQuestions;
}
