
import React from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import type { PriceData } from '../types';

interface ChartProps {
  data: PriceData[];
  color: string;
}

const Chart: React.FC<ChartProps> = ({ data, color }) => {
  return (
    <ResponsiveContainer width="100%" height={50}>
      <LineChart data={data}>
        <Tooltip
          contentStyle={{
            backgroundColor: '#161B22',
            border: '1px solid #30363D',
            borderRadius: '0.5rem',
          }}
          labelStyle={{ color: '#C9D1D9' }}
          itemStyle={{ color: color }}
        />
        <YAxis domain={['dataMin - 10', 'dataMax + 10']} hide={true} />
        <Line type="monotone" dataKey="price" stroke={color} strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default Chart;
