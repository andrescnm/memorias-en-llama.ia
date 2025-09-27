import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import CandleCard from "@/components/candle-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Sparkles, ShoppingCart } from "lucide-react";

export default function Candles() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmotion, setSelectedEmotion] = useState<string>("all");
  const [showRecommendations, setShowRecommendations] = useState(true);

  const { data: candles = [], isLoading: candlesLoading, error: candlesError } = useQuery<any[]>({
    queryKey: ["/api/candles"],
    retry: false,
  });

  const { data: emotions = [] } = useQuery<any[]>({
    queryKey: ["/api/emotions"],
    retry: false,
  });

  const { data: recommendations = [], isLoading: recommendationsLoading } = useQuery<any[]>({
    queryKey: ["/api/candles/recommendations"],
    retry: false,
    enabled: isAuthenticated && showRecommendations,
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
    if (candlesError && isUnauthorizedError(candlesError as Error)) {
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
  }, [candlesError, toast]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Filter candles based on search query and emotion
    console.log("Searching for:", searchQuery, "emotion:", selectedEmotion);
  };

  const filteredCandles = candles.filter((candle: any) => {
    const matchesSearch = !searchQuery || 
      candle.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candle.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesEmotion = selectedEmotion === "all" || 
      candle.emotionIds?.includes(selectedEmotion);
    
    return matchesSearch && matchesEmotion;
  });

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
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 bg-primary/20 text-primary-foreground rounded-full text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4 mr-2" />
            Velas Inspiradas en tus Memorias
          </div>
          
          <h1 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-4">
            Catálogo de <span className="text-primary">Velas Aromáticas</span>
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Cada recuerdo merece un aroma. Nuestras velas artesanales están diseñadas para evocar las emociones 
            de tus momentos más preciados.
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-card rounded-xl border border-border p-6 shadow-warm mb-8">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                type="text"
                placeholder="Buscar velas por nombre, aroma o descripción..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-candles"
              />
            </div>
            
            <Select value={selectedEmotion} onValueChange={setSelectedEmotion}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-emotion-filter">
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

            <Button type="submit" className="w-full md:w-auto" data-testid="button-search-candles">
              <Search className="w-4 h-4 mr-2" />
              Buscar
            </Button>
          </form>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-8 bg-muted/50 rounded-lg p-1">
          <button
            onClick={() => setShowRecommendations(true)}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              showRecommendations
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-recommendations"
          >
            ✨ Recomendadas para Ti
          </button>
          <button
            onClick={() => setShowRecommendations(false)}
            className={`flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !showRecommendations
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid="tab-all-candles"
          >
            🕯️ Todas las Velas
          </button>
        </div>

        {/* Recommendations Section */}
        {showRecommendations && isAuthenticated && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Recomendadas Basadas en tus Memorias
              </h2>
              <div className="text-sm text-muted-foreground">
                {recommendations.length} velas recomendadas
              </div>
            </div>

            {recommendationsLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                    <div className="h-48 bg-muted rounded-lg mb-4"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : recommendations.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" data-testid="recommendations-grid">
                {recommendations.map((candle: any) => (
                  <CandleCard 
                    key={candle.id} 
                    candle={candle}
                    isRecommended={true}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl border border-border mb-8">
                <div className="text-6xl mb-4">🔮</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  Crea memorias para recibir recomendaciones
                </h3>
                <p className="text-muted-foreground mb-6">
                  Nuestro sistema recomendará velas basadas en las emociones de tus memorias
                </p>
                <Button 
                  onClick={() => window.location.href = "/"}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  data-testid="button-create-memories"
                >
                  Crear Mis Primeras Memorias
                </Button>
              </div>
            )}
          </div>
        )}

        {/* All Candles Section */}
        {!showRecommendations && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-serif font-semibold text-foreground">
                Catálogo Completo
              </h2>
              <div className="text-sm text-muted-foreground">
                {filteredCandles.length} de {candles.length} velas
              </div>
            </div>

            {candlesLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-card rounded-xl border border-border p-6 animate-pulse">
                    <div className="h-48 bg-muted rounded-lg mb-4"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : filteredCandles.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="candles-grid">
                {filteredCandles.map((candle: any) => (
                  <CandleCard 
                    key={candle.id} 
                    candle={candle}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card rounded-xl border border-border">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  No se encontraron velas
                </h3>
                <p className="text-muted-foreground mb-6">
                  Intenta ajustar los filtros de búsqueda o explora todas las categorías
                </p>
                <Button 
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedEmotion("all");
                  }}
                  variant="outline"
                  data-testid="button-clear-filters"
                >
                  Limpiar Filtros
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-16 bg-gradient-to-br from-primary/10 to-accent/5 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-serif font-semibold text-foreground mb-4">
            ¿Necesitas una vela personalizada?
          </h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Creamos velas únicas basadas en tus memorias más especiales. Contáctanos para diseñar 
            una experiencia aromática completamente personalizada.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              data-testid="button-custom-candle"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Solicitar Vela Personalizada
            </Button>
            <Button 
              variant="outline"
              data-testid="button-contact-whatsapp"
            >
              📱 Contactar por WhatsApp
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
