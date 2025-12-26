import React, { useState, useEffect } from 'react';
import { getCurrentUser } from '../../api/authservices/authservice';
import { getSettings, updateSettings, uploadLogo } from '../../api/billing';
import {
    User, Building2, MapPin, Phone, Mail, FileText,
    Save, Camera, Shield, Edit2, Globe, Building
} from 'lucide-react';
import toast from 'react-hot-toast';

const PharmacyProfile = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [user, setUser] = useState(null);
    const [isEditingUser, setIsEditingUser] = useState(false);
    const [userData, setUserData] = useState({
        name: '',
        email: '',
        mobile: ''
    });
    const [businessData, setBusinessData] = useState({
        businessName: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        phone: '',
        email: '',
        gstin: '',
        logoUrl: '',
        invoicePrefix: 'INV',
        invoiceTerms: '',
        currencySymbol: '₹'
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [userRes, settingsRes] = await Promise.all([
                    getCurrentUser(),
                    getSettings()
                ]);
                const userObj = userRes.data || userRes; // Handle different response formats
                setUser(userObj);
                setUserData({
                    name: userObj.name || '',
                    email: userObj.email || '',
                    mobile: userObj.mobile || ''
                });

                if (settingsRes.data?.data) {
                    setBusinessData(settingsRes.data.data);
                } else if (settingsRes.data) {
                    setBusinessData(settingsRes.data);
                }
            } catch (error) {
                console.error('Failed to fetch profile data:', error);
                toast.error('Failed to load profile details');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleUserChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));
    };

    const handleUserSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await updateProfile(userData);
            setUser(res.user || res.data);
            setIsEditingUser(false);
            toast.success('Account information updated successfully');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to update account information');
        } finally {
            setSaving(false);
        }
    };

    const handleBusinessChange = (e) => {
        const { name, value } = e.target;
        setBusinessData(prev => ({ ...prev, [name]: value }));
    };

    const handleBusinessSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateSettings(businessData);
            toast.success('Business settings updated successfully');
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Failed to update business settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[var(--bg-color)]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[var(--bg-color)] p-4 md:p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[var(--text-color)] mb-2">Pharmacy Profile</h1>
                    <p className="text-[var(--secondary-color)]">Manage your account and pharmacy business information.</p>
                </div>

                {/* User Profile Section */}
                <section className="bg-[var(--card-bg)] rounded-2xl border border-[var(--border-color)] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-color)] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <User className="text-blue-500" size={20} />
                            <h2 className="text-lg font-bold text-[var(--text-color)]">Account Information</h2>
                        </div>
                        {!isEditingUser && (
                            <button
                                onClick={() => setIsEditingUser(true)}
                                className="text-blue-500 hover:text-blue-600 font-bold text-sm flex items-center gap-1"
                            >
                                <Edit2 size={16} /> Edit
                            </button>
                        )}
                    </div>
                    <div className="p-6">
                        {isEditingUser ? (
                            <form onSubmit={handleUserSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-[var(--text-color)]">Full Name</label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={userData.name}
                                            onChange={handleUserChange}
                                            className="profile-input"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-[var(--text-color)]">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={userData.email}
                                            onChange={handleUserChange}
                                            className="profile-input"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-[var(--text-color)]">Mobile Number</label>
                                        <input
                                            type="text"
                                            name="mobile"
                                            value={userData.mobile}
                                            onChange={handleUserChange}
                                            className="profile-input"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditingUser(false)}
                                        className="px-4 py-2 text-[var(--secondary-color)] font-bold hover:text-[var(--text-color)]"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {saving ? 'Saving...' : 'Update Account'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="flex flex-col md:flex-row items-center gap-8">
                                <div className="relative group">
                                    <div className="w-24 h-24 rounded-full bg-blue-500/10 flex items-center justify-center text-3xl font-bold text-blue-500 border-2 border-blue-500/20">
                                        {user?.name?.charAt(0) || 'P'}
                                    </div>
                                    {/* <button className="absolute bottom-0 right-0 p-1.5 bg-blue-600 rounded-full text-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Camera size={14} />
                                    </button> */}
                                </div>
                                <div className="flex-1 text-center md:text-left grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-medium text-[var(--secondary-color)] uppercase mb-1">Full Name</p>
                                        <p className="font-semibold text-[var(--text-color)]">{user?.name || 'Pharmacy Manager'}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-[var(--secondary-color)] uppercase mb-1">Email Address</p>
                                        <p className="font-semibold text-[var(--text-color)]">{user?.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-[var(--secondary-color)] uppercase mb-1">User Role</p>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20 text-xs font-bold uppercase">
                                            {user?.role || 'Pharmacymanager'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-center md:justify-start">
                                        <button className="text-blue-500 text-sm font-bold flex items-center gap-1 hover:underline">
                                            <Shield size={14} /> Change Password
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* Business Profile Section */}
                <section className="bg-[var(--card-bg)] rounded-2xl border border-[var(--border-color)] overflow-hidden shadow-sm">
                    <div className="px-6 py-4 border-b border-[var(--border-color)] bg-[var(--bg-color)] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Building2 className="text-emerald-500" size={20} />
                            <h2 className="text-lg font-bold text-[var(--text-color)]">Pharmacy Details</h2>
                        </div>
                    </div>

                    <form onSubmit={handleBusinessSubmit} className="p-6 space-y-8">
                        {/* Business Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">Pharmacy Name</label>
                                <div className="relative">
                                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary-color)]" size={18} />
                                    <input
                                        type="text"
                                        name="businessName"
                                        value={businessData.businessName}
                                        onChange={handleBusinessChange}
                                        className="profile-input pl-10"
                                        placeholder="Enter pharmacy name"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">Tax/GST Number</label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary-color)]" size={18} />
                                    <input
                                        type="text"
                                        name="gstin"
                                        value={businessData.gstin}
                                        onChange={handleBusinessChange}
                                        className="profile-input pl-10 uppercase"
                                        placeholder="GSTIN Number"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary-color)]" size={18} />
                                    <input
                                        type="email"
                                        name="email"
                                        value={businessData.email}
                                        onChange={handleBusinessChange}
                                        className="profile-input pl-10"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">Phone Number</label>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--secondary-color)]" size={18} />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={businessData.phone}
                                        onChange={handleBusinessChange}
                                        className="profile-input pl-10"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-[var(--text-color)]">Address</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-4 text-[var(--secondary-color)]" size={18} />
                                <textarea
                                    name="address"
                                    value={businessData.address}
                                    onChange={handleBusinessChange}
                                    className="profile-input pl-10 min-h-[100px] py-3"
                                    placeholder="Full street address"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">City</label>
                                <input
                                    type="text"
                                    name="city"
                                    value={businessData.city}
                                    onChange={handleBusinessChange}
                                    className="profile-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">State</label>
                                <input
                                    type="text"
                                    name="state"
                                    value={businessData.state}
                                    onChange={handleBusinessChange}
                                    className="profile-input"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-[var(--text-color)]">Pincode</label>
                                <input
                                    type="text"
                                    name="pincode"
                                    value={businessData.pincode}
                                    onChange={handleBusinessChange}
                                    className="profile-input"
                                />
                            </div>
                        </div>

                        <div className="border-t border-[var(--border-color)] pt-8">
                            <h3 className="text-lg font-bold text-[var(--text-color)] mb-4">Invoice Configuration</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-[var(--text-color)]">Invoice Prefix</label>
                                    <input
                                        type="text"
                                        name="invoicePrefix"
                                        value={businessData.invoicePrefix}
                                        onChange={handleBusinessChange}
                                        className="profile-input"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-[var(--text-color)]">Currency Symbol</label>
                                    <input
                                        type="text"
                                        name="currencySymbol"
                                        value={businessData.currencySymbol}
                                        onChange={handleBusinessChange}
                                        className="profile-input"
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-sm font-bold text-[var(--text-color)]">Invoice Terms & Conditions</label>
                                    <textarea
                                        name="invoiceTerms"
                                        value={businessData.invoiceTerms}
                                        onChange={handleBusinessChange}
                                        className="profile-input min-h-[100px] py-3"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-6">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg active:scale-95 disabled:opacity-50"
                            >
                                {saving ? <span className="animate-spin h-5 w-5 border-2 border-white/20 border-t-white rounded-full" /> : <Save size={20} />}
                                Save Profile Changes
                            </button>
                        </div>
                    </form>
                </section>
            </div>

            <style jsx>{`
                .profile-input {
                    width: 100%;
                    background-color: var(--bg-color);
                    border: 1px solid var(--border-color);
                    border-radius: 0.75rem;
                    padding: 0.625rem 1rem;
                    color: var(--text-color);
                    font-weight: 500;
                    transition: all 0.2s;
                }
                .profile-input:focus {
                    outline: none;
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
                }
            `}</style>
        </div>
    );
};

export default PharmacyProfile;
