import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  Book, 
  Heart, 
  Award, 
  Star, 
  Users, 
  Trophy,
  Target,
  Calendar
} from "lucide-react";

interface GamificationDashboardProps {
  stats?: any;
}

export default function GamificationDashboard({ stats }: GamificationDashboardProps) {
  const { isAuthenticated } = useAuth();

  const { data: userBadges = [] } = useQuery<any[]>({
    queryKey: ["/api/user/badges"],
    retry: false,
    enabled: isAuthenticated,
  });

  const { data: challenges = [] } = useQuery<any[]>({
    queryKey: ["/api/challenges"],
    retry: false,
  });

  const { data: userChallenges = [] } = useQuery<any[]>({
    queryKey: ["/api/user/challenges"],
    retry: false,
    enabled: isAuthenticated,
  });

  if (!isAuthenticated || !stats) {
    return null;
  }

  const completedChallengeIds = userChallenges.map((uc: any) => uc.challengeId);
  const activeChallenges = challenges.filter((c: any) => !completedChallengeIds.includes(c.id));

  // Calculate next level progress (every 1000 points is a new level)
  const currentLevel = Math.floor(stats.totalPoints / 1000) + 1;
  const pointsInCurrentLevel = stats.totalPoints % 1000;
  const progressToNextLevel = (pointsInCurrentLevel / 1000) * 100;

  return (
    <div className="space-y-6" data-testid="gamification-dashboard">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Points */}
        <Card className="shadow-warm">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Flame className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-1" data-testid="stat-total-points">
              {stats.totalPoints.toLocaleString()}
            </h3>
            <p className="text-muted-foreground text-sm">Puntos Totales</p>
            <div className="mt-2">
              <Badge variant="secondary" className="text-xs">
                Nivel {currentLevel}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Memories Created */}
        <Card className="shadow-warm">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Book className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-1" data-testid="stat-memories-created">
              {stats.memoriesCreated}
            </h3>
            <p className="text-muted-foreground text-sm">Memorias Creadas</p>
          </CardContent>
        </Card>

        {/* Likes Received */}
        <Card className="shadow-warm">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-1" data-testid="stat-likes-received">
              {stats.likesReceived}
            </h3>
            <p className="text-muted-foreground text-sm">Likes Recibidos</p>
          </CardContent>
        </Card>

        {/* Badges Earned */}
        <Card className="shadow-warm">
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-1" data-testid="stat-badges-earned">
              {stats.badgesEarned}
            </h3>
            <p className="text-muted-foreground text-sm">Insignias Ganadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Level Progress */}
      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Star className="w-5 h-5 text-primary" />
            <span>Progreso al Siguiente Nivel</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Nivel {currentLevel}</span>
              <span className="text-sm text-muted-foreground">
                {pointsInCurrentLevel}/1000 puntos
              </span>
            </div>
            <Progress value={progressToNextLevel} className="h-3" />
            <p className="text-xs text-muted-foreground">
              {1000 - pointsInCurrentLevel} puntos para el siguiente nivel
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Badges */}
        <Card className="shadow-warm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Trophy className="w-5 h-5 text-accent" />
                <span>Logros Recientes</span>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <a href="/profile?tab=badges" data-testid="link-view-all-badges">
                  Ver todos
                </a>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userBadges.length > 0 ? (
              <div className="space-y-3" data-testid="recent-badges">
                {userBadges.slice(0, 3).map((userBadge: any) => (
                  <div key={userBadge.id} className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg">
                    <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                      <span className="text-lg">{userBadge.badgeIcon || '🏆'}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground text-sm">
                        {userBadge.badgeName}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {userBadge.badgeDescription}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Nuevo
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Trophy className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  Aún no tienes logros. ¡Crea memorias para comenzar!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Challenges */}
        <Card className="shadow-warm">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5 text-primary" />
              <span>Desafíos Activos</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activeChallenges.length > 0 ? (
              <div className="space-y-3" data-testid="active-challenges">
                {activeChallenges.slice(0, 3).map((challenge: any) => (
                  <div key={challenge.id} className="p-3 border border-border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-foreground text-sm">
                        {challenge.title}
                      </h4>
                      <Badge variant="outline" className="text-xs">
                        +{challenge.pointsReward} pts
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">
                      {challenge.prompt}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        <span>
                          Hasta {new Date(challenge.endDate).toLocaleDateString()}
                        </span>
                      </div>
                      <Button size="sm" variant="outline" className="text-xs">
                        Participar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <Target className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">
                  No hay desafíos activos en este momento.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-warm">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-secondary" />
            <span>Formas de Ganar Puntos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-primary/5 rounded-lg">
              <Book className="w-8 h-8 text-primary mx-auto mb-2" />
              <h4 className="font-medium text-foreground mb-1">Crear Memorias</h4>
              <p className="text-xs text-muted-foreground mb-2">+10 puntos por memoria</p>
            </div>
            
            <div className="text-center p-4 bg-secondary/5 rounded-lg">
              <Heart className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <h4 className="font-medium text-foreground mb-1">Dar Likes</h4>
              <p className="text-xs text-muted-foreground mb-2">+2 puntos por like</p>
            </div>
            
            <div className="text-center p-4 bg-accent/5 rounded-lg">
              <Users className="w-8 h-8 text-accent mx-auto mb-2" />
              <h4 className="font-medium text-foreground mb-1">Comentar</h4>
              <p className="text-xs text-muted-foreground mb-2">+5 puntos por comentario</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
