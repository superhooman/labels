"use client";

import { useForm } from "@tanstack/react-form";
import {
  Box,
  Button,
  Card,
  Flex,
  Grid,
  Heading,
  IconButton,
  Progress,
  Separator,
  Text,
  TextArea,
} from "@radix-ui/themes";
import { type LabelData, type Label, type Report } from "@src/server/db/schema";
import React from "react";
import { ResetIcon } from "@radix-ui/react-icons";
import { fuzzySearch, highlightMatches } from "@src/utils";
import { api } from "@src/trpc/react";

interface MainProps {
  report: Report;
  label: Label;
  reportCount: number;
}

export const Main: React.FC<MainProps> = ({ report, label, reportCount }) => {
  const apiUtils = api.useUtils();
  const { mutate, isPending } = api.label.submitLabel.useMutation({
    onSuccess: () => {
      void apiUtils.label.getNextNotViewed.invalidate();
    },
  });
  const [text, setText] = React.useState<string>(() => {
    const matches = fuzzySearch(
      report.text,
      label.data[Object.keys(label.data)[0] as keyof LabelData],
    );
    return highlightMatches(report.text, matches);
  });
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const form = useForm({
    defaultValues: label.data,
    onSubmit: async ({ value }) => {
      // Do something with form data
      console.log(value);
      mutate({ data: value, reportId: report.id });
    },
  });

  const progress = React.useMemo(() => {
    const done = Object.keys(touched).filter((key) => touched[key]).length;
    const total = Object.keys(label.data).length;
    return {
      done,
      total,
      value: total > 0 ? (done / total) * 100 : 0,
    };
  }, [touched, label.data]);

  return (
    <Grid columns={{ initial: "1", md: "2" }} gap="2" align="start">
      <Flex
        minHeight="100dvh"
        position={{ initial: "static", md: "sticky" }}
        top="0"
        direction="column"
        align="stretch"
        justify="center"
        p="4"
        gap="4"
        style={{ maxWidth: "100%", width: 620 }}
        mx="auto"
      >
        <Flex align="center" gap="2">
            <Flex direction="column" justify="center" width="100%">
                <Text size="1" color="gray">{report.id} / {reportCount}</Text>
                <Progress value={report.id / reportCount * 100} />
            </Flex>
            <Button asChild>
              <a href="/api/export" download="labels.csv">
                Export
              </a>
            </Button>
        </Flex>
        <Separator size="4" />
        <Card
          variant="classic"
          size="3"
        >
          <Flex direction="column" width="100%" gap="3">
            <Heading size="4">Report {report.id}</Heading>
            <Text size="3" dangerouslySetInnerHTML={{ __html: text }} />
          </Flex>
        </Card>
      </Flex>
      <Flex
        p="4"
        direction="column"
        align="center"
        justify="center"
        minHeight="100dvh"
      >
        <Flex
          direction="column"
          align="stretch"
          justify="center"
          gap="3"
          maxWidth="100%"
          width={{ initial: "100%", md: "980px" }}
          asChild
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              void form.handleSubmit();
            }}
          >
            <Box>
              <Text size="1" color="gray">
                {progress.done} / {progress.total}
              </Text>
              <Progress color="grass" value={progress.value} />
            </Box>
            <Separator size="4" />
            <Grid columns={{ initial: "1", sm: "2", md: "3" }} gap="4">
              {Object.keys(label.data).map((key, index) => (
                <form.Field name={key as keyof LabelData} key={key}>
                  {(field) => (
                    <Flex direction="column" gap="1">
                      <Flex align="center" justify="between">
                        <Flex align="center" gap="1" asChild>
                          <Text as="label" htmlFor={field.name} size="1">
                            <Box
                              width="6px"
                              height="6px"
                              style={{
                                backgroundColor: touched[field.name]
                                  ? "var(--grass-9)"
                                  : "var(--gray-a5)",
                                borderRadius: "50%",
                              }}
                            />
                            {key}
                          </Text>
                        </Flex>
                        {touched[field.name] && (
                          <IconButton
                            tabIndex={-1}
                            onClick={() => {
                              setTouched((prev) => ({
                                ...prev,
                                [field.name]: false,
                              }));
                              field.handleChange(label.data[field.name] || "");
                            }}
                            variant="ghost"
                            size="1"
                          >
                            <ResetIcon />
                          </IconButton>
                        )}
                      </Flex>
                      <TextArea
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={() => {
                          field.handleBlur();
                          setTouched((prev) => ({
                            ...prev,
                            [field.name]: true,
                          }));
                        }}
                        autoFocus={index === 0}
                        onFocus={() => {
                          const matches = fuzzySearch(report.text, field.name);
                          const highlightedHTML = highlightMatches(
                            report.text,
                            matches,
                          );

                          setText(highlightedHTML);
                        }}
                        onChange={(e) => field.handleChange(e.target.value)}
                      />
                    </Flex>
                  )}
                </form.Field>
              ))}
            </Grid>
            <Button loading={isPending} type="submit" size="3">
              Submit
            </Button>
          </form>
        </Flex>
      </Flex>
    </Grid>
  );
};
