import { useTranslation } from "react-i18next";

import { EmptyState } from "@/components/feedback/emptyState";
import { ErrorState } from "@/components/feedback/errorState";
import { LoadingState } from "@/components/feedback/loadingState";
import ContentColumn from "@/components/layout/contentColumn";
import { Heading } from "@/components/layout/heading";
import { PageContainer } from "@/components/layout/pageContainer";
import WatchSection from "@/features/user/userEpisode/components/watchSection";
import { useUserEpisodesUpcoming } from "@/features/user/userEpisode/hooks/useUserEpisodesUpcoming";

export default function UpcomingContent() {
  const { t } = useTranslation();

  const userEpisodesUpcomingQuery = useUserEpisodesUpcoming();

  if (userEpisodesUpcomingQuery.isPending) {
    return <LoadingState />;
  }

  if (userEpisodesUpcomingQuery.isError) {
    return (
      <ErrorState
        error={userEpisodesUpcomingQuery.error}
        onRetry={() => userEpisodesUpcomingQuery.refetch()}
      />
    );
  }

  if (userEpisodesUpcomingQuery.data.episodes.length === 0) {
    return (
      <EmptyState
        title={t("episode:upcoming.emptyEpisodesTitle")}
        description={t("episode:upcoming.emptyEpisodesDescription")}
      />
    );
  }

  return (
    <PageContainer className="gap-4">
      <ContentColumn>
        <Heading level={1}>{t("episode:upcoming.title")}</Heading>
        <WatchSection items={userEpisodesUpcomingQuery.data.episodes} />
      </ContentColumn>
    </PageContainer>
  );
}
