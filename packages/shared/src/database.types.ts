// Hand-written types matching supabase/migrations/0001_init.sql, in the shape
// supabase-js expects. Regenerate with `supabase gen types typescript` if the
// schema grows; keep this file in sync with migrations.

export type PlatformValue = 'ios' | 'android';
export type PlanValue = 'free' | 'pro' | 'vip';

export type ProfileRow = {
  id: string;
  email: string;
  plan: PlanValue;
  alerts_enabled: boolean;
  ls_customer_id: string | null;
  ls_subscription_id: string | null;
  ls_subscription_status: string | null;
  ls_customer_portal_url: string | null;
  plan_renews_at: string | null;
  plan_ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export type PlayAppRow = {
  app_id: string;
  name: string | null;
  developer: string | null;
  icon: string | null;
  genre: string | null;
  released: string | null;
  first_seen: string;
  min_installs: number;
  max_installs: number;
  score: number | null;
  ratings: number | null;
  free: boolean;
  last_checked: string;
  pain: { n: number; counts: Record<string, number> } | null;
  pain_checked_on: string | null;
  details: import('./play').AppDetails | null;
}

export type IosAppRow = {
  app_id: string;
  name: string | null;
  developer: string | null;
  icon: string | null;
  genre: string | null;
  released: string | null;
  first_seen: string;
  ratings: number;
  score: number | null;
  free: boolean;
  last_checked: string;
  pain: { n: number; counts: Record<string, number> } | null;
  pain_checked_on: string | null;
  details: import('./play').AppDetails | null;
  iap: import('./play').IapInfo | null;
}

export type AppRow = {
  id: string;
  user_id: string;
  platform: PlatformValue;
  store_id: string;
  country: string;
  name: string | null;
  icon_url: string | null;
  developer: string | null;
  parent_app_id: string | null;
  created_at: string;
}

export type KeywordRow = {
  id: string;
  user_id: string;
  app_id: string;
  term: string;
  country: string;
  created_at: string;
}

export type RankingRow = {
  id: number;
  keyword_id: string;
  app_id: string;
  rank: number | null;
  checked_on: string;
  created_at: string;
}

export type RankSummaryRow = {
  keyword_id: string;
  app_id: string;
  latest_rank: number | null;
  latest_on: string;
  prev_rank: number | null;
  prev_on: string | null;
}

export type TopChartRow = {
  id: number;
  platform: PlatformValue;
  country: string;
  category: string;
  chart: 'free' | 'paid' | 'grossing';
  checked_on: string;
  items: Array<{ id: string; name: string; developer: string | null; icon: string | null }>;
  created_at: string;
};

export type AppIdeaRow = {
  id: number;
  platform: PlatformValue;
  country: string;
  keyword: string;
  category: string;
  pitch: string;
  score: number;
  metrics: { medianRatings: number; avgRating: number | null; newEntrants: number; stale: number; sample: number; reasons: string[] };
  top_apps: Array<{
    id: string;
    name: string;
    developer: string | null;
    icon: string | null;
    rating: number | null;
    ratingCount: number;
    released: string | null;
    updated: string | null;
    installs?: number | null;
  }>;
  checked_on: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: Partial<ProfileRow> & { id: string; email: string };
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      apps: {
        Row: AppRow;
        Insert: Partial<Omit<AppRow, 'user_id' | 'platform' | 'store_id'>> &
          Pick<AppRow, 'user_id' | 'platform' | 'store_id'>;
        Update: Partial<AppRow>;
        Relationships: [
          {
            foreignKeyName: 'apps_parent_app_id_fkey';
            columns: ['parent_app_id'];
            isOneToOne: false;
            referencedRelation: 'apps';
            referencedColumns: ['id'];
          },
        ];
      };
      keywords: {
        Row: KeywordRow;
        Insert: Partial<Omit<KeywordRow, 'user_id' | 'app_id' | 'term' | 'country'>> &
          Pick<KeywordRow, 'user_id' | 'app_id' | 'term' | 'country'>;
        Update: Partial<KeywordRow>;
        Relationships: [
          {
            foreignKeyName: 'keywords_app_id_fkey';
            columns: ['app_id'];
            isOneToOne: false;
            referencedRelation: 'apps';
            referencedColumns: ['id'];
          },
        ];
      };
      rankings: {
        Row: RankingRow;
        Insert: Partial<Omit<RankingRow, 'id' | 'keyword_id' | 'app_id'>> &
          Pick<RankingRow, 'keyword_id' | 'app_id'>;
        Update: Partial<Omit<RankingRow, 'id'>>;
        Relationships: [
          {
            foreignKeyName: 'rankings_keyword_id_fkey';
            columns: ['keyword_id'];
            isOneToOne: false;
            referencedRelation: 'keywords';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'rankings_app_id_fkey';
            columns: ['app_id'];
            isOneToOne: false;
            referencedRelation: 'apps';
            referencedColumns: ['id'];
          },
        ];
      };
      app_ideas: {
        Row: AppIdeaRow;
        Insert: Omit<AppIdeaRow, 'id' | 'checked_on'> & { checked_on?: string };
        Update: Partial<Omit<AppIdeaRow, 'id'>>;
        Relationships: [];
      };
      ios_apps: {
        Row: IosAppRow;
        Insert: Partial<IosAppRow> & { app_id: string };
        Update: Partial<IosAppRow>;
        Relationships: [];
      };
      play_apps: {
        Row: PlayAppRow;
        Insert: Partial<PlayAppRow> & { app_id: string };
        Update: Partial<PlayAppRow>;
        Relationships: [];
      };
      app_versions: {
        Row: AppVersionRow;
        Insert: AppVersionRow;
        Update: Partial<AppVersionRow>;
        Relationships: [];
      };
      app_rank_history: {
        Row: AppRankHistoryRow;
        Insert: AppRankHistoryRow;
        Update: Partial<AppRankHistoryRow>;
        Relationships: [];
      };
      top_charts: {
        Row: TopChartRow;
        Insert: Omit<TopChartRow, 'id' | 'created_at' | 'checked_on'> & { checked_on?: string };
        Update: Partial<Omit<TopChartRow, 'id'>>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      rank_summary: {
        Args: { p_app_id: string };
        Returns: RankSummaryRow[];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

/** Daily position in the "All apps" Top Free / Top Grossing charts (migration 0010). */
export type AppRankHistoryRow = {
  platform: 'ios' | 'android';
  country: string;
  chart: 'free' | 'grossing';
  app_id: string;
  checked_on: string;
  rank: number;
};

/** One version of an app seen on its store page (migration 0012, filled by a trigger). */
export type AppVersionRow = {
  platform: 'ios' | 'android';
  app_id: string;
  version: string;
  updated_on: string | null;
  first_seen: string;
};
