'use client';

import { useState } from 'react';
import { Search, Package, Truck, CheckCircle, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';
import ProductGrid from '@/components/ProductGrid';

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  totalAmount: string;
  status: string;
  trackingNumber: string | null;
  paymentStatus: string;
  createdAt: string;
  items: Array<{
    id: number;
    productName: string;
    quantity: number;
    price: string;
  }>;
}

const statusConfig = {
  pending: { icon: Clock, color: 'amber', label: 'Processing' },
  confirmed: { icon: Package, color: 'blue', label: 'Confirmed' },
  shipped: { icon: Truck, color: 'purple', label: 'Shipped' },
  delivered: { icon: CheckCircle, color: 'emerald', label: 'Delivered' },
};

export default function CheckOrderPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setIsLoading(true);
    setSearchAttempted(true);

    try {
      const response = await fetch(`/api/orders/search?q=${encodeURIComponent(searchTerm)}`);
      const data = await response.json();

      if (response.ok) {
        setOrder(data.order);
      } else {
        setOrder(null);
        toast.error(data.message || 'Order not found');
      }
    } catch (error) {
      toast.error('An error occurred while searching for the order');
      setOrder(null);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusProgress = (currentStatus: string) => {
    const statuses = ['pending', 'confirmed', 'shipped', 'delivered'];
    return statuses.indexOf(currentStatus) + 1;
  };

  const StatusIcon = ({ status }: { status: string }) => {
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return <Icon className="w-5 h-5" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 py-12 mt-16 ">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-6 shadow-lg">
            <Search className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
            Track Your Order
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Enter your order details to get real-time updates on your delivery
          </p>
        </div>

        {/* Search Form */}
        <div className="max-w-2xl mx-auto mb-16">
          <form onSubmit={handleSearch} className="relative">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Order number, email, or phone number"
                className="w-full px-6 py-4 text-lg bg-white border-2 border-slate-200 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-200 outline-none shadow-sm"
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="absolute right-2 top-2 bottom-2 px-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold transition-all duration-200 hover:from-blue-700 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Search className="w-5 h-5" />
                )}
                <span className="hidden sm:inline">{isLoading ? 'Searching...' : 'Search'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Order Results */}
        {order && (
          <div className="max-w-4xl mx-auto mb-20">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
              {/* Order Header */}
              <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-8 py-6 border-b border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-1">Order #{order.orderNumber}</h2>
                    <p className="text-slate-600">
                      Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { 
                        year: 'numeric', month: 'long', day: 'numeric' 
                      })}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold bg-${statusConfig[order.status as keyof typeof statusConfig].color}-100 text-${statusConfig[order.status as keyof typeof statusConfig].color}-700`}>
                      <StatusIcon status={order.status} />
                      <span>{statusConfig[order.status as keyof typeof statusConfig].label}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="px-8 py-8 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Order Progress</h3>
                <div className="flex items-center justify-between">
                  {Object.entries(statusConfig).map(([status, config], index) => {
                    const Icon = config.icon;
                    const isActive = getStatusProgress(order.status) > index;
                    const isCurrent = order.status === status;
                    
                    return (
                      <div key={status} className="flex flex-col items-center flex-1">
                        <div className={`
                          flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300
                          ${isCurrent 
                            ? `bg-${config.color}-600 text-white shadow-lg ring-4 ring-${config.color}-200` 
                            : isActive 
                              ? `bg-${config.color}-600 text-white` 
                              : 'bg-slate-200 text-slate-400'
                          }
                        `}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className={`mt-3 text-sm font-medium ${
                          isCurrent ? `text-${config.color}-700` : isActive ? 'text-slate-700' : 'text-slate-400'
                        }`}>
                          {config.label}
                        </span>
                        {index < Object.keys(statusConfig).length - 1 && (
                          <div className={`absolute h-0.5 w-full top-6 left-6 ${
                            isActive ? `bg-${config.color}-600` : 'bg-slate-200'
                          } -z-10`} style={{ width: 'calc(100% - 3rem)' }} />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Details */}
              <div className="px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Order Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900">Order Details</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Total Amount</span>
                        <span className="font-semibold text-slate-900">RM {parseFloat(order.totalAmount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Payment Status</span>
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          order.paymentStatus === 'completed' ? 'bg-emerald-100 text-emerald-700' : 
                          order.paymentStatus === 'pending' ? 'bg-amber-100 text-amber-700' : 
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                      {order.trackingNumber && (
                        <div className="flex justify-between">
                          <span className="text-slate-600">Tracking</span>
                          <span className="font-mono text-slate-900">{order.trackingNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900">Customer Info</h3>
                    <div className="space-y-3 text-sm">
                      <div>
                        <span className="text-slate-600 block">Name</span>
                        <span className="text-slate-900 font-medium">{order.customerName}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block">Email</span>
                        <span className="text-slate-900">{order.customerEmail}</span>
                      </div>
                      <div>
                        <span className="text-slate-600 block">Phone</span>
                        <span className="text-slate-900">{order.customerPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-slate-900">Items Ordered</h3>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-slate-900 text-sm">{item.productName}</p>
                            <p className="text-slate-600 text-xs">Qty: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-slate-900 text-sm">RM {(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* No Results */}
        {searchAttempted && !order && !isLoading && (
          <div className="text-center py-16 mb-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 rounded-full mb-6">
              <Package className="w-10 h-10 text-slate-400" />
            </div>
            <h2 className="text-2xl font-semibold text-slate-700 mb-3">Order Not Found</h2>
            <p className="text-slate-500 max-w-md mx-auto">
              We couldn't find an order matching your search. Please double-check your details and try again.
            </p>
          </div>
        )}

        {/* Featured Collection (real product grid) */}
        <section className="mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Featured Collection</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Discover our most popular products, carefully selected just for you
            </p>
          </div>

          <ProductGrid />

          <div className="text-center mt-12">
            <button className="inline-flex items-center space-x-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              <span>View All Products</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
