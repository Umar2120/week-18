import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnalyticsResponse } from '../models/analytics';

type AnalyticsPanelProps = {
  analytics: AnalyticsResponse | null;
  loading: boolean;
  error: string | null;
};

const SLICE_COLORS = ['#4338ca', '#2563eb', '#14b8a6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#0ea5e9'];

export default function AnalyticsPanel({ analytics, loading, error }: AnalyticsPanelProps) {
  if (loading) {
    return <div className="analytics-loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="analytics-error">{error}</div>;
  }

  return (
    <>
      <div className="kpi-grid">
        <article className="kpi-card">
          <p className="kpi-label">Total SKUs</p>
          <strong>{analytics?.totalSKUs.toLocaleString() ?? '-'}</strong>
        </article>
        <article className="kpi-card">
          <p className="kpi-label">Total Inventory Value</p>
          <strong>
            {analytics
              ? `$${analytics.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`
              : '-'}
          </strong>
        </article>
        <article className="kpi-card">
          <p className="kpi-label">Out of Stock Items</p>
          <strong>{analytics?.outOfStock.toLocaleString() ?? '-'}</strong>
        </article>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <div className="chart-card-header">
            <h2>Restock Priority</h2>
            <p>Top 10 lowest-stock products</p>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.restockItems ?? []} layout="vertical" margin={{ top: 12, right: 12, left: 24, bottom: 12 }}>
                <CartesianGrid stroke="#e5e7eb" strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={180} tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => [`${value}`, 'Stock']} />
                <Bar dataKey="stock" fill="#4f46e5" radius={[4, 4, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h2>Inventory Value by Category</h2>
            <p>Portfolio distribution by valuation</p>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.categoryDistribution ?? []}
                  dataKey="value"
                  nameKey="category"
                  innerRadius={70}
                  outerRadius={120}
                  paddingAngle={4}
                >
                  {analytics?.categoryDistribution.map((entry, index) => (
                    <Cell key={entry.category} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => [`$${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, 'Value']} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </>
  );
}
