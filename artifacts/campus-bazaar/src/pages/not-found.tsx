import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-background px-4">
      <div className="text-center bg-card p-12 rounded-[3rem] border border-border/50 shadow-2xl max-w-lg w-full relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-accent" />
        <AlertCircle className="mx-auto h-20 w-20 text-muted-foreground/30 mb-6" />
        <h1 className="text-4xl font-display font-bold text-foreground mb-2">404</h1>
        <h2 className="text-xl font-semibold text-muted-foreground mb-6">Oops! Page not found</h2>
        <p className="text-muted-foreground mb-8">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>
        <Link href="/">
          <Button size="lg" className="rounded-full shadow-lg">Return to Marketplace</Button>
        </Link>
      </div>
    </div>
  );
}
