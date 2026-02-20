'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FlashCardProps {
  id: string;
  konkaniText: string;
  englishText: string;
  onDelete: (id: string) => void;
}

export default function FlashCard({ id, konkaniText, englishText, onDelete }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card from flipping when deleting
    setIsDeleting(true);
    try {
      await onDelete(id);
    } catch (error) {
      setIsDeleting(false); // Reset on error
    }
  };

  return (
    <div className="perspective-1000 w-full h-64" onClick={handleFlip}>
      <Card
        className={cn(
          "relative w-full h-full transform-style-3d transition-transform duration-700 cursor-pointer shadow-lg",
          isFlipped ? 'rotate-y-180' : ''
        )}
      >
        {/* Card Front */}
        <div className="absolute w-full h-full backface-hidden flex flex-col justify-between p-6 bg-card rounded-lg border">
          <div>
            <p className="text-sm text-muted-foreground">Konkani</p>
            <p className="text-2xl font-bold mt-2 text-foreground">{konkaniText}</p>
            <p className="text-sm text-muted-foreground mt-4">English</p>
            <p className="text-xl font-semibold text-foreground">{englishText}</p>
          </div>
          <div className="flex justify-end items-center">
            <Button variant="ghost" size="icon" onClick={handleDelete} disabled={isDeleting}>
              <Trash2 className="h-5 w-5 text-destructive/80 hover:text-destructive" />
            </Button>
          </div>
        </div>

        {/* Card Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 flex flex-col justify-between p-6 bg-card rounded-lg border">
          <div>
            <p className="text-sm text-muted-foreground">English</p>
            <p className="text-2xl font-bold mt-2 text-foreground">{englishText}</p>
             <p className="text-sm text-muted-foreground mt-4">Konkani</p>
            <p className="text-xl font-semibold text-foreground">{konkaniText}</p>
          </div>
          <div className="flex justify-end items-center">
             <Button variant="ghost" size="icon" onClick={handleDelete} disabled={isDeleting}>
              <Trash2 className="h-5 w-5 text-destructive/80 hover:text-destructive" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
