import { useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import Navigation from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Heart, MessageCircle, Share2, ArrowLeft, MapPin, Calendar } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function MemoryDetail() {
  const { id } = useParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(false);

  const { data: memory, isLoading: memoryLoading, error: memoryError } = useQuery<any>({
    queryKey: ["/api/memories", id],
    retry: false,
  });

  const { data: comments = [], refetch: refetchComments } = useQuery<any[]>({
    queryKey: ["/api/memories", id, "comments"],
    enabled: !!id && showComments,
    retry: false,
  });

  const { data: likeStatus, refetch: refetchLikeStatus } = useQuery<{liked: boolean}>({
    queryKey: ["/api/memories", id, "liked"],
    enabled: !!id && isAuthenticated,
    retry: false,
  });

  const likeMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/memories/${id}/like`);
    },
    onSuccess: () => {
      refetchLikeStatus();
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

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      await apiRequest("POST", `/api/memories/${id}/comments`, { content });
    },
    onSuccess: () => {
      setComment("");
      refetchComments();
      queryClient.invalidateQueries({ queryKey: ["/api/memories"] });
      toast({
        title: "Comentario añadido",
        description: "Tu comentario ha sido publicado",
      });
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
        description: "No se pudo publicar el comentario",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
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
  }, [isAuthenticated, authLoading, toast]);

  const handleLike = () => {
    if (!isAuthenticated) return;
    likeMutation.mutate();
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || !isAuthenticated) return;
    commentMutation.mutate(comment.trim());
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: memory?.title,
        text: memory?.content,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Enlace copiado",
        description: "El enlace se ha copiado al portapapeles",
      });
    }
  };

  if (authLoading || memoryLoading) {
    return (
      <div className="min-h-screen gradient-warm">
        <Navigation />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando memoria...</p>
          </div>
        </div>
      </div>
    );
  }

  if (memoryError || !memory) {
    return (
      <div className="min-h-screen gradient-warm">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20">
            <div className="text-6xl mb-4">😔</div>
            <h1 className="text-2xl font-serif font-semibold text-foreground mb-2">
              Memoria no encontrada
            </h1>
            <p className="text-muted-foreground mb-6">
              La memoria que buscas no existe o ha sido eliminada.
            </p>
            <Button onClick={() => window.history.back()} data-testid="button-go-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-warm">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          onClick={() => window.history.back()}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver al feed
        </Button>

        {/* Memory Card */}
        <article className="bg-card rounded-xl border border-border overflow-hidden shadow-warm mb-8">
          {/* Memory Media */}
          {memory.mediaUrls && memory.mediaUrls.length > 0 && (
            <div className="relative">
              <img 
                src={memory.mediaUrls[0]} 
                alt={memory.title}
                className="w-full h-96 object-cover"
              />
              {memory.emotions && memory.emotions.length > 0 && (
                <div className="absolute top-4 right-4 flex flex-wrap gap-2">
                  {memory.emotions.map((emotion: any) => (
                    <span 
                      key={emotion.id}
                      className="bg-primary/90 text-primary-foreground px-3 py-1 rounded-full text-sm font-medium"
                      style={{ backgroundColor: `${emotion.color}90` }}
                    >
                      {emotion.icon} {emotion.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="p-8">
            {/* Author Info */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center">
                {memory.userProfileImage ? (
                  <img 
                    src={memory.userProfileImage} 
                    alt={memory.userName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <span className="text-secondary-foreground font-medium">
                    {memory.userName?.charAt(0) || '?'}
                  </span>
                )}
              </div>
              <div>
                <h3 className="font-semibold text-foreground">{memory.userName || memory.userAlias}</h3>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(memory.createdAt), "d 'de' MMMM 'de' yyyy 'a las' HH:mm", { locale: es })}
                </p>
              </div>
            </div>

            {/* Memory Title */}
            <h1 className="text-3xl font-serif font-semibold text-foreground mb-4">
              {memory.title}
            </h1>

            {/* Memory Meta */}
            <div className="flex flex-wrap gap-4 mb-6 text-sm text-muted-foreground">
              {memory.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{memory.location}</span>
                </div>
              )}
              {memory.memoryDate && (
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {format(new Date(memory.memoryDate), "d 'de' MMMM 'de' yyyy", { locale: es })}
                  </span>
                </div>
              )}
            </div>

            {/* Memory Content */}
            <div className="prose prose-lg max-w-none mb-8">
              <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                {memory.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between border-t border-border pt-6">
              <div className="flex items-center space-x-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLike}
                  disabled={likeMutation.isPending}
                  className={`${likeStatus?.liked ? 'text-red-500' : 'text-muted-foreground'} hover:text-red-500`}
                  data-testid="button-like"
                >
                  <Heart className={`w-5 h-5 mr-2 ${likeStatus?.liked ? 'fill-current' : ''}`} />
                  {memory.likes} {memory.likes === 1 ? 'like' : 'likes'}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowComments(!showComments)}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-toggle-comments"
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {memory.commentsCount} {memory.commentsCount === 1 ? 'comentario' : 'comentarios'}
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="text-muted-foreground hover:text-foreground"
                  data-testid="button-share"
                >
                  <Share2 className="w-5 h-5 mr-2" />
                  Compartir
                </Button>
              </div>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        {showComments && (
          <div className="bg-card rounded-xl border border-border p-6 shadow-warm">
            <h3 className="text-lg font-serif font-semibold text-foreground mb-6">
              Comentarios ({memory.commentsCount})
            </h3>

            {/* Add Comment Form */}
            {isAuthenticated && (
              <form onSubmit={handleComment} className="mb-6">
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Comparte tu reflexión sobre esta memoria..."
                  className="mb-3"
                  rows={3}
                  data-testid="textarea-comment"
                />
                <Button 
                  type="submit" 
                  disabled={!comment.trim() || commentMutation.isPending}
                  data-testid="button-post-comment"
                >
                  {commentMutation.isPending ? "Publicando..." : "Publicar comentario"}
                </Button>
              </form>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {comments.map((comment: any) => (
                <div key={comment.id} className="flex space-x-3 p-4 bg-muted/30 rounded-lg">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0">
                    {comment.userProfileImage ? (
                      <img 
                        src={comment.userProfileImage} 
                        alt={comment.userName}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="text-secondary-foreground text-sm font-medium">
                        {comment.userName?.charAt(0) || '?'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-foreground text-sm">
                        {comment.userName || comment.userAlias}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(comment.createdAt), "d 'de' MMM", { locale: es })}
                      </span>
                    </div>
                    <p className="text-foreground text-sm leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}

              {comments.length === 0 && (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">💭</div>
                  <p className="text-muted-foreground">
                    Aún no hay comentarios. ¡Sé el primero en compartir tu reflexión!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
