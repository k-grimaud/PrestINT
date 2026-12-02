from datetime import timedelta

from sqlalchemy import text


def hit_rate_limit(db, bucket: str, limit: int, window: timedelta) -> bool:
    """
    Returns true if the given bucket hit its rate limit
    """

    # Getting count and updating it with an atomic querry
    count = db.execute(
        text("""
            INSERT INTO rate_limits (bucket, count, expires_at) VALUES (:b, 1, now() + :w)
            ON CONFLICT (bucket) DO UPDATE SET
            count = CASE WHEN rate_limits.expires_at < now() THEN 1 ELSE rate_limits.count + 1 END,
            expires_at = CASE WHEN rate_limits.expires_at < now() THEN now() + :w ELSE rate_limits.expires_at END
            RETURNING count
            """),
        {"b": bucket, "w": window},
    ).scalar_one()

    return count > limit
