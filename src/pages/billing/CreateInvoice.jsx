import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, createInvoice } from '../../api/billing';
import { formatCurrency } from '../../utils/billingFormatter';
import { Plus, Trash2, ShoppingCart, Search } from 'lucide-react';
import toast from 'react-hot-toast';
// import './billing.css'; // Styles moved to global App.css

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [formData, setFormData] = useState(() => {
        const saved = localStorage.getItem('invoiceFormData');
        return saved ? JSON.parse(saved) : {
            patientName: '',
            customerPhone: '',
            customerEmail: '',
            mode: 'CASH',
            paymentStatus: 'paid',
            notes: '',
            patientAddress: '',
            admissionDate: '',
            dischargeDate: '',
            department: '',
            roomNo: '',
            diagnosis: '',
        };
    });
    const [discount, setDiscount] = useState(() => {
        return localStorage.getItem('invoiceDiscount') || 0;
    });
    const [discountType, setDiscountType] = useState(() => {
        return localStorage.getItem('invoiceDiscountType') || '%';
    });
    const [paidAmount, setPaidAmount] = useState(0);
    const [items, setItems] = useState(() => {
        const saved = localStorage.getItem('invoiceItems');
        return saved ? JSON.parse(saved) : [];
    });
    const [selectedProduct, setSelectedProduct] = useState('');
    const [productSearch, setProductSearch] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);

    // Persistence Effects
    useEffect(() => {
        localStorage.setItem('invoiceFormData', JSON.stringify(formData));
    }, [formData]);

    useEffect(() => {
        localStorage.setItem('invoiceItems', JSON.stringify(items));
    }, [items]);

    useEffect(() => {
        localStorage.setItem('invoiceDiscount', discount);
    }, [discount]);

    useEffect(() => {
        localStorage.setItem('invoiceDiscountType', discountType);
    }, [discountType]);

    const clearPersistedData = () => {
        localStorage.removeItem('invoiceFormData');
        localStorage.removeItem('invoiceItems');
        localStorage.removeItem('invoiceDiscount');
        localStorage.removeItem('invoiceDiscountType');
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await getProducts();
            setProducts(response.data.data || []);
        } catch (err) {
            toast.error('Failed to load products');
            setProducts([]);
        }
    };

    const addItem = () => {
        if (!selectedProduct || quantity <= 0) {
            toast.error('Please select a product and enter quantity');
            return;
        }

        const product = products.find((p) => p._id === selectedProduct);
        if (!product) return;

        if (product.stock < quantity) {
            toast.error(`Insufficient stock. Available: ${product.stock}`);
            return;
        }

        const existingItem = items.find((item) => item.product === product._id);
        if (existingItem) {
            toast.error('Product already added. Update quantity instead.');
            return;
        }

        setItems([
            ...items,
            {
                product: product._id,
                productName: product.brand || product.name,
                unit: product.unit || 'pcs',
                price: product.mrp || product.sellingPrice || 0,
                gst: product.gst || 12, // Default 12% if not specified
                quantity: parseInt(quantity),
            },
        ]);

        setSelectedProduct('');
        setProductSearch('');
        setQuantity(1);
    };

    const removeItem = (productId) => {
        setItems(items.filter((item) => item.product !== productId));
    };

    const updateItemQuantity = (productId, newQuantity) => {
        if (newQuantity < 0) return;

        const product = products.find((p) => p._id === productId);
        if (product && product.stock < newQuantity) {
            toast.error(`Insufficient stock. Available: ${product.stock}`);
            return;
        }

        setItems(
            items.map((item) =>
                item.product === productId ? { ...item, quantity: parseInt(newQuantity || 0) } : item
            )
        );
    };

    const updateItemPrice = (productId, newPrice) => {
        if (newPrice < 0) return;
        setItems(
            items.map((item) =>
                item.product === productId ? { ...item, price: parseFloat(newPrice || 0) } : item
            )
        );
    };

    const calculateSubtotal = () => {
        return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    };

    const calculateGSTTotal = () => {
        return items.reduce((sum, item) => sum + (item.price * item.quantity * (item.gst / 100)), 0);
    };

    const calculateDiscountValue = (subtotal) => {
        if (discountType === '%') {
            return (subtotal * parseFloat(discount || 0)) / 100;
        }
        return parseFloat(discount || 0);
    };

    const subtotal = calculateSubtotal();
    const gstTotal = calculateGSTTotal();
    const discountValue = calculateDiscountValue(subtotal);
    const grandTotal = Math.round((subtotal + gstTotal - discountValue) * 100) / 100;
    const balance = Math.max(0, grandTotal - parseFloat(paidAmount || 0));

    // Auto-fill paidAmount when grandTotal changes (if it was previously matching or empty)
    useEffect(() => {
        if (items.length > 0) {
            setPaidAmount(grandTotal);
        } else {
            setPaidAmount(0);
        }
    }, [grandTotal]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.patientName) {
            toast.error('Please enter patient name');
            return;
        }

        // Phone Validation (Exactly 10 digits)
        const phoneRegex = /^[0-9]{10}$/;
        if (formData.customerPhone && !phoneRegex.test(formData.customerPhone)) {
            toast.error('Please enter a valid 10-digit mobile number');
            return;
        }

        if (items.length === 0) {
            toast.error('Please add at least one product');
            return;
        }

        setLoading(true);

        try {
            const invoiceData = {
                ...formData,
                items: items.map((item) => ({
                    drug: item.product,
                    quantity: item.quantity,
                    price: item.price,
                    gstPercent: item.gst
                })),
                paid: parseFloat(paidAmount || 0),
                discount: discountValue,
                mode: formData.mode || 'CASH'
            };

            await createInvoice(invoiceData);
            clearPersistedData();
            toast.success('Invoice created successfully!');
            navigate('../invoices');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create invoice');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-color)] transition-colors duration-300">
            <div className="max-w-[1200px] mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex items-center space-x-3 mb-8">
                    <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="text-white" size={24} />
                    </div>
                    <div className="flex-shrink-0">
                        <h1 className="text-2xl font-bold text-[var(--text-color)] mb-2">Pharmacy Billing</h1>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Patient Information Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-color)] opacity-80 mb-2">Patient Name</label>
                            <input
                                type="text"
                                value={formData.patientName}
                                onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                                placeholder="Walk-in Customer"
                                className="input h-12"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-[var(--text-color)] opacity-80 mb-2">Mobile</label>
                            <input
                                type="tel"
                                value={formData.customerPhone}
                                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                                placeholder="9876543210"
                                className="input h-12"
                                maxLength={10}
                            />
                        </div>
                    </div>

                    {/* Add Item Section */}
                    <div className="card">
                        <h3 className="text-sm font-bold text-[var(--text-color)] mb-4 uppercase tracking-wider">Add Item</h3>
                        <div className="flex flex-col md:flex-row items-end gap-4">
                            <div className="flex-[3] relative">
                                <label className="block text-xs font-bold text-[var(--text-color)] opacity-60 mb-2">Product *</label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search product..."
                                        value={productSearch}
                                        onChange={(e) => {
                                            setProductSearch(e.target.value);
                                            setShowSuggestions(true);
                                        }}
                                        onFocus={() => setShowSuggestions(true)}
                                        className="input pl-10 h-11 w-full"
                                    />
                                    {showSuggestions && productSearch.trim() !== '' && (
                                        <div className="absolute z-50 w-full mt-2 bg-white backdrop-blur-lg border border-gray-100 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                                            {products
                                                .filter(p =>
                                                    p.brand?.toLowerCase().includes(productSearch.toLowerCase()) ||
                                                    p.generic?.toLowerCase().includes(productSearch.toLowerCase())
                                                )
                                                .map(product => (
                                                    <div
                                                        key={product._id}
                                                        onClick={() => {
                                                            setSelectedProduct(product._id);
                                                            setProductSearch(product.brand || product.name);
                                                            setShowSuggestions(false);
                                                        }}
                                                        className="p-3 hover:bg-primary-50 cursor-pointer border-b border-gray-50 last:border-0"
                                                    >
                                                        <div className="font-bold text-sm">{product.brand || product.name}</div>
                                                        <div className="text-[10px] text-gray-500">{product.generic} | SKU: {product.sku}</div>
                                                        <div className="flex justify-between items-center mt-1">
                                                            <span className="text-xs font-bold text-primary-600">{formatCurrency(product.mrp || 0)}</span>
                                                            <span className="text-[10px] text-gray-400">Stock: {product.stock}</span>
                                                        </div>
                                                    </div>
                                                ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-[var(--text-color)] opacity-60 mb-2">Quantity *</label>
                                <input
                                    type="number"
                                    min="1"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="input h-11"
                                />
                            </div>
                            <div className="flex-1">
                                <label className="block text-xs font-bold text-[var(--text-color)] opacity-60 mb-2">Unit</label>
                                <input
                                    type="text"
                                    value="pcs"
                                    readOnly
                                    className="input h-11 bg-[var(--bg-color)] text-[var(--text-color)] opacity-50 cursor-not-allowed"
                                />
                            </div>
                            <button
                                type="button"
                                onClick={addItem}
                                className="btn btn-primary h-11 px-8 flex items-center space-x-2"
                            >
                                <Plus size={20} />
                                <span>Add</span>
                            </button>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="overflow-x-auto rounded-xl border border-[var(--border-color)]">
                        <table className="min-w-full divide-y divide-[var(--border-color)]">
                            <thead className="bg-[var(--bg-color)]">
                                <tr>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">SL. NO.</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">PRODUCT</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">UNIT</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">QTY</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">PRICE/UNIT</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">GST %</th>
                                    <th className="px-6 py-4 text-left text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">AMOUNT</th>
                                    <th className="px-6 py-4 text-center text-[10px] font-bold text-[var(--text-color)] opacity-50 uppercase tracking-widest">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--border-color)]">
                                {items.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="px-6 py-12 text-center text-gray-400 text-sm">No items added yet</td>
                                    </tr>
                                ) : (
                                    items.map((item, index) => (
                                        <tr key={item.product} className="hover:bg-gray-50/50">
                                            <td className="px-6 py-4 text-xs font-medium text-gray-500">{index + 1}</td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-gray-900">{item.productName}</div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.unit}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => updateItemQuantity(item.product, e.target.value)}
                                                    className="w-16 h-8 text-sm border-gray-200 rounded px-2 focus:ring-1 focus:ring-primary-500 outline-none"
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <span>₹</span>
                                                    <input
                                                        type="number"
                                                        value={item.price}
                                                        onChange={(e) => updateItemPrice(item.product, e.target.value)}
                                                        className="w-20 h-8 ml-1 bg-transparent border-none focus:ring-0 focus:outline-none font-medium"
                                                    />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{item.gst}%</td>
                                            <td className="px-6 py-4 text-sm font-bold text-gray-900">
                                                {formatCurrency((item.price * item.quantity) * (1 + item.gst / 100))}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.product)}
                                                    className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer - Payment Details & Summary */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-6">
                        {/* Payment Details */}
                        <div className="card">
                            <h3 className="text-lg font-bold text-[var(--text-color)] mb-6">Payment Details</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-color)] opacity-50 mb-2">Payment Method</label>
                                    <select
                                        value={formData.mode}
                                        onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                                        className="input h-11 bg-[var(--card-bg)] text-[var(--text-color)]"
                                    >
                                        <option value="CASH">Cash</option>
                                        <option value="CARD">Card</option>
                                        <option value="UPI">UPI</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-color)] opacity-50 mb-2">Status</label>
                                    <select
                                        value={formData.paymentStatus}
                                        onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                                        className="input h-11 bg-[var(--card-bg)] text-[var(--text-color)]"
                                    >
                                        <option value="paid">Paid</option>
                                        <option value="pending">Pending</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-color)] opacity-50 mb-2">Paid Amount (₹)</label>
                                    <input
                                        type="number"
                                        value={paidAmount}
                                        onChange={(e) => setPaidAmount(e.target.value)}
                                        className="input h-11 bg-[var(--card-bg)] font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-[var(--text-color)] opacity-50 mb-2">Balance (₹)</label>
                                    <input
                                        type="number"
                                        value={balance.toFixed(2)}
                                        readOnly
                                        className="input h-11 bg-[var(--bg-color)] font-bold text-[var(--text-color)] opacity-50"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="flex flex-col justify-end space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-[var(--text-color)] opacity-70">Discount:</span>
                                <div className="flex items-center space-x-2">
                                    <input
                                        type="number"
                                        value={discount}
                                        onChange={(e) => setDiscount(e.target.value)}
                                        className="w-20 h-10 border border-gray-200 rounded-lg px-2 text-right text-sm"
                                    />
                                    <select
                                        value={discountType}
                                        onChange={(e) => setDiscountType(e.target.value)}
                                        className="h-10 border border-gray-200 rounded-lg px-2 text-sm"
                                    >
                                        <option value="%">%</option>
                                        <option value="₹">₹</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-[var(--text-color)] opacity-50">Subtotal:</span>
                                <span className="font-medium text-[var(--text-color)]">{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-[var(--text-color)] opacity-50">GST Total:</span>
                                <span className="font-medium text-[var(--text-color)]">{formatCurrency(gstTotal)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-4 border-t border-[var(--border-color)]">
                                <span className="text-xl font-bold text-[var(--text-color)]">Grand Total:</span>
                                <span className="text-xl font-bold text-green-600">
                                    {formatCurrency(grandTotal)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end items-center space-x-4 pt-12">
                        {/* <button
                            type="button"
                            onClick={() => {
                                clearPersistedData();

                            }}
                            className="px-8 py-3 rounded-xl border border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-all"
                        >
                            Cancel
                        </button> */}
                        <button
                            type="button"
                            className="px-8 py-3 rounded-xl border border-primary-600 text-primary-600 font-bold hover:bg-primary-50 transition-all flex items-center space-x-2"
                        >
                            <ShoppingCart size={20} />
                            <span>Save & Print</span>
                        </button>
                        <button
                            type="submit"
                            disabled={loading || items.length === 0}
                            className="px-8 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all disabled:opacity-50"
                        >
                            {loading ? 'Processing...' : 'Save Invoice'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


export default CreateInvoice;
