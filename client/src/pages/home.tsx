import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import MemoryCard from "@/components/memory-card";
import Timeline from "@/components/timeline";
import CreateMemoryModal from "@/components/create-memory-modal";
import GamificationDashboard from "@/components/gamification-dashboard";
import { Button } from "@/components/ui/button";
import { Plus, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmotion, setSelectedEmotion] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("feed");

  const { data: memories = [], isLoading: memoriesLoading, error: memoriesError, refetch: refetchMemories } = useQuery<any[]>({
    queryKey: ["/api/memories"],
    retry: false,
  });

  const { data: emotions = [] } = useQuery<any[]>({
    queryKey: ["/api/emotions"],
    retry: false,
  });

  const { data: userStats, refetch: refetchStats } = useQuery({
    queryKey: ["/api/user/stats"],
    retry: false,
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

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement search with filters
    console.log("Searching for:", searchQuery, "emotion:", selectedEmotion);
  };

  const handleMemoryCreated = () => {
    setShowCreateModal(false);
    refetchMemories();
    refetchStats();
    toast({
      title: "¡Memoria creada!",
      description: "Tu memoria ha sido guardada exitosamente.",
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-warm">
      <Navigation onCreateMemory={() => setShowCreateModal(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Stats Dashboard */}
        <div className="mb-8">
          <GamificationDashboard stats={userStats} />
        </div>

        {/* Search and Filter Section */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-warm mb-8">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar memorias, lugares, emociones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search"
              />
            </div>
            
            <Select value={selectedEmotion} onValueChange={setSelectedEmotion}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-emotion">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar por emoción" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las emociones</SelectItem>
                {emotions.map((emotion: any) => (
                  <SelectItem key={emotion.id} value={emotion.id}>
                    {emotion.icon} {emotion.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button type="submit" className="w-full md:w-auto" data-testid="button-search">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </form>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 mb-8 bg-muted/50 rounded-lg p-1">
          <button
            onClick={() => setActiveTab("feed")}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "feed"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-feed"
          >
            📱 Feed de Memorias
          </button>
          <button
            onClick={() => setActiveTab("timeline")}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === "timeline"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-timeline"
          >
            🕒 Mi Línea de Tiempo
          </button>
        </div>

        {/* Content based on active tab */}
        {activeTab === "feed" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Memorias de la Comunidad
              </h2>
              <div className="text-sm text-muted-foreground">
                {memories.length} memorias encontradas
              </div>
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
            ) : memories.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="memories-grid">
                {memories.map((memory: any) => (
                  <MemoryCard 
                    key={memory.id} 
                    memory={memory} 
                    onUpdate={refetchMemories}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">📖</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No hay memorias aún
                </h3>
                <p className="text-muted-foreground mb-6">
                  Sé el primero en compartir una memoria con la comunidad
                </p>
                <Button 
                  onClick={() => setShowCreateModal(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="button-create-first-memory"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Primera Memoria
                </Button>
              </div>
            )}
          </div>
        )}

        {activeTab === "timeline" && (
          <div>
            <h2 className="text-2xl font-serif font-semibold text-foreground mb-6">
              Mi Línea de Tiempo Personal
            </h2>
            <Timeline />
          </div>
        )}
      </main>

      {/* Floating Create Button */}
      <Button
        onClick={() => setShowCreateModal(true)}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg hover:shadow-xl bg-primary hover:bg-primary/90 text-primary-foreground"
        data-testid="button-floating-create"
      >
        <Plus className="w-6 h-6" />
      </Button>

      {/* Create Memory Modal */}
      <CreateMemoryModal 
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onMemoryCreated={handleMemoryCreated}
      />
    </div>
  );
}
