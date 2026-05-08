import React from 'react';
import DeviceCard from './DeviceCard';

const DeviceGrid = ({ devices, onHistoryClick }) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
            {devices.map(device => (
                <DeviceCard key={device.device_id} device={device} onClickHistory={onHistoryClick} />
            ))}
        </div>
    );
};

export default DeviceGrid;
