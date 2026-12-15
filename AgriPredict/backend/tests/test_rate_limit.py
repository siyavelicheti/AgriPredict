import pytest
from fastapi import HTTPException
from starlette.requests import Request

from app.utils import rate_limit


def make_request(host: str) -> Request:
    return Request({
        "type": "http",
        "http_version": "1.1",
        "method": "POST",
        "scheme": "http",
        "path": "/api/predict",
        "raw_path": b"/api/predict",
        "query_string": b"",
        "headers": [],
        "client": (host, 12345),
        "server": ("testserver", 80),
    })


def test_rate_limit_blocks_after_configured_number_of_requests(monkeypatch):
    monkeypatch.setattr(rate_limit, "_HITS", rate_limit.OrderedDict())
    request = make_request("192.0.2.1")

    rate_limit.limit_predictions(request, limit=2, window=60)
    rate_limit.limit_predictions(request, limit=2, window=60)

    with pytest.raises(HTTPException) as exc:
        rate_limit.limit_predictions(request, limit=2, window=60)

    assert exc.value.status_code == 429
    assert exc.value.headers["Retry-After"] == "60"


def test_rate_limit_evicts_oldest_client_when_capacity_is_reached(monkeypatch):
    monkeypatch.setattr(rate_limit, "_HITS", rate_limit.OrderedDict())
    monkeypatch.setattr(rate_limit, "_MAX_CLIENTS", 2)

    rate_limit.limit_predictions(make_request("192.0.2.1"))
    rate_limit.limit_predictions(make_request("192.0.2.2"))
    rate_limit.limit_predictions(make_request("192.0.2.3"))

    assert len(rate_limit._HITS) == 2
    assert "192.0.2.1" not in rate_limit._HITS
    assert "192.0.2.3" in rate_limit._HITS
