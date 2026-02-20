import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function AboutSection() {
  return (
    <Card className="shadow-lg border-border/80">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">
          About this Project
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <p className="text-muted-foreground">
          This project is an open-source initiative to support and promote
          low-resource Indian languages. Our goal is to make communication and
          content creation more accessible. This is a beta version, and we are
          continuously working to improve the accuracy of our model.
        </p>
      </CardContent>
    </Card>
  );
}
