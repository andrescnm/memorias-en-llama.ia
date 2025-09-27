import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Search, 
  Plus, 
  User, 
  Settings, 
  LogOut, 
  Menu,
  Home,
  Clock,
  Award,
  ShoppingBag
} from "lucide-react";

interface NavigationProps {
  onCreateMemory?: () => void;
}

export default function Navigation({ onCreateMemory }: NavigationProps) {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { data: userStats } = useQuery<any>({
    queryKey: ["/api/user/stats"],
    retry: false,
    enabled: isAuthenticated,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const navigationItems = [
    { icon: Home, label: "Explorar", href: "/" },
    { icon: Clock, label: "Mi Línea de Tiempo", href: "/?tab=timeline" },
    { icon: ShoppingBag, label: "Velas", href: "/candles" },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center space-x-2" data-testid="link-home">
              <span className="text-primary text-2xl">🕯️</span>
              <span className="font-serif text-xl font-semibold text-foreground">
                Memorias en Llama
              </span>
            </a>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6 ml-8">
              {navigationItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors"
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>
          
          {/* Search and User Actions */}
          <div className="flex items-center space-x-4">
            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:flex relative">
              <Input
                type="text"
                placeholder="Buscar memorias..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-muted border border-border rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent w-64"
                data-testid="input-search-nav"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            </form>
            
            {isAuthenticated ? (
              <>
                {/* Create Memory Button */}
                <Button
                  onClick={onCreateMemory}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-full font-medium shadow-warm hidden sm:flex"
                  data-testid="button-create-memory-nav"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Memoria
                </Button>
                
                {/* User Profile Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2 p-2" data-testid="button-user-menu">
                      <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                        {user?.profileImageUrl ? (
                          <img 
                            src={user.profileImageUrl} 
                            alt="Profile"
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <User className="w-4 h-4 text-accent-foreground" />
                        )}
                      </div>
                      <div className="hidden md:flex flex-col text-left text-xs">
                        <span className="font-medium" data-testid="text-user-name">
                          {user?.firstName && user?.lastName 
                            ? `${user.firstName} ${user.lastName}`
                            : user?.alias || 'Usuario'
                          }
                        </span>
                        <span className="text-muted-foreground" data-testid="text-user-points">
                          {userStats?.totalPoints || 0} puntos
                        </span>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem asChild>
                      <a href="/profile" className="flex items-center" data-testid="link-profile">
                        <User className="w-4 h-4 mr-2" />
                        Mi Perfil
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <a href="/profile?tab=badges" className="flex items-center" data-testid="link-achievements">
                        <Award className="w-4 h-4 mr-2" />
                        Mis Logros
                      </a>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem data-testid="button-settings">
                      <Settings className="w-4 h-4 mr-2" />
                      Configuración
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      Cerrar Sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button 
                onClick={() => window.location.href = "/api/login"}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-full font-medium shadow-warm"
                data-testid="button-login-nav"
              >
                <User className="w-4 h-4 mr-2" />
                Iniciar Sesión
              </Button>
            )}

            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden" data-testid="button-mobile-menu">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-6 mt-6">
                  {/* Mobile Search */}
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      type="text"
                      placeholder="Buscar memorias..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-search-mobile"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  </form>

                  {/* Mobile Navigation Items */}
                  <div className="space-y-2">
                    {navigationItems.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        className="flex items-center space-x-3 px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>

                  {isAuthenticated && (
                    <>
                      <hr className="border-border" />
                      
                      {/* Mobile Create Button */}
                      <Button
                        onClick={() => {
                          onCreateMemory?.();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                        data-testid="button-create-memory-mobile"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Nueva Memoria
                      </Button>

                      {/* Mobile User Options */}
                      <div className="space-y-2">
                        <a
                          href="/profile"
                          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                          data-testid="mobile-link-profile"
                        >
                          <User className="w-5 h-5" />
                          <span>Mi Perfil</span>
                        </a>
                        <a
                          href="/profile?tab=badges"
                          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors"
                          onClick={() => setMobileMenuOpen(false)}
                          data-testid="mobile-link-achievements"
                        >
                          <Award className="w-5 h-5" />
                          <span>Mis Logros</span>
                        </a>
                        <button
                          onClick={() => {
                            handleLogout();
                            setMobileMenuOpen(false);
                          }}
                          className="flex items-center space-x-3 px-3 py-2 rounded-lg text-foreground hover:bg-muted transition-colors w-full text-left"
                          data-testid="mobile-button-logout"
                        >
                          <LogOut className="w-5 h-5" />
                          <span>Cerrar Sesión</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
