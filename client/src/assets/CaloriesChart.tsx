import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { useAppContext } from '../context/AppContext';

const CaloriesChart = () => {
    const { allActivityLogs, allFoodLogs } = useAppContext();

    const getData = () => {
        const data = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

            // Ensure we check both 'date' and 'createdAt' for filtering
            const dailyFood = allFoodLogs.filter(log => {
                const logDate = log.date || log.createdAt?.split('T')[0];
                return logDate === dateString;
            });

            const dailyActivity = allActivityLogs.filter(log => {
                const logDate = log.date || log.createdAt?.split('T')[0];
                return logDate === dateString;
            });

            // FIX: Using 'item.calorie' (singular) to match your Strapi schema
            const intake = dailyFood.reduce((sum, item) => sum + (Number(item.calorie) || 0), 0);
            
            // Ensure activity uses the correct field name (likely 'calories' or 'calorie')
            const burn = dailyActivity.reduce((sum, item) => sum + (Number(item.calorie)  || 0), 0);

            data.push({
                name: dayName,
                Intake: intake,
                Burn: burn,
                date: dateString
            });
        }
        return data;
    };

    const data = getData();

    return (
        /* Use a standard Tailwind height class like h-[300px] or h-72 */
        <div className="w-full h-72 mt-4">
            <ResponsiveContainer width="99%" height="100%">
                <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid 
                        strokeDasharray="3 3" 
                        vertical={false} 
                        stroke="#e2e8f0" 
                        className="dark:stroke-slate-700" 
                    />
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12 }} 
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#64748b', fontSize: 12 }} 
                    />
                    <Tooltip 
                        cursor={{ fill: 'rgba(255, 255, 255, 0.1)' }} 
                        contentStyle={{ 
                            backgroundColor: '#0f172a', 
                            borderRadius: '12px', 
                            border: 'none', 
                            color: '#fff',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' 
                        }} 
                        itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
                    <Bar dataKey="Intake" fill="#10b981" radius={[4, 4, 0, 0]} barSize={12} name="Intake" />
                    <Bar dataKey="Burn" fill="#f97316" radius={[4, 4, 0, 0]} barSize={12} name="Burn" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CaloriesChart;