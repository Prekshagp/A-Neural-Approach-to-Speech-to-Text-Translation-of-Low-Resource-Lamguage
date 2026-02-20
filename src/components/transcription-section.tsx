'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Copy, X, Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { transcribeAudio } from '@/ai/flows/transcribe-audio';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


type Status = 'idle' | 'recording' | 'processing' | 'finished' | 'failed';

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = error => {
      reject(error);
    };
  });
};

export default function TranscriptionSection() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [status, setStatus] = useState<Status>('idle');
  const [konkaniTranscription, setKonkaniTranscription] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleClear = () => {
    setTranslatedText('');
    setKonkaniTranscription('');
    setStatus('idle');
  };
  
  useEffect(() => {
    if (!user) {
      handleClear();
    }
  }, [user]);

  const handleSaveFlashcard = async () => {
    if (!user || !firestore || !konkaniTranscription || !translatedText) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Cannot save flashcard. Missing data or not signed in.',
      });
      return;
    }
    setIsSaving(true);
    try {
      const flashcardsCol = collection(firestore, 'users', user.uid, 'flashcards');
      await addDoc(flashcardsCol, {
        userId: user.uid,
        konkaniText: konkaniTranscription,
        englishText: translatedText,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'Flashcard saved!' });
    } catch (error) {
      console.error('Error saving flashcard:', error);
       const permissionError = new FirestorePermissionError({
          path: `users/${user.uid}/flashcards`,
          operation: 'create',
          requestResourceData: { konkaniText: konkaniTranscription, englishText: translatedText },
      });
      errorEmitter.emit('permission-error', permissionError);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save flashcard.',
      });
    } finally {
      setIsSaving(false);
    }
  };


  const processAndUploadAudio = async (audioBlob: Blob) => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be signed in.' });
      setStatus('idle');
      return;
    }
    
    setStatus('processing');

    try {
      const audioDataUri = await blobToBase64(audioBlob);
      const { language, konkaniDevanagari, englishTranslation } = await transcribeAudio({ audioDataUri });

      if (language.toLowerCase().indexOf('konkani') === -1) {
        setKonkaniTranscription('Please speak in Konkani.');
        setTranslatedText('');
        toast({ variant: 'destructive', title: 'Language Error', description: 'Only Konkani is supported.' });
        setStatus('finished');
        return;
      }
      
      setKonkaniTranscription(konkaniDevanagari);
      setTranslatedText(englishTranslation);
      
      setStatus('finished');
      toast({ title: 'Success', description: 'Translation complete.' });

    } catch (error: any) {
        console.error('Error in transcription process:', error);
        const errorMessage = error.message || 'Failed to process audio.';
        if (errorMessage.includes('429 Too Many Requests') || errorMessage.includes('overloaded') || errorMessage.includes('503')) {
            setTranslatedText('The AI model is currently overloaded or you have exceeded your quota. Please try again in a moment.');
            toast({ variant: 'destructive', title: 'Service Unavailable', description: 'The AI model is busy or your quota was exceeded. Please try again.' });
        } else {
            toast({ variant: 'destructive', title: 'Error', description: errorMessage });
            setTranslatedText('An error occurred during processing.');
        }
        setStatus('failed');
    }
  };

  const handleRecord = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Please sign in to start transcribing.',
      });
      return;
    }
  
    if (status === 'recording') {
      mediaRecorderRef.current?.stop();
    } else {
      handleClear();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        
        const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];
  
        recorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };
  
        recorder.onstop = async () => {
          stream.getTracks().forEach(track => track.stop());
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          await processAndUploadAudio(audioBlob);
        };
  
        recorder.start();
        setStatus('recording');
      } catch (err) {
        console.error('Error accessing microphone:', err);
        toast({
          variant: 'destructive',
          title: 'Microphone Error',
          description: 'Could not access the microphone. Please check permissions.',
        });
      }
    }
  };
  

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    toast({ title: 'Copied!', description: 'Translation copied to clipboard.' });
  };
  
  const getStatusMessage = () => {
    if(status === 'recording') return `Listening...`;
    if(status === 'processing') return 'Processing your speech...';
    if(status === 'finished') return 'Click the mic to start speaking.';
    if(status === 'failed') return 'Translation failed. Please try speaking again.';
    if(status === 'idle') return 'Click the mic to start speaking.';
    return 'Click the mic to start again.';
  }
  
  const isRecording = status === 'recording';
  const isProcessing = status === 'processing';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 md:gap-8 space-y-8 md:space-y-0">
      <div className="flex flex-col gap-4">
        <Card className="flex-1 bg-primary/5 rounded-2xl border border-primary/20">
          <CardContent className="p-6">
              <div className="flex flex-col items-center justify-center space-y-4 pt-6">
                 <Button
                  id="record-button"
                  onClick={handleRecord}
                  disabled={isProcessing}
                  className={`microphone-button w-32 h-32 rounded-full text-white flex items-center justify-center shadow-lg transition-all duration-300 ease-in-out hover:scale-105
                    ${isRecording ? 'bg-red-500 hover:bg-red-600 listening-animation' : 'bg-primary hover:bg-primary/90'}
                    ${isProcessing ? 'bg-muted-foreground' : ''}
                  `}
                >
                  {isRecording ? <Square className="h-12 w-12" fill="white" /> : <Mic className="h-16 w-16" />}
                  <span className="sr-only">{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
                </Button>
                <p className="text-lg font-medium text-muted-foreground min-h-[28px] text-center">
                  {isProcessing ? <Loader2 className="animate-spin inline-block mr-2"/> : null}
                  {getStatusMessage()}
                </p>
              </div>
          </CardContent>
        </Card>
        
        {konkaniTranscription && (
          <Card className="bg-card rounded-2xl border">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Detected Konkani Text</h2>
              <div className="text-muted-foreground space-y-2">
                {konkaniTranscription && (
                  <div>
                    <p>{konkaniTranscription}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <Card className="flex-1 bg-card rounded-2xl border">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold text-foreground mb-4">Translated Text (English)</h2>
            <Textarea 
              id="output-text" 
              className="w-full h-40 text-lg bg-muted/50 rounded-xl" 
              placeholder="Your translated text will appear here..." 
              value={translatedText}
              readOnly
            />
            <div className="mt-4 flex space-x-2">
               <Button onClick={handleSaveFlashcard} variant="outline" className="flex-1" disabled={!translatedText || isSaving || isProcessing || isRecording}>
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Save Flashcard
              </Button>
              <Button onClick={handleCopy} variant="secondary" className="flex-1" disabled={!translatedText || isProcessing || isRecording}>
                  <Copy className="mr-2 h-4 w-4" /> Copy Text
              </Button>
              <Button onClick={handleClear} variant="destructive" className="flex-1" disabled={isProcessing || isRecording}>
                  <X className="mr-2 h-4 w-4" /> Clear
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
