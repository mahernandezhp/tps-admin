'use client';
import { apiFetch } from '@/lib/api';

import { useEffect, useState, useMemo } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ChevronDown, RefreshCw, Edit, Trash, MessageSquare } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Pagination } from '@/components/Pagination';

const TestimonialModal = dynamic(() => import('@/components/modals/TestimonialModal'), { ssr: false });

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination & Search State
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const itemsPerPage = 10;
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const fetchData = () => {
    setLoading(true);
    apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/testimonials`)
      .then(res => res.json())
      .then(data => {
        const extracted = Array.isArray(data) ? data : (data.data || []);
        setTestimonials(extracted);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openNewModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item: any) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este testimonio?')) return;
    
    try {
      const res = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/testimonials/${id}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        fetchData();
      } else {
        alert('Error al eliminar');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filter and Paginate
  const filteredTestimonials = useMemo(() => {
    if (!searchQuery) return testimonials;
    const lowerQuery = searchQuery.toLowerCase();
    return testimonials.filter(t => 
      (t.submitter_name && t.submitter_name.toLowerCase().includes(lowerQuery)) ||
      (t.title && t.title.toLowerCase().includes(lowerQuery)) ||
      (t.message && t.message.toLowerCase().includes(lowerQuery))
    );
  }, [testimonials, searchQuery]);

  const totalPages = Math.ceil(filteredTestimonials.length / itemsPerPage);
  const paginatedTestimonials = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredTestimonials.slice(start, start + itemsPerPage);
  }, [filteredTestimonials, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  return (
    <div className="bg-white rounded border border-gray-300 shadow-sm flex flex-col h-full min-h-[500px]">
      <div className="p-4 border-b border-gray-200 flex justify-between items-start">
        <div className="flex items-center">
          <div className="h-10 w-10 bg-[#7B61FF] rounded flex items-center justify-center mr-3 shadow-sm">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-[#181818] font-semibold mb-0.5">Testimonials</p>
            <div className="flex items-center cursor-pointer">
              <h1 className="text-xl font-bold text-[#181818] hover:underline">All Testimonials</h1>
              <ChevronDown className="w-4 h-4 ml-1 text-gray-700" />
            </div>
            <p className="text-[11px] text-gray-500 mt-1">{filteredTestimonials.length} items • Updated just now</p>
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

      <div className="flex-1 overflow-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-[#fafaf9]">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider w-10"></th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Submitter Name</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Title / Location</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Message</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-2 text-right w-10"></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {loading && testimonials.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">Loading data...</td></tr>
            ) : paginatedTestimonials.length === 0 ? (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-500">No testimonials found.</td></tr>
            ) : (
              paginatedTestimonials.map((item, idx) => (
                <tr key={item.id} className="hover:bg-[#f3f2f2] group cursor-pointer text-[13px] border-b border-gray-200">
                  <td className="px-4 py-2 text-gray-400 text-xs w-10">{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                  <td className="px-4 py-2 font-medium text-[#0176D3] group-hover:underline truncate max-w-[150px]">
                    {item.submitter_name}
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    <div>{item.title}</div>
                    <div className="text-xs text-gray-400">{item.from_location}</div>
                  </td>
                  <td className="px-4 py-2 text-gray-700 truncate max-w-[300px]">{item.message}</td>
                  <td className="px-4 py-2">
                    {item.is_active ? (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Active</span>
                    ) : (
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Inactive</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <DropdownMenu.Root>
                      <DropdownMenu.Trigger asChild>
                        <button className="text-gray-400 hover:text-gray-700 outline-none">
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </DropdownMenu.Trigger>
                      <DropdownMenu.Portal>
                        <DropdownMenu.Content className="min-w-[120px] bg-white rounded shadow-lg border border-gray-200 p-1 z-50">
                          <DropdownMenu.Item onClick={() => openEditModal(item)} className="text-[13px] py-1.5 px-3 hover:bg-gray-100 cursor-pointer rounded flex items-center outline-none">
                            <Edit className="w-3 h-3 mr-2" /> Edit
                          </DropdownMenu.Item>
                          <DropdownMenu.Item onClick={() => handleDelete(item.id)} className="text-[13px] py-1.5 px-3 hover:bg-red-50 text-red-600 cursor-pointer rounded flex items-center outline-none">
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
        totalItems={filteredTestimonials.length}
      />

      {isModalOpen && (
        <TestimonialModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          testimonial={editingItem}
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
