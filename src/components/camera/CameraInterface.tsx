"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import Image from 'next/image';
import { Camera, Trash2, GalleryHorizontalEnd, X, Focus, Timer, Volume2, ChevronDown, Sparkles, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FocusIndicator } from './FocusIndicator';

type View = 'camera' | 'gallery';

export function CameraInterface() {
  const allPossiblePhotos = useMemo(() => PlaceHolderImages.filter(p => p.id.startsWith('gallery-')), []);
  const [viewfinderPhoto, setViewfinderPhoto] = useState<ImagePlaceholder>(() => PlaceHolderImages.find(p => p.id === 'viewfinder')!);
  
  const [gallery, setGallery] = useState<ImagePlaceholder[]>([]);
  const [lastTaken, setLastTaken] = useState<ImagePlaceholder | null>(null);

  const [currentView, setCurrentView] = useState<View>('camera');
  const [isFocusToggled, setIsFocusToggled] = useState(false);
  const [isTimerEnabled, setIsTimerEnabled] = useState(false);
  
  const [isCapturing, setIsCapturing] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(true);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
  }, []);

  const triggerShutter = useCallback(() => {
    setIsCapturing(true);

    const availablePhotos = allPossiblePhotos.filter(p => !gallery.some(gp => gp.id === p.id));
    const newPhoto = availablePhotos.length > 0 
      ? availablePhotos[Math.floor(Math.random() * availablePhotos.length)] 
      : allPossiblePhotos[Math.floor(Math.random() * allPossiblePhotos.length)];

    setGallery(prev => [newPhoto, ...prev]);
    setLastTaken(newPhoto);

    // Change viewfinder image to a new random one
    const newViewfinderOptions = allPossiblePhotos.filter(p => p.id !== viewfinderPhoto.id);
    const newViewfinder = newViewfinderOptions[Math.floor(Math.random() * newViewfinderOptions.length)];
    setViewfinderPhoto(newViewfinder);

    setTimeout(() => {
      setIsCapturing(false);
    }, 500); // Increased to match new animation duration
  }, [allPossiblePhotos, gallery, viewfinderPhoto.id]);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (countdown === 0) {
      triggerShutter();
      setCountdown(null);
    }
  }, [countdown, triggerShutter]);

  const handleCapture = useCallback(() => {
    if (isCapturing || countdown !== null) return;

    if (isTimerEnabled) {
      setCountdown(3);
    } else {
      triggerShutter();
    }
  }, [isCapturing, countdown, isTimerEnabled, triggerShutter]);

  const handleDeleteLast = useCallback(() => {
    if (!lastTaken) return;
    const newGallery = gallery.filter(p => p.id !== lastTaken.id);
    setGallery(newGallery);
    setLastTaken(newGallery[0] || null);
  }, [lastTaken, gallery]);
  
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey) return;
    
    if (currentView === 'camera' && (event.key === '=' || event.key === '+')) {
      event.preventDefault();
      handleCapture();
    }
    if (currentView === 'camera' && (event.key === '-' || event.key === '_')) {
      event.preventDefault();
      setIsFocusToggled(prev => !prev);
    }
  }, [handleCapture, currentView]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  useEffect(() => {
    const timer = setTimeout(() => setShowHint(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  if (currentView === 'gallery') {
    return (
      <div className="flex h-full w-full flex-col bg-background p-4">
        <div className="flex flex-shrink-0 items-center justify-between pb-4">
          <h1 className="text-xl font-headline text-foreground">Gallery</h1>
          <Button variant="ghost" size="icon" onClick={() => setCurrentView('camera')} aria-label="Close gallery">
            <X className="h-6 w-6" />
          </Button>
        </div>
        <ScrollArea className="flex-grow">
          {gallery.length > 0 ? (
            <div className="grid grid-cols-5 gap-1 pr-4">
              {gallery.map((photo) => (
                <div key={photo.id} className="relative aspect-square">
                  <Image src={photo.imageUrl} alt={photo.description} data-ai-hint={photo.imageHint} fill className="rounded-sm object-cover" sizes="(max-width: 800px) 20vw, 150px" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-center text-muted-foreground">
              <p>No photos yet. <br/>Press the shutter to begin.</p>
            </div>
          )}
        </ScrollArea>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-black">
      {hasCameraPermission ? (
         <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
      ) : (
        <Image 
          key={viewfinderPhoto.id}
          src={viewfinderPhoto.imageUrl} 
          alt={viewfinderPhoto.description} 
          data-ai-hint={viewfinderPhoto.imageHint}
          fill 
          className="object-cover animate-in fade-in duration-500"
          priority
          sizes="800px"
        />
      )}

      <FocusIndicator isFocusing={isFocusToggled} />
      
      {isCapturing && (
        <div className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden">
          <div className="absolute bg-background animate-shutter-iris" style={{
            width: '200%',
            paddingBottom: '200%',
            borderRadius: '50%',
          }}/>
        </div>
      )}

      {countdown !== null && countdown > 0 && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
          <p className="text-9xl font-bold text-primary-foreground drop-shadow-2xl">{countdown}</p>
        </div>
      )}

      <div className="absolute inset-0 z-20 flex flex-col justify-between p-2 sm:p-4 bg-gradient-to-t from-black/50 via-transparent to-transparent">
        <div className="flex h-12 justify-end items-center text-white">
          <div className="text-xs font-mono bg-black/30 px-2 py-1 rounded-md">
            {currentTime}
          </div>
        </div>

        <div className="flex items-center justify-between text-white">
          <Button variant="ghost" size="icon" onClick={() => setCurrentView('gallery')} aria-label="Open gallery">
            <GalleryHorizontalEnd className="h-6 w-6" />
          </Button>
          
          <Button variant="ghost" className="text-lg font-bold tracking-widest" onClick={handleCapture}>
            PHOTO <ChevronDown className="h-5 w-5 ml-1" />
          </Button>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsFocusToggled(p => !p)}
              aria-label="Toggle focus mode"
            >
              <Sparkles className="h-6 w-6" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              aria-label="Adjust settings"
            >
              <Sun className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
