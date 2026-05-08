from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class ConditionSchema(BaseModel):
    device_id: str
    key: str
    operator: str
    value: Any

class ActionSchema(BaseModel):
    device_id: str
    action: str
    params: Dict[str, Any]

class RuleCreate(BaseModel):
    rule_id: str
    name: str
    priority: int
    conditions: List[ConditionSchema]
    logic: str
    actions: List[ActionSchema]
    rate_limit: Optional[int] = 0
