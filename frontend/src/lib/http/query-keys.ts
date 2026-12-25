/**
 * Centralized TanStack Query key factory across all 13 backend feature modules.
 * Use these keys in every `useQuery` and `invalidateQueries` call so cross-domain
 * updates (e.g. pledge -> wallet + campaign + pledges) always stay in sync.
 */
export const queryKeys = {
  me: {
    all: ['me'] as const,
    campaigns: ['me', 'campaigns'] as const,
    invitations: ['me', 'invitations'] as const,
    following: ['me', 'following'] as const,
  },
  categories: {
    all: ['categories'] as const,
    detail: (categoryId: number) => ['categories', categoryId] as const,
  },
  regions: {
    all: ['regions'] as const,
  },
  campaigns: {
    all: ['campaigns'] as const,
    explore: (filters?: Record<string, unknown>) => ['campaigns', 'explore', filters ?? {}] as const,
    detail: (campaignId: number) => ['campaigns', campaignId] as const,
    goals: (campaignId: number) => ['campaigns', campaignId, 'goals'] as const,
    team: (campaignId: number) => ['campaigns', campaignId, 'team'] as const,
    eligibility: (campaignId: number) => ['campaigns', campaignId, 'eligibility'] as const,
    tiers: (campaignId: number, regionId?: number | null) =>
      ['campaigns', campaignId, 'tiers', regionId ?? null] as const,
    tierDestinations: (campaignId: number, tierNo: number) =>
      ['campaigns', campaignId, 'tiers', tierNo, 'regions'] as const,
    items: (campaignId: number) => ['campaigns', campaignId, 'items'] as const,
    comments: (campaignId: number) => ['campaigns', campaignId, 'comments'] as const,
    invitations: (campaignId: number) => ['campaigns', campaignId, 'invitations'] as const,
    inviteeSearchRoot: (campaignId: number) => ['campaigns', campaignId, 'invitations', 'search'] as const,
    inviteeSearch: (campaignId: number, q: string) => ['campaigns', campaignId, 'invitations', 'search', q] as const,
  },
  creators: {
    profile: (creatorId: number) => ['creators', creatorId] as const,
    campaigns: (creatorId: number) => ['creators', creatorId, 'campaigns'] as const,
    record: (creatorId: number) => ['creators', creatorId, 'record'] as const,
  },
  wallet: {
    all: ['wallet'] as const,
    balance: ['wallet', 'balance'] as const,
    holds: ['wallet', 'holds'] as const,
  },
  pledges: {
    all: ['pledges'] as const,
    detail: (campaignId: number) => ['pledges', campaignId] as const,
    shippingOptions: (campaignId: number, tierNo: number) =>
      ['pledges', 'shipping-options', campaignId, tierNo] as const,
    referrer: (referrerId: number, campaignId?: number) =>
      ['pledges', 'referrer', referrerId, campaignId ?? null] as const,
    check: (input: { campaignId: number; tierNo: number; regionId: number; amount: number }) =>
      ['pledges', 'check', input] as const,
    /** The POST /api/pledges response, kept client-side for the "Pledge confirmed" page. */
    confirmation: (campaignId: number) => ['pledges', 'confirmation', campaignId] as const,
  },
  surveys: {
    mine: ['surveys', 'mine'] as const,
    byCampaign: (campaignId: number) => ['surveys', 'campaign', campaignId] as const,
    answers: (campaignId: number, tierNo: number, surveyNo: number) =>
      ['surveys', campaignId, tierNo, surveyNo, 'answers'] as const,
  },
  shipments: {
    mine: ['shipments', 'mine'] as const,
    byCampaign: (campaignId: number) => ['shipments', 'campaign', campaignId] as const,
  },
  deliveryReports: {
    mine: ['delivery-reports', 'mine'] as const,
  },
  notifications: {
    all: ['notifications'] as const,
    list: (page: number, size: number) => ['notifications', 'list', page, size] as const,
    /** The paged feed loaded with `useInfiniteQuery` ("Show older"). */
    feed: (size: number) => ['notifications', 'feed', size] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
  reminders: {
    all: ['reminders'] as const,
    byCampaign: (campaignId: number) => ['reminders', campaignId] as const,
  },
  analytics: {
    campaign: (campaignId: number) => ['analytics', 'campaign', campaignId] as const,
    referrals: ['analytics', 'referrals'] as const,
  },
  admin: {
    reviewQueue: ['admin', 'campaigns'] as const,
    usersRoot: ['admin', 'users'] as const,
    users: (params?: { q?: string; status?: string | null; page?: number; size?: number }) =>
      ['admin', 'users', params ?? {}] as const,
    deliveryReports: (status?: string | null) => ['admin', 'delivery-reports', status ?? 'ALL'] as const,
    analyticsOverview: ['admin', 'analytics', 'overview'] as const,
    analyticsCategories: (from?: string, to?: string) =>
      ['admin', 'analytics', 'categories', from ?? '', to ?? ''] as const,
    analyticsCreators: ['admin', 'analytics', 'creators'] as const,
    analyticsTopCreators: (from?: string, to?: string, limit?: number) =>
      ['admin', 'analytics', 'top-creators', from ?? '', to ?? '', limit ?? 10] as const,
    analyticsTopReferrers: (from?: string, to?: string, limit?: number) =>
      ['admin', 'analytics', 'top-referrers', from ?? '', to ?? '', limit ?? 10] as const,
  },
} as const;
