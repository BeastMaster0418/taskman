"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getHomeSummary } from "@/lib/api/home";
import { isApiError } from "@/lib/api/errors";
import type { CurrentUser, HomeSummary as HomeSummaryType } from "@/lib/api/types";

type Props = {
  user: CurrentUser;
};

type State =
  | { status: "loading" }
  | { status: "success"; data: HomeSummaryType }
  | { status: "error" };

export default function HomeSummary({ user }: Props) {
  const [state, setState] = useState<State>({ status: "loading" });

  const fetchSummary = useCallback(async () => {
    setState({ status: "loading" });
    try {
      const data = await getHomeSummary();
      setState({ status: "success", data });
    } catch (err) {
      if (isApiError(err) && err.isUnauthenticated()) {
        window.location.href = "/login";
        return;
      }
      setState({ status: "error" });
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  return (
    <div className="home-container">
      <h1 className="home-welcome">
        ようこそ、{user.displayName} さん
      </h1>

      <section className="summary-section" aria-label="タスクサマリー">
        <h2 className="summary-title">タスクの状況</h2>

        {state.status === "error" && (
          <div className="summary-error" role="alert">
            <p>サマリーを取得できませんでした。</p>
            <button
              type="button"
              className="retry-btn"
              onClick={fetchSummary}
            >
              再取得
            </button>
          </div>
        )}

        <div className="summary-cards" aria-busy={state.status === "loading"}>
          <SummaryCard
            label="タスク総数"
            value={state.status === "success" ? state.data.taskTotal : null}
            loading={state.status === "loading"}
          />
          <SummaryCard
            label="未完了タスク"
            value={state.status === "success" ? state.data.taskOpen : null}
            loading={state.status === "loading"}
          />
          <SummaryCard
            label="期限切れタスク"
            value={state.status === "success" ? state.data.taskOverdue : null}
            loading={state.status === "loading"}
            highlight={
              state.status === "success" && state.data.taskOverdue > 0
            }
          />
        </div>
      </section>

      <nav className="home-actions" aria-label="主要操作">
        <Link href="/tasks" className="action-link action-link--primary">
          タスク一覧を見る
        </Link>
        <Link href="/tasks/new" className="action-link action-link--secondary">
          タスクを作成する
        </Link>
      </nav>
    </div>
  );
}

type SummaryCardProps = {
  label: string;
  value: number | null;
  loading: boolean;
  highlight?: boolean;
};

function SummaryCard({ label, value, loading, highlight }: SummaryCardProps) {
  return (
    <div
      className={`summary-card${highlight ? " summary-card--highlight" : ""}`}
    >
      <span className="summary-card-label">{label}</span>
      {loading ? (
        <span className="summary-skeleton" aria-label="読み込み中" />
      ) : (
        <span
          className="summary-card-value"
          aria-label={`${label}: ${value ?? 0}件`}
        >
          {value ?? 0}
        </span>
      )}
    </div>
  );
}
