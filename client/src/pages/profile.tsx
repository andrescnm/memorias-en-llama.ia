import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import MemoryCard from "@/components/memory-card";
import GamificationDashboard from "@/components/gamification-dashboard";
import Footer from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Settings, Award, Clock, Book, Heart } from "lucide-react";

export default function Profile() {
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const { data: userMemories = [], isLoading: memoriesLoading, error: memoriesError, refetch: refetchMemories } = useQuery<any[]>({
    queryKey: ["/api/user/memories"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: userStats, refetch: refetchStats } = useQuery<any>({
    queryKey: ["/api/user/stats"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: userBadges = [], isLoading: badgesLoading } = useQuery<any[]>({
    queryKey: ["/api/user/badges"],
    retry: false,
    enabled: isAuthenticated,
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

  useEffect(() => {
    if (memoriesError && isUnauthorizedError(memoriesError as Error)) {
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
  }, [memoriesError, toast]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-warm">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <div className="bg-card rounded-xl border border-border p-8 shadow-warm mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <User className="w-12 h-12 text-secondary-foreground" />
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl font-serif font-semibold text-foreground mb-2">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.alias || 'Usuario'
                }
              </h1>
              {user?.alias && user?.firstName && (
                <p className="text-lg text-muted-foreground mb-2">@{user.alias}</p>
              )}
              <p className="text-muted-foreground mb-4">{user?.email}</p>
              
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center space-x-1">
                  <Book className="w-4 h-4 text-primary" />
                  <span className="font-medium">{userStats?.memoriesCreated || 0}</span>
                  <span className="text-muted-foreground">memorias</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  <span className="font-medium">{userStats?.likesReceived || 0}</span>
                  <span className="text-muted-foreground">likes recibidos</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Award className="w-4 h-4 text-accent" />
                  <span className="font-medium">{userStats?.badgesEarned || 0}</span>
                  <span className="text-muted-foreground">insignias</span>
                </div>
              </div>
            </div>
            
            <Button variant="outline" className="self-start" data-testid="button-edit-profile">
              <Settings className="w-4 h-4 mr-2" />
              Editar Perfil
            </Button>
          </div>
        </div>

        {/* User Stats Dashboard */}
        <div className="mb-8">
          <GamificationDashboard stats={userStats} />
        </div>

        {/* Profile Content Tabs */}
        <Tabs defaultValue="memories" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="memories" className="flex items-center space-x-2" data-testid="tab-memories">
              <Book className="w-4 h-4" />
              <span>Mis Memorias</span>
            </TabsTrigger>
            <TabsTrigger value="timeline" className="flex items-center space-x-2" data-testid="tab-timeline">
              <Clock className="w-4 h-4" />
              <span>Línea de Tiempo</span>
            </TabsTrigger>
            <TabsTrigger value="badges" className="flex items-center space-x-2" data-testid="tab-badges">
              <Award className="w-4 h-4" />
              <span>Logros</span>
            </TabsTrigger>
          </TabsList>

          {/* My Memories Tab */}
          <TabsContent value="memories" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Mis Memorias ({userMemories.length})
              </h2>
            </div>

            {memoriesLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                    <div className="h-48 bg-muted rounded-lg mb-4"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : userMemories.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="user-memories-grid">
                {userMemories.map((memory: any) => (
                  <MemoryCard 
                    key={memory.id} 
                    memory={memory} 
                    onUpdate={refetchMemories}
                    showAuthor={false}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">📝</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Aún no has creado memorias
                </h3>
                <p className="text-muted-foreground mb-6">
                  Comienza tu viaje de recuerdos creando tu primera memoria
                </p>
                <Button 
                  onClick={() => window.history.back()}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="button-create-memory"
                >
                  <Book className="w-4 h-4 mr-2" />
                  Crear Mi Primera Memoria
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="space-y-6">
            <h2 className="text-2xl font-serif font-semibold text-foreground">
              Mi Línea de Tiempo Personal
            </h2>
            <div className="bg-card rounded-xl border border-border p-8 text-center">
              <div className="text-6xl mb-4">🕒</div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                Línea de tiempo en desarrollo
              </h3>
              <p className="text-muted-foreground">
                Pronto podrás ver todas tus memorias organizadas cronológicamente
              </p>
            </div>
          </TabsContent>

          {/* Badges Tab */}
          <TabsContent value="badges" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Mis Logros ({userBadges.length})
              </h2>
            </div>

            {badgesLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                    <div className="h-16 w-16 bg-muted rounded-full mb-4 mx-auto"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded"></div>
                  </div>
                ))}
              </div>
            ) : userBadges.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="user-badges-grid">
                {userBadges.map((userBadge: any) => (
                  <div key={userBadge.id} className="bg-card rounded-xl border border-border p-6 text-center shadow-warm">
                    <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">{userBadge.badgeIcon}</span>
                    </div>
                    <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
                      {userBadge.badgeName}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {userBadge.badgeDescription}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Obtenido el {new Date(userBadge.earnedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">🏆</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Aún no tienes logros
                </h3>
                <p className="text-muted-foreground mb-6">
                  Crea memorias, interactúa con la comunidad y gana insignias especiales
                </p>
                <Button 
                  onClick={() => window.history.back()}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="button-start-earning"
                >
                  <Award className="w-4 h-4 mr-2" />
                  Comenzar a Ganar Logros
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
