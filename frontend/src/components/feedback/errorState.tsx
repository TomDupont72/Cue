import { AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

import { isApiError } from "@/api/errors";
import { StatePanel } from "@/components/feedback/statePanel";
import { PageContainer } from "@/components/layout/pageContainer";
import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  error: unknown;
  onRetry?: () => void;
};

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();

  function getErrorMessage(error: unknown): string {
    if (isApiError(error)) {
      return t(`errors:${error.status}Error`, { defaultValue: error.message });
    }

    if (typeof error === "string") return error;

    if (error instanceof Error) {
      return error.message;
    }

    return t("errors:genericError");
  }

  return (
    <PageContainer className="flex justify-center">
      <StatePanel
        title={t("errors:unableFetch")}
        description={getErrorMessage(error)}
        icon={<AlertCircle className="size-8" />}
        action={
          onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              {t("common:actions.retry")}
            </Button>
          ) : undefined
        }
        tone="destructive"
      />
    </PageContainer>
  );
}
