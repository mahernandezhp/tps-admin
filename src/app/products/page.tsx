'use client';
import { apiFetch } from '@/lib/api';

import { useEffect, useState, useMemo } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, RefreshCw, Edit, Trash, Grid } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Pagination } from '@/components/Pagination';

const ProductModal = dynamic(() => import('@/components/modals/ProductModal'), { ssr: false });

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Search State
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const itemsPerPage = 10;
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const fetchData = () => {
    setLoading(true);
    apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/products`)
      .then(res => res.json())
      .then(data => {
        const extracted = Array.isArray(data) ? data : (data.data || []);
        setProducts(extracted);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
      
    // Fetch categories for the form
    apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/products/create`)
      .then(res => res.json())
      .then(data => setCategories(data.categories || []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openNewModal = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEditModal = (product: any) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este producto?')) return;
    
    try {
      const res = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/products/${id}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('Error al eliminar producto');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filter and Paginate
  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const lowerQuery = searchQuery.toLowerCase();
    return products.filter(p => 
      (p.name && p.name.toLowerCase().includes(lowerQuery)) ||
      (p.sku && p.sku.toLowerCase().includes(lowerQuery))
    );
  }, [products, searchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="bg-white rounded border border-gray-300 shadow-sm flex flex-col h-full min-h-[500px]">
      {/* Page Header Area */}
      <div className="p-4 border-b border-gray-200 flex justify-between items-start">
        <div className="flex items-center">
          <div className="h-10 w-10 bg-[#f48b94] rounded flex items-center justify-center mr-3 shadow-sm">
            <Grid className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-[#181818] font-semibold mb-0.5">Products</p>
            <div className="flex items-center cursor-pointer">
              <h1 className="text-xl font-bold text-[#181818] hover:underline">All Products</h1>
              <ChevronDown className="w-4 h-4 ml-1 text-gray-700" />
            </div>
            <p className="text-[11px] text-gray-500 mt-1">{filteredProducts.length} items • Updated just now</p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <div className="relative mr-2">
            <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
              <SearchIcon className="h-3 w-3 text-gray-400" />
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search this list..." 
              className="block w-48 pl-8 pr-3 py-1 border border-gray-300 rounded text-xs leading-5 bg-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          
          <button onClick={openNewModal} className="border border-gray-300 bg-white hover:bg-gray-50 text-[#0176D3] font-medium text-xs px-3 py-1 rounded">
            New
          </button>
          <div className="border-l border-gray-300 mx-1 h-6"></div>
          
          <button onClick={fetchData} className="border border-gray-300 bg-white hover:bg-gray-50 text-gray-500 px-2 py-1 rounded">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Datatable */}
      <div className="flex-1 overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-[#fafaf9]">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-10"></th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <div className="flex items-center cursor-pointer">Product Name <ChevronDown className="w-3 h-3 ml-1" /></div>
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">SKU</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
              <th className="px-4 py-2 text-right w-10"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading && products.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">Loading data...</td></tr>
            ) : paginatedProducts.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">No products found.</td></tr>
            ) : (
              paginatedProducts.map((product, idx) => (
                <tr key={product.id} className="hover:bg-[#f3f2f2] group cursor-pointer text-[13px] border-b border-gray-200">
                  <td className="px-4 py-2 text-gray-400 text-xs w-10">{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                  <td className="px-4 py-2 font-medium text-[#0176D3] group-hover:underline uppercase truncate max-w-[300px] cursor-pointer" onClick={() => openEditModal(product)}>
                    {product.name}
                  </td>
                  <td className="px-4 py-2 text-gray-700">{product.sku || '-'}</td>
                  <td className="px-4 py-2 text-gray-700">${Number(product.price).toFixed(2)}</td>
                  <td className="px-4 py-2 text-gray-700">{product.stock_quantity}</td>
                  <td className="px-4 py-2 text-right">
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger asChild>
                        <button className="text-gray-400 hover:text-gray-700 outline-none">
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Portal>
                        <DropdownMenu.Content className="min-w-[120px] bg-white rounded shadow-lg border border-gray-200 p-1 z-50">
                          <DropdownMenu.Item onClick={() => openEditModal(product)} className="text-[13px] py-1.5 px-3 hover:bg-gray-100 cursor-pointer rounded flex items-center outline-none">
                            <Edit className="w-3 h-3 mr-2" /> Edit
                          </DropdownMenu.Item>
                          <DropdownMenu.Item onClick={() => handleDelete(product.id)} className="text-[13px] py-1.5 px-3 hover:bg-red-50 text-red-600 cursor-pointer rounded flex items-center outline-none">
                            <Trash className="w-3 h-3 mr-2" /> Delete
                          </DropdownMenu.Item>
                        </DropdownMenu.Content>
                      </DropdownMenu.Portal>
                    </DropdownMenu.Root>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination 
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        itemsPerPage={itemsPerPage}
        totalItems={filteredProducts.length}
      />

      {isModalOpen && (
        <ProductModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          product={editingProduct}
          categories={categories}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
}

function SearchIcon(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
  );
}
