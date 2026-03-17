import { useGetWishlist } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { ListingCard } from "@/components/ListingCard";
import { Loader2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation('/login');
    return null;
  }

  const { data: listings, isLoading } = useGetWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-primary/10 p-3 rounded-2xl text-primary">
          <Heart className="w-8 h-8 fill-current" />
        </div>
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Your Wishlist</h1>
          <p className="text-muted-foreground">Items you've saved for later</p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : !listings || listings.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-[2rem] border border-border/50 shadow-sm max-w-2xl mx-auto">
          <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
             <Heart className="w-10 h-10 text-muted-foreground/50" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No saved items yet</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">Browse the marketplace and tap the heart icon on items you want to keep track of.</p>
          <Button size="lg" className="rounded-full" onClick={() => setLocation('/')}>Explore Marketplace</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {listings.map((listing, i) => (
            <ListingCard key={listing.id} listing={listing} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
