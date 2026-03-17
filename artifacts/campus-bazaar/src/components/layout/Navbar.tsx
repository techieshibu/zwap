import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Zap, Heart, LogOut, PlusCircle, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [search, setSearch] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      setLocation(`/?search=${encodeURIComponent(search)}`);
    } else {
      setLocation(`/`);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full glass shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-tr from-primary to-accent p-2 rounded-xl group-hover:scale-110 transition-transform duration-300">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="font-display text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent hidden sm:block">
              Zwap
            </span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 max-w-md mx-4 relative hidden md:block">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search books, electronics, furniture..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-full bg-muted/50 border-2 border-transparent focus:border-primary/30 focus:bg-background focus:ring-4 focus:ring-primary/10 transition-all outline-none text-sm placeholder:text-muted-foreground"
              />
            </div>
          </form>

          {/* Nav Items */}
          <nav className="flex items-center gap-1 sm:gap-3">
            {isAuthenticated ? (
              <>
                <Link href="/create" className="hidden sm:flex">
                  <Button variant="outline" className="rounded-full gap-2 font-bold hover:bg-primary hover:text-white hover:border-primary">
                    <PlusCircle className="w-4 h-4" />
                    List Item
                  </Button>
                </Link>
                
                <Link href="/create" className="sm:hidden p-2 text-muted-foreground hover:text-primary">
                  <PlusCircle className="w-6 h-6" />
                </Link>

                <Link href="/wishlist" className={cn("p-2 rounded-full transition-colors hover:bg-primary/10", location === "/wishlist" ? "text-primary" : "text-muted-foreground hover:text-primary")}>
                  <Heart className="w-6 h-6" />
                </Link>

                <div className="flex items-center gap-3 pl-2 sm:pl-4 sm:border-l border-border/50 ml-1 sm:ml-2">
                  <Link href="/my-listings" className="hidden sm:block text-sm font-semibold text-foreground hover:text-primary transition-colors">
                    {user?.name?.split(' ')[0]}
                  </Link>
                  <Button variant="ghost" size="icon" onClick={logout} className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 sm:gap-4">
                <Link href="/login">
                  <Button variant="ghost" className="font-bold">Log In</Button>
                </Link>
                <Link href="/register">
                  <Button className="rounded-full font-bold">Sign Up</Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
