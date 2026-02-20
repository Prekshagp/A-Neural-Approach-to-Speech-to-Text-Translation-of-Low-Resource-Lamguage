import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, BrainCircuit, FileText } from 'lucide-react';

const Step = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="flex items-start space-x-4">
        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center border border-primary/20 shrink-0">
            {icon}
        </div>
        <div>
            <p className="text-lg font-semibold text-foreground">{title}</p>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
    </div>
);

export default function HowItWorksSection() {

    return (
        <Card className="shadow-lg border-border/80">
            <CardHeader>
                <CardTitle className="text-2xl font-bold text-center">How It Works</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Step 
                        icon={<Mic className="h-6 w-6 text-primary" />}
                        title="You Speak"
                        description="Record your voice by clicking the microphone button."
                    />
                    <Step 
                        icon={<BrainCircuit className="h-6 w-6 text-accent" />}
                        title="We Process"
                        description="Our AI model analyzes your voice in the cloud."
                    />
                    <Step 
                        icon={<FileText className="h-6 w-6 text-primary" />}
                        title="We Transcribe"
                        description="The system generates the written text output in Konkani and translates it to English."
                    />
                </div>
            </CardContent>
        </Card>
    );
}
