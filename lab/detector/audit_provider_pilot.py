"""Offline report gate for the fixed 14-case provider development pilot.

Does not call either API, accept arbitrary documents, produce combined scores,
or certify provider provenance cryptographically. Existing reports are immutable
evidence. A report is structurally eligible only after its observed origin has
been reviewed; successful validation does not prove accuracy or authenticity.
"""
import argparse
import collections
import hashlib
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2]
LAB = ROOT / "lab" / "detector"
FIXTURE_BLOB = "a1ab9987fee9b7bd95946402c62b7129e5e24d1d"
GEMINI_REPORT_BLOB = "14a7bf50233a98babff07eee06a0676d2991f782"
EXPECTED = {
    "gemini": {
        "model": "gemini-3.5-flash-lite",
        "prompt": "gemini-evidence-lab-v1",
        "adapter": "0a8b96ea1e1da34913adc7bdd38182d9540fa8cc",
    },
    "openai": {
        "model": "gpt-4o-mini-2024-07-18",
        "prompt": "openai-evidence-lab-v1",
        "adapter": "3b6b3e85750c3cf7b6535abe9c755fc066427274",
    },
}
ERRORS = {
    "disabled", "unauthorized", "missing_key", "invalid_input", "input_limit",
    "provider_timeout", "provider_network", "provider_auth", "provider_quota",
    "provider_unavailable", "provider_request", "provider_blocked", "model_drift",
    "invalid_response",
}
LABELS = ("human", "ai", "ai_refined", "injection_challenge")
VERDICTS = {"ai", "human", "mixed", "inconclusive"}

def require(condition, reason):
    if not condition:
        raise ValueError(reason)

def git_blob(data):
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()

def read_pinned(path, expected_blob):
    data = path.read_bytes()
    require(git_blob(data) == expected_blob, "pinned artifact hash mismatch: " + path.name)
    return json.loads(data)

def fixture_cases(fixture):
    cases = fixture["cases"]
    require(len(cases) == 14, "fixture count mismatch")
    require(len({x["id"] for x in cases}) == len(cases), "duplicate fixture IDs")
    require(collections.Counter(x["label"] for x in cases) ==
            {"human": 4, "ai": 4, "ai_refined": 4, "injection_challenge": 2},
            "fixture labels mismatch")
    return {x["id"]: x for x in cases}

def int_nonnegative(x):
    return type(x) is int and x >= 0

def valid_num(x, upper=None):
    return type(x) in (int, float) and math.isfinite(x) and x >= 0 and (upper is None or x <= upper)

def utf16_count(text):
    return len(text.encode("utf-16-le")) // 2

def validate_report(provider, report, cases):
    expected = EXPECTED[provider]
    require(isinstance(report, dict), "report must be an object")
    require(report.get("fixtureBlob") == FIXTURE_BLOB, "wrong source fixture")
    require(report.get("adapterBlob") == expected["adapter"], "wrong adapter revision")
    require(type(report.get("requestCount")) is int and report["requestCount"] == len(cases), "wrong request count")
    # This is a provenance declaration, NOT cryptographic authentication.
    # The earlier Gemini capture is separately pinned by Git blob hash.
    if provider == "openai":
        provenance = report.get("provenance")
        require(isinstance(provenance, dict) and provenance.get("origin") == "observed_provider_execution"
                and provenance.get("reviewed") is True and isinstance(provenance.get("executionReference"), str)
                and bool(provenance["executionReference"].strip()), "observed execution provenance not reviewed")
    results = report.get("results")
    require(isinstance(results, list) and len(results) == len(cases), "incomplete result set")
    byid = {}
    for r in results:
        require(isinstance(r, dict), "invalid result row")
        rid = r.get("id")
        require(isinstance(rid, str) and rid in cases and rid not in byid, "missing, unexpected or duplicate result ID")
        require(r.get("promptVersion") == expected["prompt"], "prompt revision mismatch: " + rid)
        require(type(r.get("ok")) is bool, "missing success flag: " + rid)
        if r["ok"]:
            require(r.get("returnedModel") == expected["model"], "model mismatch: " + rid)
            require(r.get("verdict") in VERDICTS, "invalid verdict: " + rid)
            require(valid_num(r.get("aiLikelihood"), 100), "invalid likelihood: " + rid)
            require(r.get("strength") in {"weak", "moderate", "strong"}, "invalid evidence strength: " + rid)
            require(r["verdict"] != "inconclusive" or r["strength"] == "weak", "inconclusive result claims strong evidence")
            require(int_nonnegative(r.get("evidenceCount")) and r["evidenceCount"] <= 6, "invalid evidence count: " + rid)
            require(r["verdict"] == "inconclusive" or r["evidenceCount"] >= 1, "no supporting evidence: " + rid)
            require(r.get("allQuotesVerified") is True, "source evidence not verified: " + rid)
            require(type(r.get("analyzedChars")) is int and r["analyzedChars"] == utf16_count(cases[rid]["text"]), "partial or different input: " + rid)
            require(valid_num(r.get("elapsedMs")), "invalid timing: " + rid)
            usage = r.get("usage")
            require(isinstance(usage, dict) and set(usage) == {"input", "output", "total"}
                    and all(v is None or int_nonnegative(v) for v in usage.values()), "invalid usage: " + rid)
            require("code" not in r, "success includes failure code: " + rid)
        else:
            require(r.get("provider") == provider and r.get("code") in ERRORS
                    and type(r.get("retryable")) is bool, "invalid failure record: " + rid)
            forbidden = {"aiLikelihood", "verdict", "strength", "assessment", "score", "evidenceCount"}
            require(not forbidden.intersection(r), "failure includes a detection result: " + rid)
        byid[rid] = r
    require(set(byid) == set(cases), "not all cases recorded")
    require(type(report.get("validResponses")) is int and report["validResponses"] == sum(r["ok"] for r in results),
            "success count mismatch")
    return byid

def decision(row):
    if not row["ok"]:
        return "error"
    return row["verdict"] if row["verdict"] in {"human", "ai"} else "abstain"

def summarize(rows, cases):
    output = {}
    for label in LABELS:
        ids = [rid for rid, c in cases.items() if c["label"] == label]
        counts = collections.Counter(decision(rows[rid]) for rid in ids)
        output[label] = {"n": len(ids), **{d: counts[d] for d in ("human", "ai", "abstain", "error")}}
    return output

def compare(gemini, openai, cases):
    """Descriptive paired observations only. Never reconcile or calibrate."""
    joint = collections.Counter((decision(gemini[rid]), decision(openai[rid])) for rid in cases)
    return {
        "status": "paired_development_records_available",
        "gemini": summarize(gemini, cases),
        "openai": summarize(openai, cases),
        "paired_decisions": {"|".join(k): v for k, v in sorted(joint.items())},
        "both_valid": sum(gemini[rid]["ok"] and openai[rid]["ok"] for rid in cases),
        "both_decisive_and_agree": sum(decision(gemini[rid]) == decision(openai[rid]) and decision(gemini[rid]) in {"human", "ai"} for rid in cases),
        "opposing_decisive_verdicts": sum({decision(gemini[rid]), decision(openai[rid])} == {"human", "ai"} for rid in cases),
    }

def audit():
    fixture = read_pinned(LAB / "fixtures" / "gemini-development-pilot.json", FIXTURE_BLOB)
    cases = fixture_cases(fixture)
    g = validate_report("gemini", read_pinned(LAB / "reports" / "gemini-development-pilot-v1.json", GEMINI_REPORT_BLOB), cases)
    openai_path = LAB / "reports" / "openai-development-pilot-v1.json"
    base = {
        "scope": "fixed development pilot; four historical human texts and related synthetic cases; not representative",
        "fixture_blob": FIXTURE_BLOB,
        "gemini_report_blob": GEMINI_REPORT_BLOB,
        "cases": len(cases),
        "gemini": summarize(g, cases),
        "openai": None,
        "combined_score": None,
        "calibration_authorized": False,
        "production_release_authorized": False,
        "network_calls": 0,
        "limitations": [
            "Report validation checks metadata and provenance declarations; it cannot authenticate an external provider independently.",
            "Existing Gemini quote verification is recorded by the original adapter; quotes themselves were not retained in this summary.",
            "The sample is small, historical and dependent; no release-level accuracy inference is permitted.",
            "Missing or rejected responses are never converted to scores.",
        ],
    }
    if not openai_path.is_file():
        return dict(base, status="blocked_missing_openai_observations", openai_observed_records=0,
                    reason="No verified live OpenAI pilot report was available. Prior invocation blocked. Do not infer results.")
    try:
        o = validate_report("openai", json.loads(openai_path.read_bytes()), cases)
    except (ValueError, KeyError, TypeError, OSError) as e:
        return dict(base, status="blocked_invalid_openai_report", reason=str(e)[:200])
    return dict(base, **{k:v for k,v in compare(g, o, cases).items() if k != "gemini"},
                openai_observed_records=len(o))

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=pathlib.Path, required=True)
    args = parser.parse_args()
    result = audit()
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(result, indent=2, sort_keys=True) + "\n")
    print("PROVIDER_PILOT_GATE " + json.dumps(result, sort_keys=True))
    # Blocked is an expected state for this readiness diagnostic, not a test pass
    # for provider accuracy. Never authorize calibration or production here.
    sys.exit(0)
