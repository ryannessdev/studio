"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { Camera, Trash2, GalleryHorizontalEnd, X, Focus, Timer, Volume2 } from 'lucide-react';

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
    }, 400);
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
            <div className="grid grid-cols-3 gap-1 pr-4">
              {gallery.map((photo) => (
                <div key={photo.id} className="relative aspect-square">
                  <Image src={photo.imageUrl} alt={photo.description} data-ai-hint={photo.imageHint} fill className="rounded-sm object-cover" sizes="(max-width: 420px) 33vw, 120px" />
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
      <Image 
        key={viewfinderPhoto.id}
        src={viewfinderPhoto.imageUrl} 
        alt={viewfinderPhoto.description} 
        data-ai-hint={viewfinderPhoto.imageHint}
        fill 
        className="object-cover animate-in fade-in duration-500"
        priority
        sizes="420px"
      />

      <FocusIndicator isFocusing={isFocusToggled} />
      
      {isCapturing && (
        <div className="absolute inset-0 z-40">
          <div className="absolute inset-0 bg-background animate-shutter-flash" />
          <div className="absolute inset-0 animate-shutter-close">
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-primary origin-bottom animate-shutter-top" />
            <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-primary origin-top animate-shutter-bottom" />
          </div>
        </div>
      )}

      {countdown !== null && countdown > 0 && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50">
          <p className="text-9xl font-bold text-primary-foreground drop-shadow-2xl">{countdown}</p>
        </div>
      )}

      {showHint && !isFocusToggled && (
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 z-30 animate-in fade-in-0 slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-2 rounded-lg bg-black/60 px-3 py-2 text-xs text-white shadow-lg">
            <Volume2 className="h-4 w-4 shrink-0" />
            <div>
              <p>Use Volume Up to shoot</p>
              <p>Use Volume Down to focus</p>
            </div>
          </div>
        </div>
      )}

      <div className="absolute inset-0 z-20 flex flex-col justify-between p-4 bg-gradient-to-t from-black/50 via-transparent to-black/20">
        <div className="flex h-12 justify-end">
          {lastTaken && (
            <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-white/20 hover:text-white backdrop-blur-sm rounded-full" onClick={handleDeleteLast} aria-label="Delete last photo">
              <Trash2 className="h-5 w-5" />
            </Button>
          )}
        </div>

        <div className="flex items-end justify-between">
          <button onClick={() => setCurrentView('gallery')} className="h-20 w-16 rounded-md overflow-hidden border-2 bg-primary/50 border-primary-foreground/50 hover:border-primary-foreground transition-all backdrop-blur-sm" aria-label="Open gallery">
            {lastTaken ? (
              <Image src={lastTaken.imageUrl} alt="Last taken photo" fill className="object-cover" sizes="64px" />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <GalleryHorizontalEnd className="h-6 w-6 text-primary-foreground/50" />
              </div>
            )}
          </button>
          
          <Button 
            size="icon"
            className="h-20 w-20 rounded-full bg-primary-foreground hover:bg-white/90 text-primary shadow-2xl ring-4 ring-black/30"
            onClick={handleCapture}
            disabled={isCapturing || countdown !== null}
            aria-label="Capture photo"
          >
            <Camera className="h-8 w-8" />
          </Button>

          <div className="flex flex-col gap-2 items-center">
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-primary-foreground hover:bg-white/20 hover:text-white data-[active=true]:bg-accent/30 data-[active=true]:text-white backdrop-blur-sm rounded-full"
              data-active={isFocusToggled}
              onClick={() => setIsFocusToggled(p => !p)}
              aria-label="Toggle focus"
            >
              <Focus className="h-5 w-5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-primary-foreground hover:bg-white/20 hover:text-white data-[active=true]:bg-accent/30 data-[active=true]:text-white backdrop-blur-sm rounded-full"
              data-active={isTimerEnabled}
              onClick={() => setIsTimerEnabled(p => !p)}
              aria-label="Toggle timer"
            >
              <Timer className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
