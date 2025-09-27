import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Calendar, MapPin, Heart, Smile, Leaf, Mountain } from "lucide-react";

export default function Timeline() {
  const { isAuthenticated } = useAuth();

  const { data: userMemories = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/user/memories"],
    retry: false,
    enabled: isAuthenticated,
  });

  // Sort memories by memory date (or creation date as fallback)
  const sortedMemories = [...userMemories].sort((a: any, b: any) => {
    const dateA = new Date(a.memoryDate || a.createdAt);
    const dateB = new Date(b.memoryDate || b.createdAt);
    return dateB.getTime() - dateA.getTime();
  });

  const getEmotionIcon = (emotions: any[]) => {
    if (!emotions || emotions.length === 0) return "💭";
    
    const emotion = emotions[0];
    const iconMap: { [key: string]: any } = {
      'amor': Heart,
      'alegría': Smile, 
      'nostalgia': Leaf,
      'aventura': Mountain,
      'calma': '🕊️'
    };
    
    const IconComponent = iconMap[emotion.name.toLowerCase()];
    return IconComponent ? IconComponent : emotion.icon;
  };

  const getEmotionColor = (emotions: any[]) => {
    if (!emotions || emotions.length === 0) return "hsl(var(--muted))";
    return emotions[0].color || "hsl(var(--primary))";
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-1/2 transform -translate-x-px h-full w-0.5 bg-gradient-to-b from-primary via-secondary to-accent"></div>

          {/* Loading Timeline Items */}
          <div className="space-y-12">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="relative flex items-center animate-pulse">
                <div className="flex-1 pr-8">
                  <div className="bg-card rounded-xl border border-border p-6 shadow-warm">
                    <div className="h-4 bg-muted rounded mb-3"></div>
                    <div className="h-6 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
                
                <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-muted rounded-full border-4 border-background"></div>
                
                <div className="flex-1 pl-8">
                  <div className="h-28 bg-muted rounded-xl w-40"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (sortedMemories.length === 0) {
    return (
      <div className="text-center py-12 bg-card rounded-xl border border-border">
        <div className="text-6xl mb-4">🕒</div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Tu línea de tiempo está vacía
        </h3>
        <p className="text-muted-foreground mb-6">
          Crea algunas memorias para ver tu historia personal organizada cronológicamente
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto" data-testid="timeline-container">
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-1/2 transform -translate-x-px h-full w-0.5 bg-gradient-to-b from-primary via-secondary to-accent"></div>

        {/* Timeline Items */}
        <div className="space-y-12">
          {sortedMemories.map((memory: any, index) => {
            const isLeft = index % 2 === 0;
            const emotionColor = getEmotionColor(memory.emotions);
            const EmotionIcon = getEmotionIcon(memory.emotions);
            
            return (
              <div key={memory.id} className="relative flex items-center" data-testid={`timeline-item-${memory.id}`}>
                {isLeft ? (
                  <>
                    {/* Left Side Content */}
                    <div className="flex-1 pr-8 text-right">
                      <div className="bg-card rounded-xl border border-border p-6 shadow-warm hover:shadow-lg transition-shadow">
                        <div className="flex items-center justify-end space-x-2 mb-3">
                          <span className="text-sm text-muted-foreground">
                            {memory.memoryDate 
                              ? format(new Date(memory.memoryDate), "MMMM yyyy", { locale: es })
                              : format(new Date(memory.createdAt), "MMMM yyyy", { locale: es })
                            }
                          </span>
                          <div 
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: emotionColor }}
                          >
                            {typeof EmotionIcon === 'string' ? (
                              <span className="text-xs">{EmotionIcon}</span>
                            ) : (
                              <EmotionIcon className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                        
                        <h4 className="font-serif text-lg font-semibold text-foreground mb-2">
                          {memory.title}
                        </h4>
                        
                        <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
                          {memory.content}
                        </p>
                        
                        {memory.location && (
                          <div className="flex items-center justify-end space-x-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span>{memory.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Timeline Dot */}
                    <div 
                      className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full border-4 border-background shadow-warm z-10"
                      style={{ backgroundColor: emotionColor }}
                    ></div>
                    
                    {/* Right Side Media */}
                    <div className="flex-1 pl-8">
                      {memory.mediaUrls && memory.mediaUrls[0] ? (
                        <img 
                          src={memory.mediaUrls[0]} 
                          alt={memory.title}
                          className="rounded-xl shadow-warm w-40 h-28 object-cover hover:scale-105 transition-transform cursor-pointer"
                          onClick={() => window.location.href = `/memory/${memory.id}`}
                        />
                      ) : (
                        <div className="w-40 h-28 bg-muted/50 rounded-xl flex items-center justify-center">
                          <span className="text-3xl">{typeof EmotionIcon === 'string' ? EmotionIcon : '📖'}</span>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Left Side Media */}
                    <div className="flex-1 pr-8">
                      {memory.mediaUrls && memory.mediaUrls[0] ? (
                        <img 
                          src={memory.mediaUrls[0]} 
                          alt={memory.title}
                          className="rounded-xl shadow-warm w-40 h-28 object-cover ml-auto hover:scale-105 transition-transform cursor-pointer"
                          onClick={() => window.location.href = `/memory/${memory.id}`}
                        />
                      ) : (
                        <div className="w-40 h-28 bg-muted/50 rounded-xl flex items-center justify-center ml-auto">
                          <span className="text-3xl">{typeof EmotionIcon === 'string' ? EmotionIcon : '📖'}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Timeline Dot */}
                    <div 
                      className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full border-4 border-background shadow-warm z-10"
                      style={{ backgroundColor: emotionColor }}
                    ></div>
                    
                    {/* Right Side Content */}
                    <div className="flex-1 pl-8">
                      <div className="bg-card rounded-xl border border-border p-6 shadow-warm hover:shadow-lg transition-shadow">
                        <div className="flex items-center space-x-2 mb-3">
                          <div 
                            className="w-6 h-6 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: emotionColor }}
                          >
                            {typeof EmotionIcon === 'string' ? (
                              <span className="text-xs">{EmotionIcon}</span>
                            ) : (
                              <EmotionIcon className="w-3 h-3" />
                            )}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {memory.memoryDate 
                              ? format(new Date(memory.memoryDate), "MMMM yyyy", { locale: es })
                              : format(new Date(memory.createdAt), "MMMM yyyy", { locale: es })
                            }
                          </span>
                        </div>
                        
                        <h4 className="font-serif text-lg font-semibold text-foreground mb-2">
                          {memory.title}
                        </h4>
                        
                        <p className="text-muted-foreground text-sm mb-3 line-clamp-3">
                          {memory.content}
                        </p>
                        
                        {memory.location && (
                          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" />
                            <span>{memory.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
