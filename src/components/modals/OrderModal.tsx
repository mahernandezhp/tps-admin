'use client';
import { apiFetch } from '@/lib/api';

import { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any | null;
  onSuccess: (updatedOrder: any) => void;
}

export default function OrderModal({ isOpen, onClose, order, onSuccess }: OrderModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStatusUpdate = async (id: number, newStatus: string) => {
    try {
      setIsSubmitting(true);
      const res = await apiFetch(`${process.env.NEXT_PUBLIC_API_URL}/backoffice/orders/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        onSuccess({ ...order, status: newStatus });
      } else {
        alert('Error updating status');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 sm:rounded-lg max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-start border-b border-gray-200 pb-4">
            <div>
              <Dialog.Title className="text-lg font-semibold text-[#181818]">
                Order {order?.reference}
              </Dialog.Title>
              <p className="text-sm text-gray-500">Placed on {order ? new Date(order.created_at).toLocaleString() : ''}</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium">Status:</span>
              <select 
                value={order?.status || ''} 
                onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                disabled={isSubmitting}
                className="h-8 rounded-md border border-gray-300 bg-transparent px-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          
          {order && (
            <div className="grid grid-cols-2 gap-6 py-4">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Customer Info</h3>
                <div className="bg-gray-50 p-3 rounded border border-gray-200 text-sm">
                  <p><span className="text-gray-500">Name:</span> {order.user?.name || 'Guest'}</p>
                  <p><span className="text-gray-500">Email:</span> {order.user?.email || '-'}</p>
                  <p><span className="text-gray-500">Payment:</span> {order.payment_method || 'N/A'}</p>
                </div>
              </div>

              <div className="col-span-2">
                <h3 className="font-semibold text-gray-800 mb-2">Order Items</h3>
                <div className="border border-gray-200 rounded overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {order.items?.map((item: any) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-gray-800">{item.product_name}</td>
                          <td className="px-4 py-2 text-gray-600">${Number(item.unit_price).toFixed(2)}</td>
                          <td className="px-4 py-2 text-gray-600">{item.quantity}</td>
                          <td className="px-4 py-2 text-gray-800 text-right font-medium">${Number(item.total).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <td colSpan={3} className="px-4 py-3 text-right font-semibold text-gray-700">Total Order Amount:</td>
                        <td className="px-4 py-3 text-right font-bold text-lg text-gray-900">${Number(order.total_amount).toFixed(2)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          <Dialog.Close asChild>
            <button onClick={onClose} className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
