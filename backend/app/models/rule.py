from typing import List, Dict, Any, Callable
import time

class Rule:
    def __init__(self, rule_id: str, name: str, priority: int, conditions: List[Dict[str, Any]], logic: str, actions: List[Dict[str, Any]], rate_limit: int = 0):
        self.rule_id = rule_id
        self.name = name
        self.priority = priority
        self.conditions = conditions
        self.logic = logic.upper() # AND / OR
        self.actions = actions
        self.is_active = True
        self.rate_limit = rate_limit # in minutes
        self.created_at = time.time()
        self.last_triggered = 0.0

    def evaluate(self, get_device_state: Callable[[str, str], Any], current_time: float = None) -> bool:
        if not self.is_active:
            return False
            
        now = current_time if current_time is not None else time.time()
        if self.rate_limit > 0:
            if (now - self.last_triggered) < (self.rate_limit * 60):
                return False

        results = []
        for cond in self.conditions:
            device_id = cond["device_id"]
            key = cond["key"]
            operator = cond["operator"]
            target_value = cond["value"]
            
            # Special case for time-based rules
            if device_id == "clock":
                current_val = get_device_state("clock", key)
            else:
                current_val = get_device_state(device_id, key)
                
            if current_val is None:
                results.append(False)
                continue
                
            if operator == "==":
                results.append(current_val == target_value)
            elif operator == "!=":
                results.append(current_val != target_value)
            elif operator == ">":
                results.append(current_val > target_value)
            elif operator == "<":
                results.append(current_val < target_value)
            elif operator == ">=":
                results.append(current_val >= target_value)
            elif operator == "<=":
                results.append(current_val <= target_value)
            else:
                results.append(False)

        if not results:
            return False

        if self.logic == "AND":
            return all(results)
        elif self.logic == "OR":
            return any(results)
        return False
        
    def to_dict(self):
        return {
            "rule_id": self.rule_id,
            "name": self.name,
            "priority": self.priority,
            "conditions": self.conditions,
            "logic": self.logic,
            "actions": self.actions,
            "is_active": self.is_active,
            "rate_limit": self.rate_limit,
            "created_at": self.created_at
        }
