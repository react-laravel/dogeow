#!/usr/bin/python3
"""Reserve one production build number in the durable publisher state on C."""

import fcntl
import os
from datetime import date, datetime
from pathlib import Path
from tempfile import NamedTemporaryFile
from zoneinfo import ZoneInfo


STATE_DIRECTORY = Path('/var/lib/web-deploy/next-build-versions')
TIME_ZONE = ZoneInfo('Asia/Shanghai')


def reserve_version(directory: Path, day: date | None = None) -> tuple[str, str]:
    with (directory / 'sequence.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        day = day or datetime.now(TIME_ZONE).date()
        counter = directory / f'{day.isoformat()}.count'
        try:
            previous = int(counter.read_text(encoding='ascii'))
        except FileNotFoundError:
            previous = 0
        if previous < 0:
            raise ValueError('Invalid build counter')
        number = previous + 1

        pending = NamedTemporaryFile(mode='w', encoding='ascii', dir=directory, delete=False)
        temporary = Path(pending.name)
        try:
            with pending:
                pending.write(f'{number}\n')
                pending.flush()
                os.fsync(pending.fileno())
            os.replace(temporary, counter)
        finally:
            temporary.unlink(missing_ok=True)

        return f'{day.month}.{day.day}.{number}', f'{day:%Y%m%d}.{number}'


if __name__ == '__main__':
    print(*reserve_version(STATE_DIRECTORY))
