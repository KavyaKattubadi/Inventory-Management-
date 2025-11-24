import React, { useState, useEffect, useCallback } from 'react';
import api from './api';
import ProductRow from './components/ProductRow';
import HistorySidebar from './components/HistorySidebar';
import HeaderControls from './components/HeaderControls';

const App = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [categories, setCategories] = useState([]);
    const [showSidebar, setShowSidebar] = useState(false);

    const fetchProducts = useCallback(async (query = '', category = '') => {
        setLoading(true);
        try {
            let url = `/products`;
            if (query) {
                url = `/products/search?name=${query}`;
            } else if (category && category !== 'All') {
                url = `/products?category=${category}`;
            }

            const response = await api.get(url);
            const data = response.data;
            setProducts(data);

            const uniqueCategories = [...new Set(data.map(p => p.category).filter(Boolean))].sort();
            setCategories(['All', ...uniqueCategories]);

        } catch (error) {
            console.error('Error fetching products:', error);
            alert('Failed to fetch products.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchProducts(searchTerm, selectedCategory);
        }, 300);

        return () => clearTimeout(delaySearch);
    }, [searchTerm, selectedCategory, fetchProducts]);

    const handleUpdateProduct = (updatedProduct) => {
        setProducts(prev => 
            prev.map(p => (p.id === updatedProduct.id ? updatedProduct : p))
        );
    };

    const handleDeleteProduct = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                setProducts(prev => prev.filter(p => p.id !== id));
                alert('Product deleted successfully.');
            } catch (error) {
                console.error('Deletion failed:', error);
                alert('Failed to delete product.');
            }
        }
    };

    const handleRowClick = (product) => {
        setSelectedProduct(product);
        setShowSidebar(true);
    };

    return (
        <div className="min-h-screen bg-gray-100 p-8">
            <h1 className="text-3xl font-bold mb-6">📦 Inventory Management</h1>

            <HeaderControls 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                categories={categories}
                refreshProducts={() => fetchProducts('', selectedCategory)}
            />

            <div className="bg-white shadow-md rounded-lg overflow-hidden mt-4">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Image', 'Name', 'Unit', 'Category', 'Brand', 'Stock', 'Status', 'Actions'].map(header => (
                                <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr><td colSpan="8" className="text-center py-4">Loading products...</td></tr>
                        ) : products.length === 0 ? (
                            <tr><td colSpan="8" className="text-center py-4">No products found.</td></tr>
                        ) : (
                            products.map(product => (
                                <ProductRow
                                    key={product.id}
                                    product={product}
                                    onUpdate={handleUpdateProduct}
                                    onDelete={handleDeleteProduct}
                                    onViewHistory={handleRowClick}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <HistorySidebar
                product={selectedProduct}
                show={showSidebar}
                onClose={() => setShowSidebar(false)}
            />
        </div>
    );
};

export default App;