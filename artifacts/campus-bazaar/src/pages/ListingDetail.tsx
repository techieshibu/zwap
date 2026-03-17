import { useGetListing, useAddToWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Heart, ArrowLeft, Loader2, Calendar } from "lucide-react";
import { formatCurrency, getImageUrl, cn } from "@/lib/utils";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

export default function ListingDetail() {
  const { id } = useParams();
  const listingId = parseInt(id || "0");
  const [, setLocation] = useLocation();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const { data: listing, isLoading, isError } = useGetListing(listingId);

  const { mutate: addToWishlist, isPending: isAdding } = useAddToWishlist({
    mutation: onSuccessInvalidate
  });
  
  const { mutate: removeFromWishlist, isPending: isRemoving } = useRemoveFromWishlist({
    mutation: onSuccessInvalidate
  });

  function onSuccessInvalidate() {
    queryClient.invalidateQueries({ queryKey: [`/api/listings/${listingId}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/listings`] });
  }

  const handleWhatsApp = () => {
    const whatsapp = (listing as any)?.whatsapp;
    if (!whatsapp) return;
    const phone = whatsapp.replace(/\D/g, '');
    const text = encodeURIComponent(`Hi! I'm interested in your listing "${listing?.title}" on Zwap. Is it still available?`);
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const handleWishlist = () => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    if (listing?.isWishlisted) {
      removeFromWishlist({ listingId });
    } else {
      addToWishlist({ listingId });
    }
  };

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  if (isError || !listing) return <div className="min-h-screen flex flex-col items-center justify-center"><h2 className="text-2xl font-bold">Listing not found</h2><Button variant="link" onClick={() => setLocation('/')}>Go back</Button></div>;

  const isOwner = user?.id === listing.sellerId;
  const images = listing.imageUrls?.length ? listing.imageUrls : (listing.imageUrl ? [listing.imageUrl] : []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 pb-32">
      <button onClick={() => window.history.back()} className="flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors font-medium">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to results
      </button>

      <div className="bg-card rounded-[2rem] border border-border/50 shadow-xl overflow-hidden flex flex-col lg:flex-row">
        
        {/* Left: Image Gallery */}
        <div className="lg:w-1/2 bg-muted/20 border-r border-border/50 p-6 flex flex-col items-center justify-center min-h-[400px]">
          {images.length > 0 ? (
            <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-md">
              <img src={getImageUrl(images[0])} alt={listing.title} className="w-full h-full object-cover" />
            </div>
            // In a full implementation, we'd map over `images` with embla-carousel here
          ) : (
            <div className="w-full aspect-square rounded-2xl bg-muted flex items-center justify-center">
              <span className="text-muted-foreground">No image provided</span>
            </div>
          )}
          {images.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto w-full pb-2 px-1 hide-scrollbar">
               {images.map((img, idx) => (
                 <img key={idx} src={getImageUrl(img)} className="w-20 h-20 rounded-lg object-cover cursor-pointer border-2 border-transparent hover:border-primary transition-all" alt="thumbnail" />
               ))}
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div className="lg:w-1/2 p-8 md:p-12 flex flex-col">
          <div className="flex justify-between items-start mb-4 gap-4">
            <div>
              <Badge variant={listing.type as any} className="mb-4">
                {listing.type.charAt(0).toUpperCase() + listing.type.slice(1)}
              </Badge>
              <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2 leading-tight">
                {listing.title}
              </h1>
              <p className="text-primary font-bold text-3xl">
                {formatCurrency(listing.price)}
              </p>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              className={cn("rounded-full flex-shrink-0 h-12 w-12", listing.isWishlisted ? "border-primary bg-primary/5 text-primary" : "")}
              onClick={handleWishlist}
              disabled={isAdding || isRemoving}
            >
              <Heart className={cn("w-6 h-6", listing.isWishlisted && "fill-current")} />
            </Button>
          </div>

          <div className="prose prose-sm md:prose-base text-muted-foreground mt-6 flex-1">
            <h3 className="text-foreground font-semibold text-lg mb-2">Description</h3>
            <p className="whitespace-pre-line">{listing.description}</p>
          </div>

          <div className="mt-8 pt-8 border-t border-border/50">
            <h3 className="text-foreground font-semibold text-lg mb-4">Seller Info</h3>
            <div className="flex items-center gap-4 bg-muted/30 p-4 rounded-2xl">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-secondary to-primary flex items-center justify-center text-xl font-bold text-white shadow-inner">
                {listing.sellerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-foreground text-lg">{listing.sellerName}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                  {listing.sellerCollege && (
                    <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" /> {listing.sellerCollege}</span>
                  )}
                  <span className="flex items-center"><Calendar className="w-4 h-4 mr-1" /> Listed {format(new Date(listing.createdAt), 'MMM d, yyyy')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            {!isOwner ? (
              <Button 
                size="lg" 
                className="w-full text-lg rounded-2xl bg-green-500 hover:bg-green-600 text-white"
                onClick={handleWhatsApp}
                disabled={!(listing as any)?.whatsapp}
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Message on WhatsApp
              </Button>
            ) : (
              <Button size="lg" variant="secondary" className="w-full text-lg rounded-2xl" onClick={() => setLocation('/my-listings')}>
                Manage Listing
              </Button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
