import React, { useState, useEffect, useRef } from 'react';
import { UserLocation, GroundingChunk } from '../types';
import { findPlacesNearby } from '../services/geminiService';
import LocationIcon from './icons/LocationIcon';
import ImageSlider from './ImageSlider';
import UsersIcon from './icons/UsersIcon';
import ShipIcon from './icons/ShipIcon';
import AreaIcon from './icons/AreaIcon';
import CalendarIcon from './icons/CalendarIcon';

interface MapSectionProps {
  userLocation: UserLocation | null;
  locationError: string | null;
}

const sliderImages = [
    'https://images.unsplash.com/photo-1588675221323-242d41b80d0d?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1555890916-f513f37d264f?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1616052825838-82123f155f95?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1590483427848-44473d7a01f5?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1516235282250-922a8403d524?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    'https://images.unsplash.com/photo-1616052825985-1b8931c475e2?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
];

const stats = [
    {
        icon: <UsersIcon />,
        value: "+52,000",
        label: "نسمة",
        description: "تعداد السكان في بني انصار والمناطق المجاورة."
    },
    {
        icon: <ShipIcon />,
        value: "+2.5 مليون",
        label: "مسافر سنوياً",
        description: "عبر ميناء بني انصار، بوابة المغرب الشمالية."
    },
    {
        icon: <AreaIcon />,
        value: "20 كم²",
        label: "المساحة الإجمالية",
        description: "مساحة المنطقة الحضرية لبني انصار وفرخانة."
    },
    {
        icon: <CalendarIcon />,
        value: "1948",
        label: "تأسيس الميناء",
        description: "سنة بدء العمليات في ميناء بني انصار."
    }
];

const MapSection: React.FC<MapSectionProps> = ({ userLocation, locationError }) => {
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState<GroundingChunk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapUrl, setMapUrl] = useState<string | null>(null);
  const initialFetchTriggered = useRef(false);

  useEffect(() => {
    if (userLocation && !initialFetchTriggered.current) {
      initialFetchTriggered.current = true;
      
      const fetchInitialPlaces = async () => {
        setError(null);
        setLoading(true);
        try {
          const results = await findPlacesNearby("معالم ومطاعم ومقاهي في بني انصار وفرخانة", userLocation);
          const validPlaces = results.filter(p => p.maps);
          setPlaces(validPlaces);
          
          if (validPlaces.length > 0) {
            handlePlaceSelect(validPlaces[0].maps.uri);
          } else {
            setError("لم نتمكن من العثور على أماكن مقترحة. حاول البحث يدوياً.");
            setMapUrl(`https://maps.google.com/maps?q=${userLocation.latitude},${userLocation.longitude}&hl=ar&z=14&output=embed`);
          }
        } catch (err) {
          setError((err as Error).message);
        } finally {
          setLoading(false);
        }
      };

      fetchInitialPlaces();
    } else if (locationError) {
        setLoading(false);
    }
  }, [userLocation, locationError]);

  const handleSearch = async () => {
    if (!query.trim()) {
      setError("الرجاء إدخال نص للبحث.");
      return;
    }
    if (!userLocation) {
      setError("الموقع الجغرافي غير متوفر. يرجى تمكين خدمات الموقع.");
      return;
    }

    setLoading(true);
    setError(null);
    setPlaces([]);
    try {
      const results = await findPlacesNearby(query, userLocation);
      const validPlaces = results.filter(p => p.maps);
      setPlaces(validPlaces);
      
      if (validPlaces.length > 0) {
        handlePlaceSelect(validPlaces[0].maps.uri);
      } else {
        setError("لم يتم العثور على نتائج. حاول البحث عن شيء آخر.");
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceSelect = (uri: string) => {
    if (!uri) return;
    const embedUrl = uri.includes('?') ? `${uri}&output=embed` : `${uri}?output=embed`;
    setMapUrl(embedUrl);
  };

  const PlaceCard: React.FC<{ chunk: GroundingChunk }> = ({ chunk }) => (
    <button
      onClick={() => handlePlaceSelect(chunk.maps.uri)}
      className="block w-full text-right p-4 rounded-xl hover:bg-slate-200/50 dark:hover:bg-slate-800/50 transition-colors duration-300 border border-transparent hover:border-cyan-500/30"
    >
      <div className="flex items-center gap-4">
        <div className="flex-shrink-0 bg-gradient-to-br from-cyan-500 to-blue-600 p-3 rounded-full shadow-lg">
            <LocationIcon />
        </div>
        <div>
            <h3 className="font-bold text-lg text-cyan-600 dark:text-cyan-300">{chunk.maps.title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">اضغط لعرض المكان على الخريطة</p>
        </div>
      </div>
    </button>
  );

  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col md:flex-row gap-6 md:h-[65vh]">

        <div className="md:w-2/3 h-80 md:h-full bg-slate-200 dark:bg-slate-800/50 rounded-xl overflow-hidden shadow-lg border border-slate-300 dark:border-slate-700/50">
            {mapUrl ? (
                <iframe
                    key={mapUrl}
                    src={mapUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen={true}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <p className="text-slate-500 dark:text-slate-400 p-4 text-center">
                        { loading ? '...جاري تحديد الموقع وجلب الأماكن' : (locationError ? locationError : 'يرجى تفعيل خدمة تحديد المواقع لعرض الخريطة التفاعلية.')}
                    </p>
                </div>
            )}
        </div>

        <div className="md:w-1/3 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="ابحث عن مطعم، مقهى..."
              className="w-full px-4 py-3 bg-white dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-full focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500"
            />
            <button
              onClick={handleSearch}
              disabled={loading || !userLocation}
              className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-full hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity duration-300 flex-shrink-0"
            >
              {loading ? '...' : 'ابحث'}
            </button>
          </div>

          {error && <p className="text-center text-red-500 dark:text-red-400 mt-2">{error}</p>}

          <div className="mt-4 flex-grow overflow-y-auto pr-2 space-y-1">
             {loading && (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
                </div>
             )}
             {!loading && places.map((chunk, index) => (
                <PlaceCard key={index} chunk={chunk} />
              ))}
              {!loading && places.length === 0 && !error && (
                <p className="text-slate-500 dark:text-slate-400 text-center py-4">لا توجد أماكن لعرضها. حاول البحث عن شيء آخر.</p>
              )}
          </div>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-800/50 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700/50">
        <h2 className="text-3xl font-bold text-center mb-4">
           <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
             عن بني انصار وفرخانة
           </span>
         </h2>
         <p className="max-w-4xl mx-auto text-center text-slate-600 dark:text-slate-300 leading-relaxed">
            بني انصار هي مدينة ساحلية تقع في شمال شرق المغرب، وتُعتبر ميناءً حيوياً وبوابة رئيسية نحو أوروبا. تشتهر بنشاطها التجاري وحيويتها المستمرة. أما فرخانة، فهي بلدة مجاورة تتميز بطبيعتها الهادئة وأراضيها الزراعية الخصبة، وتُكمل المشهد الحضري لبني انصار بلمسة ريفية أصيلة. معًا، يشكلان منطقة غنية بالتنوع الثقافي والاقتصادي والطبيعي.
         </p>
      </div>

      <div className="flex flex-col gap-8">
        <h2 className="text-3xl font-bold text-center">
           <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
             المنطقة في أرقام
           </span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
                <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700/50 text-center flex flex-col items-center hover:shadow-cyan-500/10 hover:-translate-y-1 transition-all duration-300">
                    <div className="text-cyan-500 dark:text-cyan-400 mb-4">
                        {stat.icon}
                    </div>
                    <p className="text-3xl font-black text-slate-800 dark:text-white">{stat.value}</p>
                    <p className="font-bold text-slate-600 dark:text-slate-300">{stat.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{stat.description}</p>
                </div>
            ))}
        </div>
      </div>

      <div>
        <h2 className="text-3xl font-bold text-center mb-6">
           <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
             استكشف بالصور
           </span>
        </h2>
        <ImageSlider images={sliderImages} />
      </div>

    </div>
  );
};

export default MapSection;