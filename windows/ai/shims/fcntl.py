"""Locks a file the way Linux does, for the one place Immich's AI program needs it."""
import msvcrt
import time

LOCK_EX = 2
LOCK_UN = 8


def flock(file, operation):
    handle = file.fileno()
    if operation == LOCK_UN:
        msvcrt.locking(handle, msvcrt.LK_UNLCK, 1)
        return
    while True:
        try:
            msvcrt.locking(handle, msvcrt.LK_NBLCK, 1)
            return
        except OSError:
            time.sleep(0.2)
