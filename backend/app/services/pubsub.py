import asyncio
from typing import Dict, Set

# Very small in-process pubsub for dev & testing. Allows broadcasting events to all
# subscribers in a room. For production you should swap with Redis/PG pubsub.

class PubSub:
    def __init__(self):
        # room_id -> set of websocket send coroutines
        self._rooms: Dict[int, Set] = {}
        self._locks: Dict[int, asyncio.Lock] = {}

    def _ensure(self, room_id: int):
        if room_id not in self._rooms:
            self._rooms[room_id] = set()
            self._locks[room_id] = asyncio.Lock()

    async def subscribe(self, room_id: int, send_coroutine):
        self._ensure(room_id)
        async with self._locks[room_id]:
            self._rooms[room_id].add(send_coroutine)

    async def unsubscribe(self, room_id: int, send_coroutine):
        if room_id not in self._rooms:
            return
        async with self._locks[room_id]:
            self._rooms[room_id].discard(send_coroutine)

    async def publish(self, room_id: int, message: dict):
        if room_id not in self._rooms:
            return
        # copy to avoid iteration issues
        async with self._locks[room_id]:
            subs = list(self._rooms[room_id])
        for send in subs:
            try:
                await send(message)
            except Exception:
                pass

# Single process instance
pubsub = PubSub()
