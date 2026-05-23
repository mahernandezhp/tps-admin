'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Bell, Grid, HelpCircle, Plus, Search, Settings, User, AlertTriangle, RefreshCw } from 'lucide-react';

export function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => setIsOffline(false);

    window.addEventListener('backend-offline', handleOffline);
    // Optional: if you implement a ping, you could dispatch 'backend-online'
    return () => window.removeEventListener('backend-offline', handleOffline);
  }, []);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  return (
    <>
      {/* Top Header - Utility Bar */}
      <header className="bg-white border-b border-gray-200 h-12 flex items-center justify-between px-4 z-30 relative">
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
             {/* Removed Grid and Sandbox per user request to keep it clean */}
          </div>
        </div>

        <div className="flex-1 max-w-2xl px-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input 
              type="text" 
              placeholder="Search..." 
              className="block w-full pl-10 pr-3 py-1.5 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button className="text-gray-500 hover:text-blue-600 p-1"><Plus className="w-5 h-5" /></button>
          <button className="text-gray-500 hover:text-blue-600 p-1"><Settings className="w-5 h-5" /></button>
          <button className="text-gray-500 hover:text-blue-600 p-1"><HelpCircle className="w-5 h-5" /></button>
          <button className="text-gray-500 hover:text-blue-600 p-1"><Bell className="w-5 h-5" /></button>
          
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200 ml-2 overflow-hidden cursor-pointer outline-none ring-offset-1 focus-visible:ring-2 focus-visible:ring-blue-500">
                <User className="w-5 h-5 text-blue-500" />
              </button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content className="min-w-[220px] bg-white rounded-md p-1 shadow-[0px_10px_38px_-10px_rgba(22,_23,_24,_0.35),_0px_10px_20px_-15px_rgba(22,_23,_24,_0.2)] z-50 border border-gray-200" sideOffset={5}>
                <DropdownMenu.Item className="text-[13px] leading-none text-gray-700 rounded-[3px] flex items-center h-[25px] px-[5px] relative pl-[25px] select-none outline-none hover:bg-blue-500 hover:text-white">
                  Mi Perfil
                </DropdownMenu.Item>
                <DropdownMenu.Item className="text-[13px] leading-none text-gray-700 rounded-[3px] flex items-center h-[25px] px-[5px] relative pl-[25px] select-none outline-none hover:bg-blue-500 hover:text-white">
                  Ajustes
                </DropdownMenu.Item>
                <DropdownMenu.Separator className="h-[1px] bg-gray-200 m-[5px]" />
                <DropdownMenu.Item className="text-[13px] font-medium leading-none text-red-600 rounded-[3px] flex items-center h-[25px] px-[5px] relative pl-[25px] select-none outline-none hover:bg-red-500 hover:text-white cursor-pointer">
                  Cerrar Sesión
                </DropdownMenu.Item>
                <DropdownMenu.Arrow className="fill-white" />
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

        </div>
      </header>

      {/* Main Navigation Bar */}
      <nav className="bg-white border-b border-gray-300 shadow-sm z-20 relative">
        <div className="flex px-4 h-14 items-center">
          {/* App Logo/Name */}
          <div className="flex items-center mr-8">
            <Grid className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-lg font-bold text-[#181818]">Sales</span>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-1 h-full pt-2">
            <Link 
              href="/" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname === '/' ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Dashboard
            </Link>

            <DropdownMenu.Root>
              <div className={`flex items-center h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/products') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}>
                <Link href="/products" className="px-4 h-full flex items-center">
                  Products
                </Link>
                <DropdownMenu.Trigger asChild>
                  <button className="px-2 h-full flex items-center border-l border-transparent hover:border-gray-200 outline-none">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                </DropdownMenu.Trigger>
              </div>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="min-w-[150px] bg-white rounded shadow-lg border border-gray-200 p-1 z-50" sideOffset={2} align="start">
                  <DropdownMenu.Item className="text-[13px] py-1.5 px-3 outline-none hover:bg-gray-100 cursor-pointer rounded">Nuevo Producto</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <DropdownMenu.Root>
              <div className={`flex items-center h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/categories') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}>
                <Link href="/categories" className="px-4 h-full flex items-center">
                  Categories
                </Link>
                <DropdownMenu.Trigger asChild>
                  <button className="px-2 h-full flex items-center border-l border-transparent hover:border-gray-200 outline-none">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                </DropdownMenu.Trigger>
              </div>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="min-w-[150px] bg-white rounded shadow-lg border border-gray-200 p-1 z-50" sideOffset={2} align="start">
                  <DropdownMenu.Item className="text-[13px] py-1.5 px-3 outline-none hover:bg-gray-100 cursor-pointer rounded">Nueva Categoría</DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>

            <Link 
              href="/orders" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/orders') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Orders
            </Link>

            <Link 
              href="/users" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/users') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Users
            </Link>

            <Link 
              href="/testimonials" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/testimonials') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Testimonials
            </Link>

            <Link 
              href="/brands" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/brands') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Brands
            </Link>

            <Link 
              href="/coupons" 
              className={`flex items-center px-4 h-full border-b-[3px] font-medium text-[13px] ${pathname?.startsWith('/coupons') ? 'border-[#0176D3] text-[#0176D3]' : 'border-transparent text-[#181818] hover:text-[#0176D3] hover:bg-gray-50'}`}
            >
              Coupons
            </Link>
          </div>
        </div>
      </nav>

      {/* Workspace Content */}
      <main className="flex-1 w-full mx-auto p-4 z-10 relative">
        {isOffline && (
          <div className="mb-4 bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm flex items-start justify-between animate-in fade-in slide-in-from-top-2">
            <div className="flex items-start">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-red-800">Servidor Backend Desconectado</h3>
                <p className="text-sm text-red-700 mt-1">
                  El panel no pudo conectarse con la API ({process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/apis'}). Asegúrate de ejecutar <code className="bg-red-100 px-1 py-0.5 rounded text-red-900 font-mono text-xs">php artisan serve</code> en tu proyecto Laravel.
                </p>
              </div>
            </div>
            <button 
              onClick={() => window.location.reload()} 
              className="flex items-center text-xs font-medium bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1.5 rounded transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Reintentar
            </button>
          </div>
        )}
        <div className="h-full">
          {children}
        </div>
      </main>
    </>
  );
}
