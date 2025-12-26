import { useState, useEffect } from 'react';
import { getInvoices, getInvoicePDF } from '../../api/billing';
import { Download, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDateTime } from '../../utils/billingFormatter';
// import './billing.css'; // Styles moved to global App.css

const Invoices = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await getInvoices();
            if (response.data.success) {
                setInvoices(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching invoices:', error);
            toast.error('Failed to load invoices');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadPDF = async (invoiceId, invoiceNo) => {
        try {
            const toastId = toast.loading('Generating PDF...');
            const response = await getInvoicePDF(invoiceId);

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `invoice-${invoiceNo}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Downloaded!', { id: toastId });
        } catch (error) {
            console.error('Download error:', error);
            toast.error('Failed to download PDF');
        }
    };

    const filteredInvoices = invoices.filter(invoice =>
        invoice.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        invoice.patientName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-[var(--bg-color)] min-h-screen transition-colors duration-300">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--text-color)]">Invoices</h1>
                    <p className="text-[var(--text-color)] opacity-70">Manage and view all invoices</p>
                </div>
            </div>

            {/* Search */}
            <div className="mb-6 relative max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    className="input block w-full pl-10 pr-3 py-2 leading-5 placeholder-[var(--text-color)] opacity-50 focus:outline-none sm:text-sm"
                    placeholder="Search invoices by number or patient name"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Invoice Table */}
            <div className="bg-[var(--card-bg)] shadow rounded-lg overflow-hidden border border-[var(--border-color)]">
                <div className="max-h-[calc(100vh-200px)] overflow-y-auto w-full">
                    <table className="min-w-full divide-y divide-[var(--border-color)]">
                        <thead className="sticky top-0 z-10 bg-[var(--bg-color)]">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Invoice #
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Date
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Patient
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Amount
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-bold text-[var(--text-color)] opacity-50 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--border-color)]">
                            {filteredInvoices.map((invoice) => (
                                <tr key={invoice._id} className="hover:bg-[var(--bg-color)] transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-primary-600">
                                        {invoice.invoiceNo}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-color)] opacity-60">
                                        {formatDateTime(invoice.createdAt)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-color)]">
                                        {invoice.patientName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-color)] font-bold">
                                        {formatCurrency(invoice.netPayable)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-bold rounded-full ${invoice.status === 'PAID' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                            {invoice.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button
                                            onClick={() => handleDownloadPDF(invoice._id, invoice.invoiceNo)}
                                            className="text-primary-600 hover:text-primary-900"
                                            title="Download PDF"
                                        >
                                            <Download size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredInvoices.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="px-6 py-10 text-center text-gray-500">
                                        No invoices found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Invoices;
