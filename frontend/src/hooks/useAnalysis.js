import { useEffect, useState } from "react";

import {
  getAnalysis,
  getAnalysisEventsUrl,
  cancelAnalysis as cancelAnalysisRequest,
  retryAnalysis as retryAnalysisRequest,
} from "../services/analysisApi";

const terminal = [
  "completed",
  "completed_with_limitations",
  "failed",
  "cancelled",
];

const eventTypes = [
  "analysis_started",
  "agent_started",
  "agent_completed",
  "agent_error",
  "tool_started",
  "tool_completed",
  "tool_observation",
  "tool_error",
  "plan_created",
  "handoff",
  "llm_started",
  "llm_completed",
  "llm_error",
  "llm_retry",
  "llm_failed",
  "review_requested",
  "revision_started",
  "analysis_completed",
  "analysis_cancelled",
  "analysis_failed",
  "analysis_retry_requested",
  "analysis_resumed",
  "analysis_restarted",
  "error",
];

export async function cancelAnalysis(id) {
  return cancelAnalysisRequest(id);
}

export default function useAnalysis(id) {
  const [job, setJob] = useState(null);
  const [events, setEvents] = useState([]);
  const [connection, setConnection] =
    useState("Connecting");

  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [generation, setGeneration] = useState(0);

  async function retryAnalysis() {
    if (!id || retrying) return;

    setRetrying(true);
    setError("");

    try {
      const data = await retryAnalysisRequest(id);

      setJob((previous) => ({
        ...previous,
        status: data.status,
        retry_count: data.retry_count,
        can_retry: false,
        error: null,
      }));

      setConnection("Connecting");
      setGeneration((previous) => previous + 1);

      return data;

    } catch (err) {
      setError(err.message);
      throw err;

    } finally {
      setRetrying(false);
    }
  }

  useEffect(() => {
    if (!id) return;

    let active = true;
    let busy = false;
    let finished = false;
    let timer;
    let source;

    function mergeEvents(incoming) {
      if (!active) return;

      setEvents((previous) => {
        const map = new Map(
          previous.map((event) => [event.id, event])
        );

        incoming.forEach((event) => {
          map.set(event.id, event);
        });

        return [...map.values()].sort(
          (a, b) => Number(a.id) - Number(b.id)
        );
      });
    }

    function closeConnection(label) {
      finished = true;
      source?.close();
      clearInterval(timer);

      if (active) {
        setConnection(label);
      }
    }

    async function refresh() {
      if (!active || busy || finished) return;

      busy = true;

      try {
        const data = await getAnalysis(id);

        if (!active) return;

        setJob(data);
        setError("");

        mergeEvents(data.events || []);

        if (terminal.includes(data.status)) {
          closeConnection("Finished");
        }

      } catch (err) {
        if (!active) return;

        setError(err.message);

        if ([401, 403, 404].includes(err.status)) {
          closeConnection("Disconnected");
        }

      } finally {
        busy = false;
      }
    }

    source = new EventSource(
      getAnalysisEventsUrl(id),
      {
        withCredentials: true,
      }
    );

    source.onopen = () => {
      if (active && !finished) {
        setConnection("Connected");
      }
    };

    source.onerror = () => {
      if (active && !finished) {
        setConnection("Reconnecting");
        refresh();
      }
    };

    function receive(message) {
      if (!message.data || !active) return;

      try {
        const event = JSON.parse(message.data);

        mergeEvents([event]);

        if (
          [
            "analysis_completed",
            "analysis_cancelled",
            "analysis_failed",
            "analysis_resumed",
            "analysis_restarted",
            "error",
          ].includes(event.event)
        ) {
          refresh();
        }

      } catch {
        // Ignore invalid event messages.
      }
    }

    eventTypes.forEach((type) => {
      source.addEventListener(type, receive);
    });

    timer = setInterval(refresh, 3000);

    refresh();

    return () => {
      active = false;
      source.close();
      clearInterval(timer);
    };

  }, [id, generation]);

  return {
    job,
    events,
    connection,
    error,
    retrying,
    retryAnalysis,
  };
}