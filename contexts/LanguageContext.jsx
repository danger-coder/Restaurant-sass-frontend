'use client';
import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    appName: 'Restaurant Manager',
    dashboard: 'Dashboard',
    inventory: 'Inventory',
    suppliers: 'Suppliers & Udhaaro',
    expenses: 'Expenses',
    staff: 'Staff',
    deliveries: 'Deliveries',
    logout: 'Logout',
    // Dashboard
    todayExpenses: "Today's Expenses",
    monthExpenses: "This Month's Expenses",
    totalUdhaaro: 'Total Udhaaro',
    lowStockAlerts: 'Low Stock Alerts',
    pendingDeliveries: 'Pending Deliveries',
    staffCount: 'Total Staff',
    // Common actions
    add: 'Add',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    view: 'View',
    export: 'Export CSV',
    // Fields
    name: 'Name',
    phone: 'Phone',
    address: 'Address',
    date: 'Date',
    amount: 'Amount (NPR)',
    note: 'Note',
    notes: 'Notes',
    status: 'Status',
    actions: 'Actions',
    // Inventory
    itemName: 'Item Name',
    unit: 'Unit',
    quantity: 'Quantity',
    lowStockThreshold: 'Low Stock Alert At',
    pricePerUnit: 'Price per Unit (NPR)',
    category: 'Category',
    lowStock: 'Low Stock',
    // Supplier / Udhaaro
    supplier: 'Supplier',
    totalPurchased: 'Total Purchased',
    totalPaid: 'Total Paid',
    outstanding: 'Outstanding (Udhaaro)',
    purchase: 'Purchase',
    payment: 'Payment',
    addPurchase: 'Add Purchase',
    recordPayment: 'Record Payment',
    transactionHistory: 'Transaction History',
    // Staff
    role: 'Role',
    salary: 'Monthly Salary (NPR)',
    attendance: 'Attendance',
    present: 'Present',
    absent: 'Absent',
    halfDay: 'Half Day',
    markAttendance: 'Mark Attendance',
    monthlySalary: 'Salary This Month',
    // Delivery
    itemDelivered: 'Item',
    pending: 'Pending',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    markDelivered: 'Mark Delivered',
    // Expense categories
    electricity: 'Electricity',
    gas: 'Gas/Fuel',
    rent: 'Rent',
    marketing: 'Marketing',
    supplies: 'Supplies',
    maintenance: 'Maintenance',
    other: 'Other',
  },
  ne: {
    appName: 'रेस्टुरेन्ट व्यवस्थापक',
    dashboard: 'ड्यासबोर्ड',
    inventory: 'सामान',
    suppliers: 'आपूर्तिकर्ता र उधारो',
    expenses: 'खर्च',
    staff: 'कर्मचारी',
    deliveries: 'डेलिभरी',
    logout: 'लगआउट',
    // Dashboard
    todayExpenses: 'आजको खर्च',
    monthExpenses: 'यो महिनाको खर्च',
    totalUdhaaro: 'कुल उधारो',
    lowStockAlerts: 'कम स्टक',
    pendingDeliveries: 'पेन्डिङ डेलिभरी',
    staffCount: 'कुल कर्मचारी',
    // Common actions
    add: 'थप्नुहोस्',
    edit: 'सम्पादन',
    delete: 'मेट्नुहोस्',
    save: 'सुरक्षित गर्नुहोस्',
    cancel: 'रद्द',
    view: 'हेर्नुहोस्',
    export: 'CSV निकाल्नुहोस्',
    // Fields
    name: 'नाम',
    phone: 'फोन',
    address: 'ठेगाना',
    date: 'मिति',
    amount: 'रकम (रू.)',
    note: 'टिप्पणी',
    notes: 'नोट',
    status: 'स्थिति',
    actions: 'कार्यहरू',
    // Inventory
    itemName: 'सामानको नाम',
    unit: 'एकाइ',
    quantity: 'मात्रा',
    lowStockThreshold: 'कम स्टक सूचना',
    pricePerUnit: 'मूल्य/एकाइ (रू.)',
    category: 'श्रेणी',
    lowStock: 'कम स्टक',
    // Supplier
    supplier: 'आपूर्तिकर्ता',
    totalPurchased: 'कुल खरिद',
    totalPaid: 'कुल भुक्तानी',
    outstanding: 'बाँकी (उधारो)',
    purchase: 'खरिद',
    payment: 'भुक्तानी',
    addPurchase: 'खरिद थप्नुहोस्',
    recordPayment: 'भुक्तानी रेकर्ड गर्नुहोस्',
    transactionHistory: 'कारोबार इतिहास',
    // Staff
    role: 'पद',
    salary: 'मासिक तलब (रू.)',
    attendance: 'उपस्थिति',
    present: 'उपस्थित',
    absent: 'अनुपस्थित',
    halfDay: 'आधा दिन',
    markAttendance: 'उपस्थिति चिन्ह लगाउनुहोस्',
    monthlySalary: 'यो महिनाको तलब',
    // Delivery
    itemDelivered: 'सामान',
    pending: 'पेन्डिङ',
    delivered: 'डेलिभर भयो',
    cancelled: 'रद्द',
    markDelivered: 'डेलिभर भएको चिन्ह लगाउनुहोस्',
    // Expense categories
    electricity: 'बिजुली',
    gas: 'ग्यास/इन्धन',
    rent: 'भाडा',
    marketing: 'मार्केटिङ',
    supplies: 'सामग्री',
    maintenance: 'मर्मत',
    other: 'अन्य',
  },
};

const LanguageContext = createContext({
  lang: 'en',
  t: translations.en,
  toggleLang: () => {},
});

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const toggleLang = () => setLang((l) => (l === 'en' ? 'ne' : 'en'));

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang], toggleLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
