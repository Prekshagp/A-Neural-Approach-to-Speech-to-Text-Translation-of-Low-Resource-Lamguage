import Header from '@/components/header';
import TranscriptionSection from '@/components/transcription-section';
import HowItWorksSection from '@/components/how-it-works-section';
import AboutSection from '@/components/about-section';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import FlashcardsSection from '@/components/flashcards-section';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  const heroImage = PlaceHolderImages.find(img => img.id === 'hero-image');

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="container mx-auto flex-1 p-4 md:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl space-y-12">
          <header className="flex flex-col items-center text-center space-y-8">
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">
                Konkani Vakya
              </h1>
              <p className="mt-2 text-xl text-muted-foreground">
                Translate spoken Konkani into written English.
              </p>
            </div>
            {heroImage && (
              <div className="flex justify-center">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={400}
                  height={300}
                  className="rounded-lg object-cover"
                  data-ai-hint={heroImage.imageHint}
                />
              </div>
            )}
          </header>
          <TranscriptionSection />
          <Separator className="my-8" />
          <FlashcardsSection />
          <Separator className="my-8" />
          <HowItWorksSection />
          <AboutSection />
        </div>
      </main>
    </div>
  );
}
