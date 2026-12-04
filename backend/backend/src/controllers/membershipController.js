import { PLANS } from '../config/plans.js';
import {
  attachMembership,
  buildMembershipSummary,
  loadUserWithMembership,
  subscribeUser,
} from '../services/membershipService.js';
import { sendSuccess, sendError, asyncHandler } from '../utils/helpers.js';

export const getPlans = asyncHandler(async (req, res) => {
  const plans = Object.values(PLANS).map(({ id, name, tagline, price, priceLabel, period, yearlyPrice, yearlyPriceLabel, popular, features, locked }) => ({
    id,
    name,
    tagline,
    price,
    priceLabel,
    period,
    yearlyPrice,
    yearlyPriceLabel,
    popular,
    features,
    locked,
  }));
  sendSuccess(res, plans);
});

export const getMyMembership = asyncHandler(async (req, res) => {
  const user = await loadUserWithMembership(req.user._id);
  sendSuccess(res, buildMembershipSummary(user));
});

export const subscribe = asyncHandler(async (req, res) => {
  const { planId, billingPeriod = 'monthly' } = req.body;
  if (!planId) return sendError(res, 'Plan ID required', 400);

  try {
    const user = await subscribeUser(req.user._id, planId, billingPeriod);
    sendSuccess(res, user.membership, 200);
  } catch (err) {
    sendError(res, err.message || 'Subscription failed', 400);
  }
});
