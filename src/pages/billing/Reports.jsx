import { useState, useEffect } from 'react';
import { getSalesReport, getProductSalesReport, getDaySalesReport } from '../../api/billing';
import Loading from '../../components/billing/Loading';
import ErrorMessage from '../../components/billing/ErrorMessage';
import { formatCurrency } from '../../utils/billingFormatter';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Package, DollarSign, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
    const today = new Date().toISOString().split('T')[0];
    const [salesData, setSalesData] = useState(null);
    const [productSales, setProductSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dateRange, setDateRange] = useState({
        startDate: new Date(new Date().setDate(new Date().getDate() - 6)).toISOString().split('T')[0],
        endDate: today,
    });
    const [groupBy, setGroupBy] = useState('day');

    // Day Report State
    const [dayReportDate, setDayReportDate] = useState(today);
    const [dayReportData, setDayReportData] = useState(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [sales, products, dayReport] = await Promise.all([
                getSalesReport({ ...dateRange, groupBy }),
                getProductSalesReport({ ...dateRange, limit: 10 }),
                getDaySalesReport(dayReportDate),
            ]);
            setSalesData(sales.data.data); // data.data because of axios wrapper structure
            setProductSales(products.data.data);
            setDayReportData(dayReport.data.data);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to load reports');
            toast.error('Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [dateRange, groupBy, dayReportDate]);

    if (loading) return <Loading message="Loading reports..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchData} />;

    const chartData = salesData.salesData.map((item) => ({
        date: item._id || 'Total',
        revenue: item.totalSales,
        invoices: item.totalInvoices,
    }));

    return (
        <div className="min-h-screen bg-[var(--bg-color)] transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[var(--text-color)]">Sales Reports</h1>
                    <p className="text-[var(--text-color)] opacity-70 mt-2">Analyze your business performance</p>
                </div>

                {/* Filters */}
                <div className="card mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-[var(--text-color)] opacity-60 mb-2">Start Date</label>
                            <input
                                type="date"
                                value={dateRange.startDate}
                                max={today}
                                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                                className="input"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-[var(--text-color)] opacity-60 mb-2">End Date</label>
                            <input
                                type="date"
                                value={dateRange.endDate}
                                max={today}
                                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                                className="input"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-[var(--text-color)] opacity-60 mb-2">Group By</label>
                            <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)} className="input">
                                <option value="day">Daily</option>
                                <option value="month">Monthly</option>
                                <option value="year">Yearly</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-color)] opacity-60 mb-1">Total Revenue</p>
                                <p className="text-2xl font-bold text-[var(--text-color)]">
                                    {formatCurrency(salesData.summary.totalRevenue)}
                                </p>
                            </div>
                            <div className="bg-green-500 p-3 rounded-lg">
                                <DollarSign className="text-white" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-color)] opacity-60 mb-1">Total Invoices</p>
                                <p className="text-2xl font-bold text-[var(--text-color)]">{salesData.summary.totalInvoices}</p>
                            </div>
                            <div className="bg-blue-500 p-3 rounded-lg">
                                <TrendingUp className="text-white" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-color)] opacity-60 mb-1">Average Sale</p>
                                <p className="text-2xl font-bold text-[var(--text-color)]">
                                    {formatCurrency(salesData.summary.averageSale)}
                                </p>
                            </div>
                            <div className="bg-purple-500 p-3 rounded-lg">
                                <Calendar className="text-white" size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--text-color)] opacity-60 mb-1">Total Tax</p>
                                <p className="text-2xl font-bold text-[var(--text-color)]">
                                    {formatCurrency(salesData.summary.totalTax)}
                                </p>
                            </div>
                            <div className="bg-orange-500 p-3 rounded-lg">
                                <Package className="text-white" size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Day Sales Report */}
                {dayReportData && (
                    <div className="card mb-8 border-l-4 border-indigo-500">
                        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                            <h2 className="text-xl font-bold text-[var(--text-color)]">Day Sales Report ({new Date(dayReportDate).toLocaleDateString()})</h2>
                            <input
                                type="date"
                                value={dayReportDate}
                                max={today}
                                onChange={(e) => setDayReportDate(e.target.value)}
                                className="input w-auto"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div className="bg-[var(--bg-color)] p-4 rounded-lg text-center border border-[var(--border-color)]">
                                <p className="text-sm text-[var(--text-color)] opacity-50">Total Sales</p>
                                <p className="text-xl font-bold text-[var(--text-color)]">{formatCurrency(dayReportData.summary.totalRevenue)}</p>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-lg text-center border border-green-100 dark:border-green-900/20">
                                <p className="text-sm text-green-600">Cash</p>
                                <p className="text-xl font-bold text-green-700 dark:text-green-500">{formatCurrency(dayReportData.summary.cash)}</p>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg text-center border border-blue-100 dark:border-blue-900/20">
                                <p className="text-sm text-blue-600">UPI</p>
                                <p className="text-xl font-bold text-blue-700 dark:text-blue-500">{formatCurrency(dayReportData.summary.upi)}</p>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/10 p-4 rounded-lg text-center border border-purple-100 dark:border-purple-900/20">
                                <p className="text-sm text-purple-600">Card</p>
                                <p className="text-xl font-bold text-purple-700 dark:text-purple-500">{formatCurrency(dayReportData.summary.card)}</p>
                            </div>
                            <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-lg text-center border border-yellow-100 dark:border-yellow-900/20">
                                <p className="text-sm text-yellow-600">Other</p>
                                <p className="text-xl font-bold text-yellow-700 dark:text-yellow-500">{formatCurrency(dayReportData.summary.other)}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Sales Chart */}
                <div className="card mb-8">
                    <h2 className="text-xl font-bold text-[var(--text-color)] mb-6">Sales Trend</h2>
                    <div style={{ width: '100%', height: 400 }}>
                        <ResponsiveContainer>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="revenue" fill="#0ea5e9" name="Revenue" />
                                <Bar dataKey="invoices" fill="#8b5cf6" name="Invoices" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Products */}
                <div className="card">
                    <h2 className="text-xl font-bold text-[var(--text-color)] mb-6">Top Selling Products</h2>
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead className="bg-[var(--bg-color)]">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">Rank</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">Product</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">Quantity Sold</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">Revenue</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">Avg Price</th>
                                </tr>
                            </thead>
                            <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--border-color)]">
                                {productSales.map((product, index) => (
                                    <tr key={product._id} className="hover:bg-[var(--bg-color)] transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-semibold text-primary-600">#{index + 1}</span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-[var(--text-color)]">{product.productName}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-[var(--text-color)] opacity-70">{product.totalQuantity}</td>
                                        <td className="px-6 py-4 whitespace-nowrap font-bold text-[var(--text-color)]">
                                            {formatCurrency(product.totalRevenue)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-[var(--text-color)] opacity-70">{formatCurrency(product.averagePrice)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
