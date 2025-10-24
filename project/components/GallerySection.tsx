import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import AddIcon from './icons/AddIcon';
import DeleteIcon from './icons/DeleteIcon';

const defaultImages = [
  'https://images.unsplash.com/photo-1588675221323-242d41b80d0d?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1555890916-f513f37d264f?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1616052825838-82123f155f95?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1590483427848-44473d7a01f5?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1516235282250-922a8403d524?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1616052825985-1b8931c475e2?q=80&w=1964&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
];

const GALLERY_STORAGE_KEY = 'beni_ansar_gallery_images';

const GallerySection: React.FC = () => {
  const { isAdmin } = useAuth();
  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const storedImages = localStorage.getItem(GALLERY_STORAGE_KEY);
      if (storedImages && JSON.parse(storedImages).length > 0) {
        setImages(JSON.parse(storedImages));
      } else {
        setImages(defaultImages);
      }
    } catch (error) {
        console.error("Failed to load images from local storage", error);
        setImages(defaultImages);
    }
  }, []);
  
  const handleAddImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImages = [...images, reader.result as string];
        setImages(newImages);
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(newImages));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteImage = (imageToDelete: string) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذه الصورة؟')) {
      const updatedImages = images.filter(image => image !== imageToDelete);
      setImages(updatedImages);
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(updatedImages));
    }
  };


  return (
    <div className="flex flex-col gap-8">
       <div className="flex flex-col sm:flex-row justify-center items-center gap-4 text-center">
         <h2 className="text-3xl font-bold text-center">
           <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
             صور من بني انصار وفرخانة
           </span>
         </h2>
         {isAdmin && (
           <>
            <button 
                onClick={handleAddImageClick}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-full transition-all duration-300 bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 focus:ring-cyan-500"
            >
                <AddIcon />
                أضف صورة
            </button>
            <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*" 
                className="hidden" 
            />
           </>
         )}
       </div>
       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {images.map((src, index) => (
                <div key={index} className="overflow-hidden rounded-xl shadow-lg group relative border border-slate-200 dark:border-slate-700/50">
                    <img 
                        src={src} 
                        alt={`View of Beni Ansar ${index + 1}`} 
                        className="w-full h-64 object-cover transform group-hover:scale-105 transition-transform duration-500 ease-in-out"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
                     {isAdmin && (
                      <button
                        onClick={() => handleDeleteImage(src)}
                        className="absolute top-2 right-2 p-2 bg-red-600/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 ease-in-out hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                        aria-label="حذف الصورة"
                      >
                        <DeleteIcon />
                      </button>
                    )}
                </div>
            ))}
       </div>
    </div>
  );
};

export default GallerySection;