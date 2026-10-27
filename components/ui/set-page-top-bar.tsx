"use client";

import { useEffect, type ReactNode } from "react";
import { usePageTitle } from "@/components/ui/page-top-bar-context";

type Props = {
  title: string;
  actions?: ReactNode;
  searchField?: ReactNode;
};

export const SetPageTitle = ({
  title,
  actions = null,
  searchField = null,
}: Props) => {
  const { setTitle, setActions, setSearchField } = usePageTitle();

  useEffect(() => {
    setTitle(title);
    setActions(actions);
    setSearchField(searchField);

    return () => {
      setTitle("Dashboard");
      setActions(null);
      setSearchField(null);
    };
  }, [title, actions, searchField, setTitle, setActions, setSearchField]);

  return null;
};
