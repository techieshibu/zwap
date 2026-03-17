import { useState, useCallback } from "react";
import { useCreateListing, CreateListingRequestType } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useDropzone } from "react-dropzone";
import { ImagePlus, X, Loader2, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.string().refine(val => !isNaN(Number(val)) && Number(val) >= 0, "Valid price is required"),
  category: z.string().min(1, "Category is required"),
  type: z.enum(["sell", "rent", "service"]),
  whatsapp: z.string().min(10, "Enter a valid WhatsApp number").max(15, "Too long"),
});

const CATEGORIES = ["Books", "Electronics", "Furniture", "Others"];

export default function CreateListing() {
  const [, setLocation] = useLocation();
  const { isAuthenticated } = useAuth();
  const [files, setFiles] = useState<File[]>([]);
  
  if (!isAuthenticated) {
    setLocation('/login');
    return null;
  }

  const { mutateAsync: createListing } = useCreateListing();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "sell", category: "Books", price: "", whatsapp: "" }
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles(prev => [...prev, ...acceptedFiles].slice(0, 5)); // max 5
  }, []);

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] },
    maxFiles: 5 
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      const listingData = {
        ...data,
        images: files,
        whatsapp: data.whatsapp,
      };
      const res = await createListing({ data: listingData as any });
      setLocation(`/listing/${res.id}`);
    } catch (err) {
      console.error(err);
      alert("Failed to create listing");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-2">Post a New Listing</h1>
        <p className="text-muted-foreground">Fill out the details below to share your item with the campus.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 bg-card p-8 rounded-3xl shadow-xl border border-border/50">
        
        {/* Images */}
        <div>
          <label className="block text-sm font-semibold mb-2">Photos (Up to 5)</label>
          <div 
            {...getRootProps()} 
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors ${
              isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-muted/20'
            }`}
          >
            <input {...getInputProps()} />
            <div className="bg-background w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
              <ImagePlus className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">Drag & drop images here, or click to select</p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WEBP up to 5MB</p>
          </div>

          {files.length > 0 && (
            <div className="flex gap-4 mt-4 overflow-x-auto pb-2">
              {files.map((file, i) => (
                <div key={i} className="relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden group shadow-sm border border-border">
                  <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => removeFile(i)}
                    className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold">Title</label>
            <Input placeholder="e.g. Calculus 101 Textbook, 4th Edition" {...form.register("title")} />
            {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Price ($)</label>
            <Input type="number" step="0.01" placeholder="0.00" {...form.register("price")} />
            {form.formState.errors.price && <p className="text-xs text-destructive">{form.formState.errors.price.message}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Listing Type</label>
            <div className="flex gap-2 p-1 bg-muted/50 rounded-xl">
              {["sell", "rent", "service"].map((t) => (
                <label key={t} className={`flex-1 text-center py-2 rounded-lg cursor-pointer text-sm font-bold capitalize transition-all ${form.watch('type') === t ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <input type="radio" value={t} {...form.register("type")} className="hidden" />
                  {t}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <label key={c} className={`px-4 py-2 border-2 rounded-full cursor-pointer text-sm font-semibold transition-all ${form.watch('category') === c ? 'border-primary bg-primary/10 text-primary' : 'border-transparent bg-muted/50 text-muted-foreground hover:bg-muted'}`}>
                  <input type="radio" value={c} {...form.register("category")} className="hidden" />
                  {c}
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold">Description</label>
            <Textarea placeholder="Describe the item, condition, pick-up location, etc." {...form.register("description")} />
            {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold flex items-center gap-2">
              <Phone className="w-4 h-4 text-green-500" />
              WhatsApp Number
            </label>
            <Input
              type="tel"
              placeholder="e.g. 9876543210 (with country code if needed)"
              {...form.register("whatsapp")}
            />
            <p className="text-xs text-muted-foreground">Buyers will reach you directly on WhatsApp.</p>
            {form.formState.errors.whatsapp && <p className="text-xs text-destructive">{form.formState.errors.whatsapp.message}</p>}
          </div>
        </div>

        <div className="pt-6 border-t border-border/50">
          <Button type="submit" size="lg" className="w-full md:w-auto md:min-w-[200px]" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
            Post Listing
          </Button>
        </div>
      </form>
    </div>
  );
}
