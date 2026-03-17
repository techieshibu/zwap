import { Link } from "wouter";
import { Listing, useAddToWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { Heart, MapPin } from "lucide-react";
import { formatCurrency, getImageUrl, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

interface ListingCardProps {
  listing: Listing;
  index?: number;
}

export function ListingCard({ listing, index = 0 }: ListingCardProps) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  const { mutate: addToWishlist, isPending: isAdding } = useAddToWishlist({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/listings"] })
    }
  });
  
  const { mutate: removeFromWishlist, isPending: isRemoving } = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/listings"] })
    }
  });

  const isPending = isAdding || isRemoving;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return; // Could trigger toast here
    
    if (listing.isWishlisted) {
      removeFromWishlist({ listingId: listing.id });
    } else {
      addToWishlist({ listingId: listing.id });
    }
  };

  const imageToUse = getImageUrl(listing.imageUrl || listing.imageUrls?.[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: "easeOut" }}
    >
      <Link href={`/listing/${listing.id}`} className="group block">
        <div className="bg-card rounded-3xl overflow-hidden border border-border/40 shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 flex flex-col h-full relative">
          
          {/* Image Container */}
          <div className="relative aspect-square overflow-hidden bg-muted/30">
            <img 
              src={imageToUse} 
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            <div className="absolute top-3 left-3 flex flex-col gap-2">
              <Badge variant={listing.type as any} className="shadow-sm backdrop-blur-md bg-background/80">
                {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
              </Badge>
            </div>

            {isAuthenticated && (
              <Button
                variant="ghost"
                size="icon"
                onClick={handleWishlist}
                disabled={isPending}
                className={cn(
                  "absolute top-3 right-3 rounded-full bg-background/80 backdrop-blur-md shadow-sm hover:bg-background transition-colors",
                  listing.isWishlisted ? "text-primary" : "text-muted-foreground"
                )}
              >
                <Heart className={cn("w-5 h-5", listing.isWishlisted && "fill-current")} />
              </Button>
            )}
          </div>

          {/* Content */}
          <div className="p-5 flex flex-col flex-1">
            <div className="flex justify-between items-start gap-2 mb-2">
              <h3 className="font-semibold text-lg line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                {listing.title}
              </h3>
              <p className="font-bold text-lg whitespace-nowrap text-primary">
                {formatCurrency(listing.price)}
              </p>
            </div>
            
            <p className="text-muted-foreground text-sm line-clamp-2 mb-4 flex-1">
              {listing.description}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-secondary to-primary/40 flex items-center justify-center text-[10px] font-bold text-primary-foreground">
                  {listing.sellerName.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-foreground">{listing.sellerName}</span>
              </div>
              {listing.sellerCollege && (
                <div className="flex items-center text-xs text-muted-foreground">
                  <MapPin className="w-3 h-3 mr-1" />
                  {listing.sellerCollege}
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
