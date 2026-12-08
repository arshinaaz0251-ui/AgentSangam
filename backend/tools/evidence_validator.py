
def normalize_code(code: str):

    return "\n".join(
        line.strip()
        for line in code.strip().splitlines()
    )


def validate_evidence(
    finding: dict,
    source_files: dict
):

    file_path = finding.get("file_path")
    start_line = finding.get("start_line")
    end_line = finding.get("end_line")
    evidence = finding.get("evidence", "")

    if file_path not in source_files:

        return {
            "valid": False,
            "reason": "Source file is unavailable."
        }

    lines = source_files[file_path]

    if not isinstance(start_line, int) or not isinstance(
        end_line, int
    ):

        return {
            "valid": False,
            "reason": "Invalid line numbers."
        }

    if not (
        1 <= start_line <= end_line <= len(lines)
    ):

        return {
            "valid": False,
            "reason": "Line range is outside the source file."
        }

    if not isinstance(evidence, str) or not evidence.strip():

        return {
            "valid": False,
            "reason": "Evidence is empty or invalid."
        }

    actual_code = "\n".join(
        lines[start_line - 1:end_line]
    )

    expected = normalize_code(evidence)
    actual = normalize_code(actual_code)

    if expected != actual:

        return {
            "valid": False,
            "reason": "Evidence does not match the cited source lines."
        }

    return {
        "valid": True,
        "reason": "Evidence matches the cited source lines.",
        "verified_evidence": actual_code
    }


def validate_findings(
    findings: list,
    source_files: dict
):

    validated = []
    rejected = []

    for finding in findings:

        result = validate_evidence(
            finding,
            source_files
        )

        updated_finding = {
            **finding,
            "evidence_verified": result["valid"],
            "evidence_validation_reason": result["reason"]
        }

        if result["valid"]:

            updated_finding["evidence"] = result[
                "verified_evidence"
            ]

            validated.append(updated_finding)

        else:

            rejected.append(updated_finding)

    return {
        "total_checked": len(findings),
        "verified_count": len(validated),
        "unverified_count": len(rejected),
        "verified_findings": validated,
        "unverified_findings": rejected
    }
