from typing import Dict, Any, List
import time
from app.models.device import Device
from app.models.rule import Rule
from app.websocket.manager import manager
import asyncio
import logging

# Configure detailed logging for automation events
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class HomeAutomationEngine:
    def __init__(self):
        self.devices: Dict[str, Device] = {}
        self.rules: Dict[str, Rule] = {}
        self.manual_actions: List[Dict[str, Any]] = []
        self.time_offset = 0.0

    def get_current_time(self):
        """Returns the current simulated or real time."""
        return time.time() + self.time_offset

    def add_device(self, device: Device):
        self.devices[device.device_id] = device

    def get_device(self, device_id: str) -> Device:
        return self.devices.get(device_id)

    def add_rule(self, rule: Rule):
        self.rules[rule.rule_id] = rule

    def remove_rule(self, rule_id: str):
        if rule_id in self.rules:
            del self.rules[rule_id]

    def _get_device_state(self, device_id: str, key: str) -> Any:
        """Helper to get a device's specific state value for rule evaluation."""
        if device_id == "clock":
            # Time-based rule support
            current_time = self.get_current_time()
            dt = time.localtime(current_time)
            if key == "hour":
                return dt.tm_hour
            elif key == "minute":
                return dt.tm_min
            return None
            
        device = self.devices.get(device_id)
        if not device:
            return None
        return device.current_state.get(key)

    async def update_device_state(self, device_id: str, new_state: Dict[str, Any], is_manual: bool = True) -> bool:
        """Updates a device's state, saves history, and triggers automation. Returns True if state changed."""
        device = self.devices.get(device_id)
        if not device:
            logger.error(f"Device {device_id} not found for state update.")
            return False

        # Check if state actually changes to avoid redundant updates & infinite loops
        state_changed = False
        for k, v in new_state.items():
            if device.current_state.get(k) != v:
                state_changed = True
                break
                
        if not state_changed:
            return False

        old_state = device.current_state.copy()
        
        # 9. Ensure current_state updates correctly and saves history
        device.update_state(new_state, self.get_current_time())
        logger.info(f"Target device updated: {device.name} ({device_id}) -> {new_state}")

        # Store for undo functionality
        if is_manual:
            self.manual_actions.append({
                "device_id": device_id,
                "old_state": old_state,
                "new_state": new_state,
                "timestamp": self.get_current_time()
            })
            if len(self.manual_actions) > 50:
                self.manual_actions.pop(0)

        # 10. Broadcast update to UI instantly
        await manager.broadcast({
            "type": "DEVICE_UPDATED",
            "device": device.to_dict()
        })

        # 1. Automatically trigger rule evaluation on state change
        await self.evaluate_rules()
        return True

    async def evaluate_rules(self):
        """Evaluates all rules based on current conditions and triggers actions."""
        # 2. Implement evaluate_rules correctly
        # 3. Evaluate all active rules
        # The Rule.evaluate method inherently supports AND / OR logic (Requirement #4)
        active_rules = []
        for rule in self.rules.values():
            if rule.evaluate(self._get_device_state, self.get_current_time()):
                active_rules.append(rule)
        
        if not active_rules:
            return

        actions_to_execute = {}
        # Conflict resolution: sort by priority ascending
        for rule in sorted(active_rules, key=lambda x: x.priority): 
            for action in rule.actions:
                target_device = action["device_id"]
                
                if target_device not in actions_to_execute:
                    actions_to_execute[target_device] = {"rule": rule, "action": action}
                else:
                    existing_rule = actions_to_execute[target_device]["rule"]
                    if rule.priority > existing_rule.priority:
                        actions_to_execute[target_device] = {"rule": rule, "action": action}
                    elif rule.priority == existing_rule.priority:
                        logger.warning(f"Conflict detected between {rule.name} and {existing_rule.name} for device {target_device}. Skipping action.")
                        actions_to_execute[target_device] = None

        # 5 & 6. Execute actions automatically
        await self.execute_actions(actions_to_execute)

    async def execute_actions(self, actions_to_execute: Dict[str, Any]):
        """Executes the winning automation actions."""
        for target, data in actions_to_execute.items():
            if data is None:
                continue
            rule = data["rule"]
            action = data["action"]
            
            # 7 & 8. Update target device states automatically
            state_changed = False
            if target == "all_lights":
                for dev in self.devices.values():
                    if dev.type == "light":
                        # Trigger target device state update
                        changed = await self.update_device_state(dev.device_id, action["params"], is_manual=False)
                        if changed:
                            state_changed = True
            else:
                # Trigger target device state update
                state_changed = await self.update_device_state(target, action["params"], is_manual=False)

            if state_changed:
                # Record trigger for rate limiting
                rule.last_triggered = self.get_current_time()
                
                # 11. Detailed logging: action executed and rule matched
                logger.info(f"Rule matched: '{rule.name}' (ID: {rule.rule_id}, Priority: {rule.priority})")
                logger.info(f"Action executed: Rule '{rule.name}' -> updating {target} with {action['params']}")
                
                # Broadcast rule execution event only if it actually changed something
                await manager.broadcast({
                    "type": "RULE_EXECUTED",
                    "rule_id": rule.rule_id,
                    "rule_name": rule.name,
                    "target": target,
                    "action": action
                })

    async def undo_last_action(self):
        """Reverts the last manual user action."""
        if not self.manual_actions:
            return False
        last_action = self.manual_actions.pop()
        device_id = last_action["device_id"]
        old_state = last_action["old_state"]
        await self.update_device_state(device_id, old_state, is_manual=False)
        return True

    async def simulate_time(self, minutes: int):
        """Simulates fast-forwarding time."""
        self.time_offset += minutes * 60
        await self.evaluate_rules()
        
engine = HomeAutomationEngine()
