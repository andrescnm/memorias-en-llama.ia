import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart, Sparkles } from "lucide-react";

interface CandleCardProps {
  candle: any;
  isRecommended?: boolean;
}

export default function CandleCard({ candle, isRecommended = false }: CandleCardProps) {
  const { toast } = useToast();
  const [isWishlisted, setIsWishlisted] = useState(false);

  const handleAddToCart = () => {
    // TODO: Implement add to cart functionality
    toast({
      title: "Añadido al carrito",
      description: `${candle.name} ha sido añadido a tu carrito`,
    });
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast({
      title: isWishlisted ? "Removido de favoritos" : "Añadido a favoritos",
      description: `${candle.name} ${isWishlisted ? 'removido de' : 'añadido a'} tu lista de deseos`,
    });
  };

  const formatPrice = (priceInCents: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(priceInCents / 100);
  };

  const formatRating = (rating: number) => {
    return (rating / 100).toFixed(1);
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-warm hover:shadow-lg transition-all duration-300" data-testid={`candle-card-${candle.id}`}>
      <div className="relative p-6">
        {/* Candle Image */}
        <div className="relative mb-4">
          <img 
            src={candle.imageUrl || "https://images.unsplash.com/photo-1603006905003-be475563bc59?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"} 
            alt={candle.name}
            className="w-full h-48 object-cover rounded-lg candle-glow"
          />
          
          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-2">
            {isRecommended && (
              <Badge className="bg-primary/90 text-primary-foreground" data-testid="badge-recommended">
                <Sparkles className="w-3 h-3 mr-1" />
                Recomendada
              </Badge>
            )}
            {candle.isNew && (
              <Badge variant="destructive" data-testid="badge-new">
                Nuevo
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 w-8 h-8 rounded-full bg-background/80 hover:bg-background"
            onClick={handleWishlist}
            data-testid={`button-wishlist-${candle.id}`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current text-red-500' : 'text-muted-foreground'}`} />
          </Button>
        </div>
      </div>
      
      <div className="px-6 pb-6">
        {/* Emotion Tags */}
        {candle.emotions && candle.emotions.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {candle.emotions.slice(0, 2).map((emotion: any) => (
              <span 
                key={emotion}
                className="text-xs px-2 py-1 rounded-full bg-secondary/20 text-secondary-foreground"
              >
                {emotion}
              </span>
            ))}
            {candle.emotions.length > 2 && (
              <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                +{candle.emotions.length - 2}
              </span>
            )}
          </div>
        )}
        
        {/* Candle Name */}
        <h3 className="font-serif text-xl font-semibold text-foreground mb-2" data-testid={`candle-name-${candle.id}`}>
          {candle.name}
        </h3>
        
        {/* Description */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
          {candle.description || "Una vela aromática cuidadosamente elaborada para evocar emociones especiales."}
        </p>

        {/* Scents */}
        {candle.scents && candle.scents.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Aromas:</p>
            <p className="text-sm text-foreground">
              {candle.scents.slice(0, 3).join(", ")}
              {candle.scents.length > 3 && " y más..."}
            </p>
          </div>
        )}
        
        {/* Price and Rating */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-2xl font-bold text-primary" data-testid={`candle-price-${candle.id}`}>
            {formatPrice(candle.price)}
          </div>
          {candle.rating > 0 && (
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm text-muted-foreground">
                {formatRating(candle.rating)} ({candle.reviewCount || 0})
              </span>
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="space-y-2">
          <Button 
            onClick={handleAddToCart}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-warm"
            data-testid={`button-add-to-cart-${candle.id}`}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Agregar al Carrito
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full"
            data-testid={`button-view-details-${candle.id}`}
          >
            Ver Detalles
          </Button>
        </div>
      </div>
    </div>
  );
}
