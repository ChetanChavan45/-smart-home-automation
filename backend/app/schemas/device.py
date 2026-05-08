from pydantic import BaseModel
from typing import Dict, Any, Optional

class DeviceCreate(BaseModel):
    device_id: str
    name: str
    type: str
    room: str
    current_state: Optional[Dict[str, Any]] = None

class DeviceUpdate(BaseModel):
    state: Dict[str, Any]
