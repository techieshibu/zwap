import { useState } from "react";
import { useGetListings } from "@workspace/api-client-react";
import { ListingCard } from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { Search, Loader2 } from "lucide-react";

const CATEGORIES = ["All", "Books", "Electronics", "Furniture", "Others"];
const TYPES = ["all", "sell", "rent", "service"];

export default function Home() {
  const [category, setCategory] = useState("All");
  const [type, setType] = useState("all");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data: listings, isLoading } = useGetListings({
    search: search || undefined,
    category: category !== "All" ? category : undefined,
    type: type !== "all" ? type : undefined,
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <div className="relative pt-12 pb-20 lg:pt-24 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract vibrant background" 
            className="w-full h-full object-cover opacity-60 mix-blend-multiply"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6"
          >
            Zwap with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Students</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Buy and sell with students at your college. List your item in seconds, connect on WhatsApp.
          </motion.p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 -mt-10">
        {/* Filters */}
        <div className="glass p-4 rounded-3xl shadow-xl mb-12 flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 hide-scrollbar">
            {CATEGORIES.map(c => (
              <Button
                key={c}
                variant={category === c ? "default" : "secondary"}
                className={`rounded-full whitespace-nowrap ${category === c ? 'shadow-md shadow-primary/20' : ''}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </Button>
            ))}
          </div>
          
          <div className="flex gap-2 bg-muted/50 p-1.5 rounded-full w-full md:w-auto">
            {TYPES.map(t => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-6 py-2 rounded-full text-sm font-semibold transition-all flex-1 md:flex-none capitalize ${
                  type === t 
                    ? "bg-white text-primary shadow-sm" 
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {search && (
          <div className="mb-8 flex items-center gap-2 text-muted-foreground">
            <Search className="w-5 h-5" />
            <span>Showing results for <strong className="text-foreground">"{search}"</strong></span>
          </div>
        )}

        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !listings || listings.length === 0 ? (
          <div className="text-center py-20 bg-card rounded-3xl border border-border/50">
            <img 
              src={`${import.meta.env.BASE_URL}images/empty-state.png`} 
              alt="No items found" 
              className="w-48 h-48 mx-auto mb-6 opacity-80"
            />
            <h3 className="text-2xl font-bold text-foreground mb-2">No listings found</h3>
            <p className="text-muted-foreground mb-6">Be the first to post something in this category!</p>
            <Button onClick={() => { setCategory("All"); setType("all"); }}>Clear Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing, i) => (
              <ListingCard key={listing.id} listing={listing} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
