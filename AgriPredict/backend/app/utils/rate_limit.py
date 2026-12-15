"""Small bounded in-memory per-client limiter (per process).

This protects a single API worker from accidental bursts. Deployments with
multiple workers/instances should use a shared limiter (for example Redis).
"""
import threading
import time
from collections import OrderedDict, deque

from fastapi import HTTPException, Request

# The OrderedDict lets us evict idle clients so arbitrary source IPs cannot
# grow process memory without bound.
_MAX_CLIENTS = 10_000
_HITS: OrderedDict[str, deque[float]] = OrderedDict()
_LOCK = threading.Lock()


def limit_predictions(request: Request, limit: int = 60, window: int = 60):
    """Allow at most ``limit`` requests per client during ``window`` seconds."""
    now = time.monotonic()
    client = request.client.host if request.client else "unknown"

    with _LOCK:
        hits = _HITS.get(client)
        if hits is None:
            hits = deque()
            _HITS[client] = hits
        else:
            _HITS.move_to_end(client)

        while hits and now - hits[0] >= window:
            hits.popleft()

        if len(hits) >= limit:
            raise HTTPException(
                status_code=429,
                detail="Too many forecast requests. Try again in a minute.",
                headers={"Retry-After": str(window)},
            )

        hits.append(now)

        # Remove idle clients first; preserve the active client entry.
        while len(_HITS) > _MAX_CLIENTS:
            _HITS.popitem(last=False)
