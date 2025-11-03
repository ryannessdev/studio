import { CameraInterface } from '@/components/camera/CameraInterface';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-800 p-4 sm:p-6 md:p-8 font-body antialiased">
      <div className="w-full max-w-[800px] mx-auto">
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border-4 border-primary bg-background shadow-2xl">
          <CameraInterface />
        </div>
        <div className="mt-2 text-center text-zinc-400">
          <p className="text-sm font-semibold">Monochrome Moments</p>
        </div>
      </div>
    </main>
  );
}
