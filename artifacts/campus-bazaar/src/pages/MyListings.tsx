import { useGetListings, useDeleteListing } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Loader2, PackageOpen, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

export default function MyListings() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  if (!isAuthenticated) {
    setLocation('/login');
    return null;
  }

  // We fetch all and filter client side since API doesn't have sellerId param
  // In a real app we'd have a specific endpoint or param.
  const { data: allListings, isLoading } = useGetListings();
  const myListings = allListings?.filter(l => l.sellerId === user?.id);

  const { mutate: deleteListing, isPending: isDeleting } = useDeleteListing({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
      }
    }
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this listing?")) {
      deleteListing({ id });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">My Listings</h1>
          <p className="text-muted-foreground">Manage the items you are selling or renting.</p>
        </div>
        <Button onClick={() => setLocation('/create')} className="rounded-full shadow-md">
          Post New Item
        </Button>
      </div>

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : !myListings || myListings.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-[2rem] border border-border/50 shadow-sm">
          <PackageOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-foreground mb-2">You have no listings</h3>
          <p className="text-muted-foreground mb-6">Time to clean out the dorm and make some cash!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {myListings.map(listing => (
            <div key={listing.id} className="bg-card rounded-2xl border border-border/50 p-4 flex flex-col sm:flex-row gap-4 sm:items-center shadow-sm hover:shadow-md transition-all">
              <div className="w-full sm:w-32 h-32 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                <img src={getImageUrl(listing.imageUrl || listing.imageUrls?.[0])} alt={listing.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={listing.type as any} className="text-[10px] px-2 py-0.5">{listing.type}</Badge>
                  <span className="text-xs text-muted-foreground font-medium">{listing.category}</span>
                </div>
                <h3 className="font-bold text-lg text-foreground truncate">{listing.title}</h3>
                <p className="text-primary font-bold">{formatCurrency(listing.price)}</p>
                <div className="flex items-center gap-4 mt-3">
                  <span className="text-xs text-muted-foreground">Views: --</span>
                  <span className="text-xs text-muted-foreground">Favorites: --</span>
                </div>
              </div>
              <div className="flex sm:flex-col gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                <Link href={`/listing/${listing.id}`}>
                  <Button variant="outline" className="w-full justify-center">View</Button>
                </Link>
                <Button 
                  variant="destructive" 
                  className="w-full sm:w-auto" 
                  onClick={() => handleDelete(listing.id)}
                  disabled={isDeleting}
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
