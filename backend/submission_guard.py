
from tools.github_tool import parse_github_url


ACTIVE_STATUSES = {
    "queued",
    "running"
}


def normalize_repository(repository_url):

    owner, repo = parse_github_url(
        repository_url
    )

    return f"{owner.lower()}/{repo.lower()}"


def normalize_goal(goal):

    return " ".join(
        goal.split()
    )


def find_duplicate_analysis(
    analyses,
    user_id,
    repository_url,
    goal
):

    target_repository = normalize_repository(
        repository_url
    )

    target_goal = normalize_goal(goal)

    for job in analyses.values():

        if job.get("user_id") != user_id:
            continue

        if job.get("status") not in ACTIVE_STATUSES:
            continue

        existing_repository = normalize_repository(
            job["repository_url"]
        )

        existing_goal = normalize_goal(
            job["goal"]
        )

        if (
            existing_repository == target_repository
            and existing_goal == target_goal
        ):

            return job

    return None
