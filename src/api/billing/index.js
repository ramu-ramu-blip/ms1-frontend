import { API } from '../authservices/authservice';

// Products
export const getProducts = (params) => API.get('/billing/products', { params });
export const getProduct = (id) => API.get(`/billing/products/${id}`);
export const createProduct = (data) => API.post('/billing/products', data);
export const updateProduct = (id, data) => API.put(`/billing/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/billing/products/${id}`);
export const deleteAllProducts = () => API.delete('/billing/products');
export const bulkImportProducts = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return API.post('/billing/products/bulk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};
export const getLowStockProducts = () => API.get('/billing/products/alerts/low-stock');
export const getExpiringProducts = () => API.get('/billing/products/alerts/expiring');

// Invoices
export const getInvoices = (params) => API.get('/billing/invoices', { params });
export const getInvoice = (id) => API.get(`/billing/invoices/${id}`);
export const createInvoice = (data) => API.post('/billing/invoices', data);
// For PDF, we need blob response
export const getInvoicePDF = (id) => API.get(`/billing/invoices/${id}/pdf`, { responseType: 'blob' });

// Suppliers
export const getSuppliers = (params) => API.get('/billing/suppliers', { params });
export const createSupplier = (data) => API.post('/billing/suppliers', data);
export const updateSupplier = (id, data) => API.put(`/billing/suppliers/${id}`, data);
export const deleteSupplier = (id) => API.delete(`/billing/suppliers/${id}`);


// Reports
export const getDashboardStats = () => API.get('/billing/reports/dashboard'); // Now using /billing/reports
export const getSalesReport = (params) => API.get('/billing/reports/sales', { params });
export const getProductSalesReport = (params) => API.get('/billing/reports/products', { params });
export const getInventoryReport = () => API.get('/billing/reports/inventory');
export const getDaySalesReport = (date) => API.get('/billing/reports/daily', { params: { date } });


// Settings
export const getSettings = () => API.get('/billing/settings');
export const updateSettings = (data) => API.put('/billing/settings', data);
export const uploadLogo = (file) => {
    const formData = new FormData();
    formData.append('logo', file);
    return API.post('/billing/settings/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};
