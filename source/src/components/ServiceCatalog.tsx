import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ServiceItem, ServiceCategory } from '../types';
import { Wind, Zap, Cable, RotateCw, BatteryCharging, Flame, Gauge, Fan, ArrowRight, ShieldCheck, Check } from 'lucide-react';

interface ServiceCatalogProps {
  onSelectServiceToBook: (service: ServiceItem) => void;
}

export const ServiceCatalog: React.FC<ServiceCatalogProps> = ({ onSelectServiceToBook }) => {
  const { services, language } = useApp();
  const isBn = language === 'bn';
  const [selectedCategory, setSelectedCategory] = useState<'all' | ServiceCategory>('all');

  const filteredServices =
    selectedCategory === 'all'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const renderIcon = (name: string) => {
    const props = { className: 'w-6 h-6' };
    switch (name) {
      case 'Wind':
        return <Wind {...props} className="w-6 h-6 text-sky-600" />;
      case 'Fan':
        return <Fan {...props} className="w-6 h-6 text-sky-600" />;
      case 'Gauge':
        return <Gauge {...props} className="w-6 h-6 text-sky-600" />;
      case 'Zap':
        return <Zap {...props} className="w-6 h-6 text-amber-600" />;
      case 'Cable':
        return <Cable {...props} className="w-6 h-6 text-amber-600" />;
      case 'RotateCw':
        return <RotateCw {...props} className="w-6 h-6 text-emerald-600" />;
      case 'BatteryCharging':
        return <BatteryCharging {...props} className="w-6 h-6 text-emerald-600" />;
      case 'Flame':
        return <Flame {...props} className="w-6 h-6 text-rose-600" />;
      default:
        return <Zap {...props} className="w-6 h-6 text-blue-600" />;
    }
  };

  return (
    <section className="py-12 sm:py-14 bg-gradient-to-b from-white via-slate-50/40 to-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>{isBn ? 'নির্ধারিত রেট কার্ড' : 'Standard Rate Card'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isBn ? 'ভেরিফায়েড সার্ভিস ক্যাটাগরি' : 'Verified Service Categories'}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {isBn
                ? 'বুকিং শুরু করার আগেই কাজের শ্রম ও পরিদর্শনের স্বচ্ছ মূল্য তালিকা দেখে নিন।'
                : 'Clear labor & inspection cost ranges established before your booking begins.'}
            </p>
          </div>

          {/* Responsive Segmented Filter Control */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl self-start md:self-auto border border-slate-200 w-full md:w-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'সকল সার্ভিস' : 'All Services'}
            </button>
            <button
              onClick={() => setSelectedCategory('ac')}
              className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'ac'
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'এসি সার্ভিসিং' : 'Air Conditioning'}
            </button>
            <button
              onClick={() => setSelectedCategory('electrical')}
              className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'electrical'
                  ? 'bg-white text-amber-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'ইলেকট্রিক্যাল ও ওয়্যারিং' : 'Electrical & Wiring'}
            </button>
            <button
              onClick={() => setSelectedCategory('appliances')}
              className={`px-3 sm:px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                selectedCategory === 'appliances'
                  ? 'bg-white text-rose-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {isBn ? 'গৃহস্থালী যন্ত্রপাতি' : 'Appliances'}
            </button>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="group bg-gradient-to-b from-slate-50/90 to-white hover:from-white hover:to-blue-50/40 rounded-2xl border border-slate-200 hover:border-blue-300 p-5 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-xl hover:shadow-blue-900/10 relative"
            >
              {service.popular && (
                <div className="absolute top-4 right-4 text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                  {isBn ? 'জনপ্রিয়' : 'Popular'}
                </div>
              )}

              <div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white to-slate-100 group-hover:from-blue-50 group-hover:to-emerald-50 border border-slate-200 shadow-xs flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  {renderIcon(service.iconName)}
                </div>

                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {isBn && service.titleBn ? service.titleBn : service.title}
                </h3>

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {isBn && service.descriptionBn ? service.descriptionBn : service.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200/80">
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-[11px] text-slate-500">
                    {isBn ? 'আনুমানিক রেট:' : 'Est. Range:'}
                  </span>
                  <span className="text-base font-extrabold text-blue-700 font-mono tabular-nums">
                    ৳{service.minPrice} - ৳{service.maxPrice}{' '}
                    <span className="text-[10px] text-slate-400 font-normal">
                      {isBn ? 'টাকা' : 'BDT'}
                    </span>
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 mb-3 flex items-center justify-between">
                  <span>{isBn && service.unitBn ? service.unitBn : service.unit}</span>
                  <span className="font-medium text-slate-700">
                    {isBn && service.turnaroundTimeBn ? service.turnaroundTimeBn : service.turnaroundTime}
                  </span>
                </div>

                <button
                  onClick={() => onSelectServiceToBook(service)}
                  className="w-full py-2.5 px-3 text-xs font-bold text-slate-900 bg-white hover:bg-gradient-to-r hover:from-blue-600 hover:to-blue-700 hover:text-white border border-slate-200 hover:border-blue-600 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>{isBn ? 'ভেরিফায়েড টেকনিশিয়ান বুক করুন' : 'Book Verified Tech'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
