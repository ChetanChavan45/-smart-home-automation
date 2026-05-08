import React, { useState } from 'react';
import { createRule } from '../services/api';

const RuleCreationPanel = ({ devices, onRuleCreated }) => {
    const [name, setName] = useState('');
    const [triggerDevice, setTriggerDevice] = useState('');
    const [triggerKey, setTriggerKey] = useState('');
    const [operator, setOperator] = useState('==');
    const [triggerValue, setTriggerValue] = useState('');
    
    const [actionDevice, setActionDevice] = useState('');
    const [actionKey, setActionKey] = useState('');
    const [actionValue, setActionValue] = useState('');
    
    const [priority, setPriority] = useState(5);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        let parsedTriggerValue = triggerValue;
        if (triggerValue === 'true') parsedTriggerValue = true;
        if (triggerValue === 'false') parsedTriggerValue = false;
        if (!isNaN(triggerValue) && triggerValue !== '') parsedTriggerValue = Number(triggerValue);

        const newRule = {
            rule_id: `rule_${Date.now()}`,
            name,
            priority: parseInt(priority),
            conditions: [
                {
                    device_id: triggerDevice,
                    key: triggerKey,
                    operator,
                    value: parsedTriggerValue
                }
            ],
            logic: 'AND',
            actions: [
                {
                    device_id: actionDevice,
                    action: 'set',
                    params: {
                        [actionKey]: actionValue === 'on' ? 'on' : actionValue === 'off' ? 'off' : Number(actionValue)
                    }
                }
            ]
        };

        await createRule(newRule);
        if (onRuleCreated) onRuleCreated();
        
        // Reset
        setName('');
        setTriggerDevice('');
        setTriggerKey('');
        setTriggerValue('');
        setActionDevice('');
        setActionKey('');
        setActionValue('');
    };

    return (
        <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg mb-6 text-white flex flex-col gap-4">
            <h2 className="text-xl font-bold mb-2">Create New Automation Rule</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3 p-4 bg-gray-900 rounded-lg">
                    <h3 className="font-semibold text-blue-400">Condition (IF)</h3>
                    <input placeholder="Rule Name" value={name} onChange={e => setName(e.target.value)} required className="bg-gray-700 p-2 rounded" />
                    
                    <select value={triggerDevice} onChange={e => setTriggerDevice(e.target.value)} required className="bg-gray-700 p-2 rounded">
                        <option value="">Select Trigger Device</option>
                        {devices.map(d => <option key={d.device_id} value={d.device_id}>{d.name}</option>)}
                    </select>

                    <input placeholder="State Key (e.g., motion, power)" value={triggerKey} onChange={e => setTriggerKey(e.target.value)} required className="bg-gray-700 p-2 rounded" />
                    
                    <div className="flex gap-2">
                        <select value={operator} onChange={e => setOperator(e.target.value)} className="bg-gray-700 p-2 rounded w-1/3">
                            <option value="==">==</option>
                            <option value="!=">!=</option>
                            <option value=">">&gt;</option>
                            <option value="<">&lt;</option>
                        </select>
                        <input placeholder="Value (e.g., true, on)" value={triggerValue} onChange={e => setTriggerValue(e.target.value)} required className="bg-gray-700 p-2 rounded flex-1" />
                    </div>
                </div>

                <div className="flex flex-col gap-3 p-4 bg-gray-900 rounded-lg">
                    <h3 className="font-semibold text-green-400">Action (THEN)</h3>
                    
                    <select value={actionDevice} onChange={e => setActionDevice(e.target.value)} required className="bg-gray-700 p-2 rounded">
                        <option value="">Select Action Device</option>
                        <option value="all_lights">All Lights</option>
                        {devices.map(d => <option key={d.device_id} value={d.device_id}>{d.name}</option>)}
                    </select>

                    <input placeholder="State Key (e.g., power, brightness)" value={actionKey} onChange={e => setActionKey(e.target.value)} required className="bg-gray-700 p-2 rounded" />
                    <input placeholder="New Value (e.g., on, 100)" value={actionValue} onChange={e => setActionValue(e.target.value)} required className="bg-gray-700 p-2 rounded" />
                    
                    <div className="flex gap-2 items-center mt-2">
                        <label className="text-sm text-gray-400 w-1/3">Priority (1-10)</label>
                        <input type="number" min="1" max="10" value={priority} onChange={e => setPriority(e.target.value)} required className="bg-gray-700 p-2 rounded flex-1" />
                    </div>
                </div>
            </div>

            <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded mt-2 transition-colors">
                Create Rule
            </button>
        </form>
    );
};

export default RuleCreationPanel;
