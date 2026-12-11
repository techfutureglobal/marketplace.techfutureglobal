// ==============================================================================
// Freelancer Rank, Daily Earning Cap & Eligibility Engine
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Controls Rank Tiers, Daily Earning Caps, Reward Rates, and Eligibility Criteria.
// All comments in 100% professional English.
// ==============================================================================

export const rankStore = {
  tiers: [
    {
      level: 1,
      name: 'Level 1 / Rank 1',
      daily_earning_cap: 30.00,
      reward_rate_percent: 100,
      min_completed_tasks: 0,
      min_total_earned: 0.00,
      min_rating: 0.0
    },
    {
      level: 2,
      name: 'Level 2 / Rank 2',
      daily_earning_cap: 60.00,
      reward_rate_percent: 110,
      min_completed_tasks: 15,
      min_total_earned: 50.00,
      min_rating: 4.0
    },
    {
      level: 3,
      name: 'Level 3 / Rank 3',
      daily_earning_cap: 120.00,
      reward_rate_percent: 125,
      min_completed_tasks: 50,
      min_total_earned: 250.00,
      min_rating: 4.5
    },
    {
      level: 4,
      name: 'Level 4 / Rank 4',
      daily_earning_cap: 250.00,
      reward_rate_percent: 150,
      min_completed_tasks: 120,
      min_total_earned: 1000.00,
      min_rating: 4.8
    }
  ]
};

/**
 * Determine active rank tier for a freelancer based on eligibility criteria or admin override
 */
export const resolveFreelancerTier = (profile = {}) => {
  const sortedTiers = [...rankStore.tiers].sort((a, b) => a.level - b.level);
  if (sortedTiers.length === 0) {
    return {
      level: 1,
      name: 'Level 1 / Rank 1',
      daily_earning_cap: 30.00,
      reward_rate_percent: 100,
      min_completed_tasks: 0,
      min_total_earned: 0,
      min_rating: 0
    };
  }

  // If admin explicitly assigned a rank level, use that tier
  if (profile.assigned_rank_level) {
    const manualTier = sortedTiers.find(t => Number(t.level) === Number(profile.assigned_rank_level));
    if (manualTier) return manualTier;
  }

  const completed = Number(profile.completed_tasks_count || 0);
  const earned = Number(profile.total_earned || 0);
  const rating = Number(profile.rating ?? 5.0);

  let matched = sortedTiers[0];
  for (const tier of sortedTiers) {
    if (
      completed >= Number(tier.min_completed_tasks || 0) &&
      earned >= Number(tier.min_total_earned || 0) &&
      rating >= Number(tier.min_rating || 0)
    ) {
      matched = tier;
    }
  }

  return matched;
};

/**
 * Calculate today's earning progress against the freelancer's rank daily cap
 */
export const getFreelancerRankSummary = (userId, profile = {}, transactions = []) => {
  const tier = resolveFreelancerTier(profile);
  const todayPrefix = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const earnedToday = transactions
    .filter(
      tx =>
        tx.user_id === userId &&
        tx.reference_type === 'task_reward' &&
        tx.transaction_type === 'credit' &&
        String(tx.created_at || '').startsWith(todayPrefix)
    )
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);

  const dailyLimit = Number(tier.daily_earning_cap || 30.00);
  const roundedEarnedToday = Number(earnedToday.toFixed(2));
  const remainingToday = Math.max(0, Number((dailyLimit - roundedEarnedToday).toFixed(2)));
  const progressPercent = dailyLimit > 0
    ? Math.min(100, Math.round((roundedEarnedToday / dailyLimit) * 100))
    : 0;

  const sortedTiers = [...rankStore.tiers].sort((a, b) => a.level - b.level);
  const nextTier = sortedTiers.find(t => t.level > tier.level) || null;

  return {
    rank_level: tier.level,
    rank_name: tier.name,
    daily_earning_limit: dailyLimit,
    earned_today: roundedEarnedToday,
    remaining_today: remainingToday,
    todays_progress: progressPercent,
    reward_rate_percent: Number(tier.reward_rate_percent || 100),
    eligibility: {
      min_completed_tasks: tier.min_completed_tasks,
      min_total_earned: tier.min_total_earned,
      min_rating: tier.min_rating
    },
    next_rank: nextTier
      ? {
          level: nextTier.level,
          name: nextTier.name,
          daily_earning_cap: nextTier.daily_earning_cap,
          min_completed_tasks: nextTier.min_completed_tasks,
          min_total_earned: nextTier.min_total_earned,
          min_rating: nextTier.min_rating
        }
      : null
  };
};
