'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import FlashCard from '@/components/flash-card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function FlashcardsSection() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const flashcardsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'flashcards'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: flashcards, isLoading: isFlashcardsLoading } = useCollection(flashcardsQuery);

  const handleDeleteFlashcard = async (id: string) => {
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'flashcards', id);
    
    try {
        await deleteDoc(docRef);
        toast({ title: 'Success', description: 'Flashcard deleted.' });
    } catch (error) {
        console.error("Error deleting flashcard:", error);
        const permissionError = new FirestorePermissionError({
            path: docRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not delete the flashcard.',
        });
    }
  };

  const isLoading = isUserLoading || isFlashcardsLoading;

  if (!user && !isUserLoading) {
    return (
        <Card className="shadow-lg border-border/80">
            <CardHeader>
                <CardTitle className="text-2xl font-bold text-center">My Flashcards</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-center text-muted-foreground">Please sign in to see your flashcards.</p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="shadow-lg border-border/80">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">My Flashcards</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center items-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : flashcards && flashcards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {flashcards.map((card) => (
              <FlashCard
                key={card.id}
                id={card.id}
                konkaniText={card.konkaniText}
                englishText={card.englishText}
                onDelete={handleDeleteFlashcard}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground">
            You haven't saved any flashcards yet. After a translation, click "Save as Flashcard" to start your collection.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
