"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type PageTitleContextValue = {
  title: string;
  setTitle: (title: string) => void;
  actions: ReactNode;
  setActions: (actions: ReactNode) => void;
  searchField: ReactNode;
  setSearchField: (searchField: ReactNode) => void;
};

const PageTitleContext = createContext<PageTitleContextValue | null>(null);

export const PageTitleProvider = ({ children }: { children: ReactNode }) => {
  const [title, setTitle] = useState("Dashboard");
  const [actions, setActions] = useState<ReactNode>(null);
  const [searchField, setSearchField] = useState<ReactNode>(null);

  return (
    <PageTitleContext.Provider
      value={{
        title,
        setTitle,
        actions,
        setActions,
        searchField,
        setSearchField,
      }}
    >
      {children}
    </PageTitleContext.Provider>
  );
};

export const usePageTitle = () => {
  const context = useContext(PageTitleContext);

  if (!context) {
    throw new Error("usePageTitle must be used within PageTitleProvider");
  }

  return context;
};
