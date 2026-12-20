/** Mirrors `PlatformOverviewResponse` from `GET /api/admin/analytics/overview`. */
export interface PlatformOverview {
  endedCampaigns: number;
  successfulCampaigns: number;
  successRate: number | null;
  pledgeCount: number;
  averagePledge: number | null;
  deliveries: number;
  lateDeliveries: number;
  lateRate: number | null;
}

/** Mirrors `CategoryStatsResponse` from `GET /api/admin/analytics/categories`. */
export interface CategoryStats {
  categoryId: number;
  categoryName: string;
  parentName: string | null;
  endedCampaigns: number;
  successfulCampaigns: number;
  successRate: number | null;
  pledgeCount: number;
  averagePledge: number | null;
}

/** Mirrors `TopCreatorResponse` from `GET /api/admin/analytics/top-creators`. */
export interface TopCreator {
  creatorId: number;
  creatorName: string;
  fundedCampaigns: number;
  backerCount: number;
  raised: number;
}

/** Mirrors `TopReferrerResponse` from `GET /api/admin/analytics/top-referrers`. */
export interface TopReferrer {
  referrerId: number;
  referrerName: string;
  referredPledges: number;
  referredAmount: number;
  earnedCredit: number;
}
