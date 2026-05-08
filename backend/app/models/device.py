from typing import Dict, Any, List
import time

class Device:
    def __init__(self, device_id: str, name: str, device_type: str, room: str, current_state: Dict[str, Any] = None):
        self.device_id = device_id
        self.name = name
        self.type = device_type
        self.room = room
        self.current_state = current_state or {}
        self.last_updated = time.time()
        self.history: List[Dict[str, Any]] = []

    def update_state(self, new_state: Dict[str, Any], timestamp: float = None):
        if timestamp is None:
            timestamp = time.time()
        
        # Save to history
        self.history.append({
            "timestamp": self.last_updated,
            "state": self.current_state.copy()
        })
        
        # Keep only last 100
        if len(self.history) > 100:
            self.history = self.history[-100:]
            
        self.current_state.update(new_state)
        self.last_updated = timestamp

    def to_dict(self):
        return {
            "device_id": self.device_id,
            "name": self.name,
            "type": self.type,
            "room": self.room,
            "current_state": self.current_state,
            "last_updated": self.last_updated
        }
