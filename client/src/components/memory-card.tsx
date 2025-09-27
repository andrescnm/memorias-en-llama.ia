import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Share2, User, MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface MemoryCardProps {
  memory: any;
  onUpdate?: () => void;
  showAuthor?: boolean;
}

export default function MemoryCard({ memory, onUpdate, showAuthor = true }: MemoryCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(false);

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/memories/${memory.id}/like`);
    },
    onSuccess: () => {
      setIsLiked(!isLiked);
      if (onUpdate) onUpdate();
      queryClient.invalidateQueries({ queryKey: ["/api/memories"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo actualizar el like",
        variant: "destructive",
      });
    },
  });

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Necesitas iniciar sesión para dar like",
        variant: "destructive",
      });
      return;
    }
    likeMutation.mutate();
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}/memory/${memory.id}`;
    
    if (navigator.share) {
      navigator.share({
        title: memory.title,
        text: memory.content,
        url: url,
      });
    } else {
      navigator.clipboard.writeText(url);
      toast({
        title: "Enlace copiado",
        description: "El enlace se ha copiado al portapapeles",
      });
    }
  };

  const handleCardClick = () => {
    window.location.href = `/memory/${memory.id}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Hace menos de una hora";
    if (diffInHours < 24) return `Hace ${diffInHours} ${diffInHours === 1 ? 'hora' : 'horas'}`;
    if (diffInHours < 48) return "Hace 1 día";
    if (diffInHours < 168) return `Hace ${Math.floor(diffInHours / 24)} días`;
    
    return format(date, "d 'de' MMMM", { locale: es });
  };

  return (
    <article 
      className="memory-card bg-card rounded-xl border border-border overflow-hidden transition-all duration-300 hover:shadow-warm cursor-pointer"
      onClick={handleCardClick}
      data-testid={`memory-card-${memory.id}`}
    >
      {/* Memory Media */}
      {memory.mediaUrls && memory.mediaUrls.length > 0 && (
        <div className="relative">
          <img 
            src={memory.mediaUrls[0]} 
            alt={memory.title}
            className="w-full h-48 object-cover"
          />
          {/* Emotion Tags */}
          {memory.emotions && memory.emotions.length > 0 && (
            <div className="absolute top-3 right-3 flex flex-wrap gap-1">
              {memory.emotions.slice(0, 2).map((emotion: any) => (
                <span 
                  key={emotion.id}
                  className="bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-xs font-medium"
                  style={{ backgroundColor: `${emotion.color}90` }}
                >
                  {emotion.icon} {emotion.name}
                </span>
              ))}
              {memory.emotions.length > 2 && (
                <span className="bg-muted/90 text-muted-foreground px-2 py-1 rounded-full text-xs font-medium">
                  +{memory.emotions.length - 2}
                </span>
              )}
            </div>
          )}
          
          {/* Media Type Indicator */}
          {memory.mediaTypes && memory.mediaTypes.includes('audio') && (
            <div className="absolute top-3 left-3 bg-card/90 text-card-foreground px-2 py-1 rounded-full text-xs font-medium">
              🎵 Audio
            </div>
          )}
          {memory.mediaTypes && memory.mediaTypes.includes('video') && (
            <div className="absolute top-3 left-3 bg-card/90 text-card-foreground px-2 py-1 rounded-full text-xs font-medium">
              📹 Video
            </div>
          )}
        </div>
      )}

      <div className="p-6">
        {/* Author Info */}
        {showAuthor && (
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
              {memory.userProfileImage ? (
                <img 
                  src={memory.userProfileImage} 
                  alt={memory.userName}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <User className="w-4 h-4 text-secondary-foreground" />
              )}
            </div>
            <div>
              <h4 className="font-medium text-foreground text-sm">
                {memory.userName || memory.userAlias || 'Usuario'}
              </h4>
              <p className="text-xs text-muted-foreground">
                {formatDate(memory.createdAt)}
              </p>
            </div>
          </div>
        )}
        
        {/* Memory Title */}
        <h3 className="font-serif text-lg font-semibold text-foreground mb-2 line-clamp-2">
          {memory.title}
        </h3>
        
        {/* Memory Meta */}
        <div className="flex flex-wrap gap-3 mb-3 text-xs text-muted-foreground">
          {memory.location && (
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate max-w-[100px]">{memory.location}</span>
            </div>
          )}
          {memory.memoryDate && (
            <div className="flex items-center space-x-1">
              <Calendar className="w-3 h-3" />
              <span>
                {format(new Date(memory.memoryDate), "MMM yyyy", { locale: es })}
              </span>
            </div>
          )}
        </div>
        
        {/* Memory Excerpt */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
          {memory.content}
        </p>
        
        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={likeMutation.isPending}
              className={`${isLiked ? 'text-red-500' : 'text-muted-foreground'} hover:text-red-500 p-0 h-auto`}
              data-testid={`button-like-${memory.id}`}
            >
              <Heart className={`w-4 h-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
              <span className="text-sm">{memory.likes || 0}</span>
            </Button>
            
            <div className="flex items-center space-x-1 text-muted-foreground">
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm">{memory.commentsCount || 0}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="text-muted-foreground hover:text-foreground p-0 h-auto"
              data-testid={`button-share-${memory.id}`}
            >
              <Share2 className="w-4 h-4" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              className="text-primary hover:text-primary/80 p-0 h-auto"
              data-testid={`button-read-more-${memory.id}`}
            >
              <span className="text-sm font-medium">Leer más</span>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
