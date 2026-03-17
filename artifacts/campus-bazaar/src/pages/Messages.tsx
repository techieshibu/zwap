import { useState, useEffect, useRef } from "react";
import { useGetConversations, useGetMessages, useSendMessage } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Loader2, MessageCircle } from "lucide-react";
import { format } from "date-fns";
import { cn, getImageUrl } from "@/lib/utils";

export default function Messages() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  
  const searchParams = new URLSearchParams(window.location.search);
  const initialConvId = searchParams.get('conversation');
  const [activeConvId, setActiveConvId] = useState<number | null>(initialConvId ? parseInt(initialConvId) : null);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  if (!isAuthenticated) {
    setLocation('/login');
    return null;
  }

  const { data: conversations, isLoading: isLoadingConvs } = useGetConversations();
  
  const { data: messages, isLoading: isLoadingMsgs } = useGetMessages(activeConvId!, {
    query: {
      enabled: !!activeConvId,
      refetchInterval: 3000,
    }
  });

  const { mutate: sendMessage, isPending: isSending } = useSendMessage({
    mutation: {
      onSuccess: () => {
        setNewMessage("");
        setTimeout(scrollToBottom, 100);
      }
    }
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConvId) return;
    sendMessage({ id: activeConvId, data: { content: newMessage } });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (newMessage.trim() && activeConvId) {
        sendMessage({ id: activeConvId, data: { content: newMessage } });
      }
    }
  };

  const activeConv = conversations?.find(c => c.id === activeConvId);

  return (
    <div className="flex h-[calc(100vh-5rem)] max-w-7xl mx-auto w-full bg-background overflow-hidden border-x border-border/30">
      
      {/* Sidebar */}
      <div className={cn(
        "w-full md:w-80 flex-shrink-0 flex flex-col border-r border-border bg-card/30 transition-all",
        activeConvId ? "hidden md:flex" : "flex"
      )}>
        <div className="p-4 border-b border-border/50 bg-card">
          <h2 className="text-xl font-bold">Messages</h2>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoadingConvs ? (
            <div className="flex justify-center p-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : !conversations?.length ? (
            <div className="text-center p-8 text-muted-foreground text-sm">
              <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No conversations yet</p>
              <p className="mt-1">Click "Message Seller" on a listing to start chatting</p>
            </div>
          ) : (
            conversations.map((conv) => {
              const otherName = conv.buyerId === user?.id ? conv.sellerName : conv.buyerName;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={cn(
                    "w-full text-left p-3 rounded-xl transition-all flex items-center gap-3",
                    activeConvId === conv.id ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/50 border border-transparent"
                  )}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0 bg-muted border border-border">
                    {conv.listingImageUrl ? (
                      <img src={conv.listingImageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20 text-primary font-bold text-lg">
                        {otherName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <p className="font-bold text-sm text-foreground truncate">{otherName}</p>
                      {conv.lastMessageAt && (
                         <span className="text-[10px] text-muted-foreground whitespace-nowrap ml-2">
                           {format(new Date(conv.lastMessageAt), 'MMM d')}
                         </span>
                      )}
                    </div>
                    <p className="text-xs text-primary font-semibold truncate">{conv.listingTitle}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage || "No messages yet"}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={cn(
        "flex-1 flex flex-col bg-background relative",
        !activeConvId ? "hidden md:flex items-center justify-center" : "flex"
      )}>
        {!activeConvId ? (
          <div className="text-center p-8">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
            <h3 className="text-2xl font-bold text-muted-foreground">Select a conversation</h3>
            <p className="text-muted-foreground mt-2">Choose from your conversations on the left</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-16 px-4 border-b border-border/50 bg-card/80 backdrop-blur-md flex items-center gap-3 sticky top-0 z-10 shadow-sm">
              <button className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground" onClick={() => setActiveConvId(null)}>
                ← Back
              </button>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary/20 to-accent/20 flex items-center justify-center text-primary font-bold text-lg border border-border">
                {activeConv?.buyerId === user?.id ? activeConv?.sellerName.charAt(0) : activeConv?.buyerName.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-foreground leading-tight">
                  {activeConv?.buyerId === user?.id ? activeConv?.sellerName : activeConv?.buyerName}
                </h3>
                <p className="text-xs text-primary font-medium leading-tight">{activeConv?.listingTitle}</p>
              </div>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {isLoadingMsgs ? (
                 <div className="flex-1 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
              ) : messages?.length === 0 ? (
                 <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Send a message to start the conversation!</div>
              ) : (
                messages?.map((msg, idx) => {
                  const isMe = msg.senderId === user?.id;
                  const showTime = idx === 0 || new Date(msg.createdAt).getTime() - new Date(messages[idx-1].createdAt).getTime() > 300000;
                  
                  return (
                    <div key={msg.id} className={cn("flex flex-col", isMe ? "items-end" : "items-start")}>
                      {showTime && (
                        <span className="text-[10px] text-muted-foreground mb-1 mt-2 self-center">
                          {format(new Date(msg.createdAt), 'MMM d, h:mm a')}
                        </span>
                      )}
                      {!isMe && (
                        <span className="text-xs text-muted-foreground mb-1 ml-1">{msg.senderName}</span>
                      )}
                      <div className={cn(
                        "px-4 py-2.5 rounded-2xl text-sm shadow-sm max-w-[75%]",
                        isMe 
                          ? "bg-primary text-primary-foreground rounded-br-sm" 
                          : "bg-card border border-border/50 text-foreground rounded-bl-sm"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-card border-t border-border/50">
              <form onSubmit={handleSend} className="flex gap-2">
                <Input 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message... (Enter to send)"
                  className="rounded-full bg-muted/50 border-transparent focus-visible:ring-primary/20"
                  autoComplete="off"
                />
                <Button type="submit" size="icon" className="rounded-full flex-shrink-0" disabled={!newMessage.trim() || isSending}>
                  {isSending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5 ml-0.5" />}
                </Button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
