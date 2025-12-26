import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDashboardStats, getLowStockProducts, getExpiringProducts, getProducts } from '../../api/billing';
import Loading from '../../components/billing/Loading';
import ErrorMessage from '../../components/billing/ErrorMessage';
import { formatCurrency, formatDateTime, getStockStatus } from '../../utils/billingFormatter';
import {
    Plus,
    TrendingUp,
    ShoppingCart,
    Package,
    AlertTriangle,
    DollarSign,
    FileText,
    Clock,
    AlertOctagon,
    X
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getActiveUser } from '../../api/authservices/authservice';
import BillingModal from '../../components/billing/BillingModal';


// import './billing.css'; // Styles moved to global App.css

const Dashboard = () => {
    const user = getActiveUser();
    const [stats, setStats] = useState(null);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [recentProducts, setRecentProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Expiry Alert State
    const [expiringProducts, setExpiringProducts] = useState([]);
    const [showExpiryModal, setShowExpiryModal] = useState(false);
    const [expiryLoading, setExpiryLoading] = useState(false);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [statsData, lowStockData, expiringData, productsData] = await Promise.all([
                getDashboardStats(),
                getLowStockProducts(),
                getExpiringProducts(),
                getProducts({ limit: 5 })
            ]);

            setStats(statsData.data.data);
            setLowStockProducts(lowStockData.data.data); // data.data
            setExpiringProducts(expiringData.data.data);
            setRecentProducts(productsData.data.data.slice(0, 5));

        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to load dashboard data');
            toast.error('Failed to load dashboard');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCheckExpiry = async () => {
        try {
            setExpiryLoading(true);
            const response = await getExpiringProducts();
            setExpiringProducts(response.data.data);
            setShowExpiryModal(true);
        } catch (error) {
            console.error(error);
            toast.error('Failed to refresh expiring products');
        } finally {
            setExpiryLoading(false);
        }
    };

    if (loading) return <Loading message="Loading dashboard..." />;
    if (error) return <ErrorMessage message={error} onRetry={fetchData} />;

    const statCards = [
        {
            title: "Today's Sales",
            value: formatCurrency(stats?.today?.totalRevenue || 0),
            subtitle: `${stats?.today?.totalInvoices || 0} invoices`,
            icon: DollarSign,
            color: 'bg-green-500',
        },
        {
            title: 'Monthly Sales',
            value: formatCurrency(stats?.thisMonth?.totalRevenue || 0),
            subtitle: `${stats?.thisMonth?.totalInvoices || 0} invoices`,
            icon: TrendingUp,
            color: 'bg-blue-500',
        },
        {
            title: 'Total Products',
            value: stats?.totalProducts || 0,
            subtitle: 'Active products',
            icon: Package,
            color: 'bg-purple-500',
        },
        {
            title: 'Low Stock Items',
            value: stats?.lowStockCount || 0,
            subtitle: 'Need attention',
            icon: AlertTriangle,
            color: 'bg-red-500',
        },
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-color)] p-6 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--text-color)] mb-2">
                            Billing Dashboard
                        </h1>
                        <p className="text-[var(--text-color)] opacity-70 text-lg">Overview of pharmacy/billing operations.</p>
                    </div>

                    {(user?.role === 'helpdesk' || user?.role === 'pharmacymanager') && (
                        <button
                            onClick={handleCheckExpiry}
                            disabled={expiryLoading}
                            className="bg-[var(--card-bg)] text-red-600 border border-red-200 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/40 flex items-center shadow-sm relative px-4 py-2 rounded-lg font-bold transition-all hover:scale-105 active:scale-95"
                        >
                            {expiryLoading ? (
                                <Clock className="animate-spin mr-2" size={20} />
                            ) : (
                                <AlertOctagon className="mr-2" size={20} />
                            )}
                            Check Expiry Alerts
                            {expiringProducts.length > 0 && (
                                <span className="ml-2 bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                                    {expiringProducts.length}
                                </span>
                            )}
                        </button>
                    )}
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {statCards.map((stat, index) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={index}
                                className="card group hover:scale-[1.02] transition-all duration-300"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 ">
                                        <p className="text-sm font-medium text-[var(--text-color)] opacity-60 mb-2 uppercase tracking-wide">
                                            {stat.title}
                                        </p>
                                        <p className="text-2xl font-bold text-[var(--text-color)] mb-1">{stat.value}</p>
                                        <p className="text-xs text-[var(--text-color)] opacity-50 font-medium">{stat.subtitle}</p>
                                    </div>
                                    <div className={`${stat.color} p-2 rounded-2xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                                        <Icon className="text-white" size={28} />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Recent Invoices */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
                            <h2 className="text-xl font-bold text-[var(--text-color)]">Recent Invoices</h2>
                            <Link to="/billing/invoices" className="text-primary-600 hover:text-primary-700 text-sm font-semibold hover:underline">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {!stats?.recentInvoices || stats.recentInvoices.length === 0 ? (
                                <div className="text-center py-12">
                                    <FileText className="mx-auto text-gray-300 mb-3" size={48} />
                                    <p className="text-gray-500 font-medium">No invoices yet</p>
                                </div>
                            ) : (
                                stats.recentInvoices.map((invoice) => (
                                    <div
                                        key={invoice._id}
                                        className="flex items-center justify-between p-4 bg-[var(--bg-color)] rounded-xl border border-[var(--border-color)]"
                                    >
                                        <div className="flex-1">
                                            <p className="font-bold text-[var(--text-color)] dark:text-white mb-1">{invoice.invoiceNo}</p>
                                            <p className="text-sm text-[var(--text-color)] opacity-70 mb-1">{invoice.patientName}</p>
                                            <p className="text-xs text-[var(--text-color)] opacity-50">{formatDateTime(invoice.createdAt)}</p>
                                        </div>
                                        <div className="text-right ml-4">
                                            <p className="font-bold text-lg text-[var(--text-color)] mb-2">{formatCurrency(invoice.netPayable)}</p>
                                            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${invoice.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {invoice.status}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Low Stock Alerts */}
                    <div className="card">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
                            <h2 className="text-xl font-bold text-[var(--text-color)]">Low Stock Alerts</h2>
                            <Link to="/billing/products?lowStock=true" className="text-primary-600 hover:text-primary-700 text-sm font-semibold hover:underline">
                                View All →
                            </Link>
                        </div>
                        <div className="space-y-3">
                            {lowStockProducts.length === 0 ? (
                                <div className="text-center py-12">
                                    <Package className="mx-auto text-green-300 mb-3" size={48} />
                                    <p className="text-gray-500 font-medium">All stocked!</p>
                                </div>
                            ) : (
                                lowStockProducts.slice(0, 5).map((product) => {
                                    const status = getStockStatus(product.stock, product.minStock || 10);
                                    return (
                                        <div key={product._id} className="flex items-center justify-between p-4 bg-[var(--bg-color)] rounded-xl border border-[var(--border-color)]">
                                            <div className="flex-1">
                                                <p className="font-bold text-[var(--text-color)] dark:text-white mb-1">{product.name || product.brand}</p>
                                                <p className="text-sm text-[var(--text-color)] opacity-60">SKU: {product.sku}</p>
                                            </div>
                                            <div className="text-right ml-4">
                                                <p className="font-bold text-lg text-[var(--text-color)] mb-2">{product.stock}</p>
                                                <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${status.bgColor} ${status.color}`}>
                                                    {status.status}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>

                {/* Additional Rows for Manager/Admin - Products and Expiry */}
                {(user?.role === 'manager' || user?.role === 'admin' || user?.role === 'pharmacymanager' || user?.role === 'helpdesk') && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 animate-fade-in-up">
                        <div className="card">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
                                <h2 className="text-xl font-bold text-[var(--text-color)]">Recent Products</h2>
                                <Link to="products" className="text-primary-600 hover:text-primary-700 text-sm font-semibold hover:underline">
                                    View All →
                                </Link>
                            </div>
                            <div className="space-y-3">
                                {!recentProducts || recentProducts.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Package className="mx-auto text-gray-300 mb-3" size={48} />
                                        <p className="text-gray-500 font-medium">No products</p>
                                    </div>
                                ) : (
                                    recentProducts.map((product) => (
                                        <div key={product._id} className="flex items-center justify-between p-4 bg-[var(--bg-color)] rounded-xl border border-[var(--border-color)]">
                                            <div className="flex-1">
                                                <p className="font-bold text-[var(--text-color)] dark:text-white mb-0.5 uppercase tracking-tight text-sm sm:text-base">
                                                    {product.brand || product.name}
                                                </p>
                                                <p className="text-xs sm:text-sm text-[var(--text-color)] opacity-60 font-medium">{product.generic}</p>
                                            </div>
                                            <div className="text-right ml-4">
                                                <p className="font-bold text-base sm:text-lg text-[var(--text-color)] dark:text-white mb-2">{formatCurrency(product.mrp)}</p>
                                                <span className="text-[10px] sm:text-xs px-2.5 py-1 bg-[var(--bg-color)] dark:bg-slate-800 text-[var(--text-color)] opacity-80 rounded-full font-bold border border-[var(--border-color)]">Stock: {product.stock}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="card">
                            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--border-color)]">
                                <h2 className="text-xl font-bold text-red-600 flex items-center">
                                    <AlertOctagon className="mr-2" size={24} />
                                    Expiring Soon
                                </h2>
                                <button onClick={handleCheckExpiry} className="text-red-600 hover:text-red-700 text-sm font-semibold hover:underline">
                                    Check All →
                                </button>
                            </div>
                            <div className="space-y-3">
                                {!expiringProducts || expiringProducts.length === 0 ? (
                                    <div className="text-center py-12">
                                        <Clock className="mx-auto text-green-300 mb-3" size={48} />
                                        <p className="text-gray-500 font-medium">All good!</p>
                                    </div>
                                ) : (
                                    expiringProducts.slice(0, 5).map((product) => (
                                        <div key={product._id} className="flex items-center justify-between p-4 bg-[var(--card-bg)] dark:bg-slate-900/40 rounded-xl border border-red-100 dark:border-red-900/30 hover:border-red-300 dark:hover:border-red-800 transition-all">
                                            <div className="flex-1">
                                                <p className="font-bold text-[var(--text-color)] dark:text-white mb-1">{product.brand}</p>
                                                <p className="text-sm text-red-500 font-medium">Expires: {new Date(product.expiryDate).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right ml-4">
                                                <span className="bg-red-100 text-red-700 text-xs px-3 py-1.5 rounded-full font-bold">{product.stock} Left</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Link to="billing/create" className="group card  dark:from-blue-900/20 dark:to-blue-950/40 border-2 border-blue-200 dark:border-blue-900/50 hover:shadow-lg hover:scale-[1.02] transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-blue-600 rounded-xl">
                                <Plus className="text-white" size={28} />
                            </div>
                            <div>
                                <p className="font-bold text-blue-900 text-lg dark:text-blue-100">Create Invoice</p>
                                <p className="text-sm text-blue-700 opacity-80 dark:text-blue-300">New bill</p>
                            </div>
                        </div>
                    </Link>
                    <Link to="products" className="group card  dark:from-purple-900/20 dark:to-purple-950/40 border-2 border-purple-200 dark:border-purple-900/50 hover:shadow-lg hover:scale-[1.02] transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-purple-600 rounded-xl"><Package className="text-white" size={28} /></div>
                            <div>
                                <p className="font-bold text-purple-900 text-lg dark:text-purple-100">Manage Products</p>
                                <p className="text-sm text-purple-700 opacity-80 dark:text-purple-300">Inventory</p>
                            </div>
                        </div>
                    </Link>
                    <Link to="invoices" className="group card dark:from-green-900/20 dark:to-green-950/40 border-2 border-green-200 dark:border-green-900/50 hover:shadow-lg hover:scale-[1.02] transition-all">
                        <div className="flex items-center space-x-4">
                            <div className="p-3 bg-green-600 rounded-xl"><TrendingUp className="text-white" size={28} /></div>
                            <div>
                                <p className="font-bold text-green-900 text-lg dark:text-green-100">View Invoices</p>
                                <p className="text-sm text-green-700 opacity-80 dark:text-green-300">History</p>
                            </div>
                        </div>
                    </Link>
                </div>
            </div>

            {/* Expiry Products Modal */}
            <BillingModal
                isOpen={showExpiryModal}
                onClose={() => setShowExpiryModal(false)}
                title="Expiring Soon"
                size="lg"
            >

                <div className="overflow-hidden border border-[var(--border-color)] rounded-xl">
                    <table className="min-w-full divide-y divide-[var(--border-color)]">
                        <thead className="bg-[var(--bg-color)]">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-60 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-60 uppercase tracking-wider">Expiry Date</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-60 uppercase tracking-wider">Stock</th>
                            </tr>
                        </thead>
                        <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--border-color)]">
                            {!expiringProducts || expiringProducts.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="px-6 py-10 text-center text-gray-500 font-medium">
                                        No expiring products found
                                    </td>
                                </tr>
                            ) : (
                                expiringProducts.map((p) => (
                                    <tr key={p._id} className="hover:bg-[var(--bg-color)] transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-[var(--text-color)]">{p.brand || p.name}</div>
                                            <div className="text-xs text-[var(--text-color)] opacity-50">{p.generic}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm font-semibold text-red-600">
                                                {new Date(p.expiryDate).toLocaleDateString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="bg-red-50 text-red-700 px-2.5 py-1 rounded-full text-xs font-bold border border-red-100">
                                                {p.stock} Left
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={() => setShowExpiryModal(false)}
                        className="btn btn-secondary px-8"
                    >
                        Close
                    </button>
                </div>
            </BillingModal>


        </div>
    );
};

export default Dashboard;
