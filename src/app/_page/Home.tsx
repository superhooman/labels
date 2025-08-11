"use client";

import { api } from "@src/trpc/react";
import { Main } from "../_features/Main";
import { Button, Flex, Spinner, Text } from "@radix-ui/themes";

export const Home: React.FC = () => {
  const { data, isPending } = api.label.getNextNotViewed.useQuery();

  if (isPending) {
    return (
      <Flex justify="center" align="center" style={{ height: "100vh" }}>
        <Spinner size="3" />
      </Flex>
    );
  }

  if (!data?.success) {
    return (
      <Flex justify="center" align="center" gap="2" style={{ height: "100vh" }}>
        <Text>{data?.message}</Text>
        <Button asChild>
          <a href="/api/export" download="labels.csv">
            Export
          </a>
        </Button>
      </Flex>
    );
  }

  return (
    <main>
      <Main
        key={data.data.report.id}
        report={data.data.report}
        label={data.data.label}
        reportCount={data.reportCount}
      />
    </main>
  );
};
