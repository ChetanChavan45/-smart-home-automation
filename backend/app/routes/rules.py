from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.schemas.rule import RuleCreate
from app.models.rule import Rule
from app.engine.automation import engine

router = APIRouter()

@router.get("/rules", response_model=List[Dict[str, Any]])
async def get_rules():
    return [r.to_dict() for r in engine.rules.values()]

@router.post("/rules", response_model=Dict[str, Any])
async def create_rule(rule: RuleCreate):
    if rule.rule_id in engine.rules:
        raise HTTPException(status_code=400, detail="Rule already exists")
    
    new_rule = Rule(
        rule_id=rule.rule_id,
        name=rule.name,
        priority=rule.priority,
        conditions=[c.model_dump() for c in rule.conditions],
        logic=rule.logic,
        actions=[a.model_dump() for a in rule.actions],
        rate_limit=rule.rate_limit
    )
    engine.add_rule(new_rule)
    return new_rule.to_dict()

@router.delete("/rules/{rule_id}")
async def delete_rule(rule_id: str):
    if rule_id not in engine.rules:
        raise HTTPException(status_code=404, detail="Rule not found")
    engine.remove_rule(rule_id)
    return {"message": "Rule deleted"}
