import json

from datetime import datetime, timezone

from database import get_db


def now():
    return datetime.now(timezone.utc).isoformat()


def save_analysis(job):

    report = job.get("report")
    review = (report or {}).get("review", {})

    findings = len(
        review.get("accepted_findings") or []
    )

    with get_db() as db:

        db.execute("""
            INSERT INTO analyses (
                analysis_id,
                user_id,
                repository_url,
                goal,
                status,
                created_at,
                updated_at,
                findings,
                events_json,
                report_json,
                error,
                retry_count
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

            ON CONFLICT(analysis_id) DO UPDATE SET
                status = excluded.status,
                updated_at = excluded.updated_at,
                findings = excluded.findings,
                events_json = excluded.events_json,
                report_json = excluded.report_json,
                error = excluded.error,
                retry_count = excluded.retry_count

        """, (
            job["analysis_id"],
            job["user_id"],
            job["repository_url"],
            job["goal"],
            job["status"],
            job["created_at"],
            now(),
            findings,
            json.dumps(
                job.get("events", []),
                ensure_ascii=False
            ),
            json.dumps(
                report,
                ensure_ascii=False
            ) if report is not None else None,
            job.get("error"),
            job.get("retry_count", 0)
        ))


def get_saved_analysis(analysis_id, user_id):

    with get_db() as db:

        row = db.execute("""
            SELECT * FROM analyses
            WHERE analysis_id = ?
            AND user_id = ?
        """, (
            analysis_id,
            user_id
        )).fetchone()

    if row is None:
        return None

    job = dict(row)

    job["events"] = json.loads(
        job.pop("events_json") or "[]"
    )

    report = job.pop("report_json")

    job["report"] = (
        json.loads(report)
        if report else None
    )

    return job


def list_analyses(user_id):

    with get_db() as db:

        rows = db.execute("""
            SELECT
                analysis_id,
                repository_url,
                goal,
                status,
                created_at,
                updated_at,
                findings,
                retry_count
            FROM analyses
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (user_id,)).fetchall()

    return [dict(row) for row in rows]


def get_dashboard_stats(user_id):

    with get_db() as db:

        row = db.execute("""
            SELECT
                COUNT(*) AS total,

                COALESCE(SUM(
                    CASE WHEN status IN (
                        'completed',
                        'completed_with_limitations'
                    ) THEN 1 ELSE 0 END
                ), 0) AS completed,

                COALESCE(SUM(
                    CASE WHEN status IN (
                        'queued',
                        'running'
                    ) THEN 1 ELSE 0 END
                ), 0) AS inProgress,

                COALESCE(SUM(
                    CASE WHEN status = 'failed'
                    THEN 1 ELSE 0 END
                ), 0) AS failed,

                COALESCE(SUM(findings), 0) AS issues

            FROM analyses
            WHERE user_id = ?
        """, (user_id,)).fetchone()

    return dict(row)


def recover_interrupted_analyses():

    with get_db() as db:

        db.execute("""
            UPDATE analyses

            SET status = 'failed',
                error = 'Analysis interrupted by server restart.',
                updated_at = ?

            WHERE status IN ('queued', 'running')
        """, (now(),))