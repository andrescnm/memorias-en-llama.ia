import { Button } from "@/components/ui/button";
import { Heart, Mountain, Leaf, Smile, Egg, Star, Shield, Cloud, User, Sparkles, Compass, UserPlus } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen gradient-warm">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <a href="/landing" className="flex items-center space-x-2">
                <div className="text-primary text-2xl">🕯️</div>
                <span className="font-serif text-xl font-semibold text-foreground">Memorias en Llama</span>
              </a>
              
              {/* Navigation Links */}
              <div className="hidden md:flex items-center space-x-6">
                <a 
                  href="/" 
                  className="text-foreground hover:text-primary transition-colors text-sm font-medium"
                  data-testid="nav-explore"
                >
                  Explorar Memorias
                </a>
                <a 
                  href="/candles" 
                  className="text-foreground hover:text-primary transition-colors text-sm font-medium"
                  data-testid="nav-candles"
                >
                  Catálogo de Velas
                </a>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button 
                onClick={handleLogin}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-full font-medium shadow-warm"
                data-testid="button-login"
              >
                <User className="w-4 h-4 mr-2" />
                Iniciar Sesión
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center px-4 py-2 bg-secondary/20 text-secondary-foreground rounded-full text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4 mr-2" />
                Donde los recuerdos nunca se apagan
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-semibold text-foreground leading-tight mb-6">
                Guarda tus <span className="text-primary">memorias</span>, revive tus <span className="text-accent">emociones</span>
              </h1>
              
              <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                Registra momentos especiales con fotos, audios y videos. Conecta con una comunidad que valora los recuerdos 
                y descubre velas aromáticas que despiertan tus sentidos.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleLogin}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-medium shadow-warm"
                  data-testid="button-start-exploring"
                >
                  <Compass className="w-4 h-4 mr-2" />
                  Comenzar a Explorar
                </Button>
                <Button 
                  onClick={handleLogin}
                  variant="outline"
                  className="bg-card hover:bg-muted text-card-foreground px-8 py-3 rounded-full font-medium border border-border"
                  data-testid="button-register"
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Registrarse Gratis
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Familia reunida compartiendo recuerdos" 
                className="rounded-2xl shadow-warm w-full h-auto"
              />
              
              {/* Floating Memory Cards */}
              <div className="absolute -top-4 -left-4 bg-card p-4 rounded-xl shadow-warm border border-border">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                    <Heart className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-foreground">Amor</span>
                </div>
                <p className="text-xs text-muted-foreground">23 memorias nuevas</p>
              </div>
              
              <div className="absolute -bottom-4 -right-4 bg-card p-4 rounded-xl shadow-warm border border-border">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center">
                    <Mountain className="w-3 h-3 text-accent" />
                  </div>
                  <span className="text-xs font-medium text-foreground">Viajes</span>
                </div>
                <p className="text-xs text-muted-foreground">Nuevas aventuras</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Memories Feed */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-card/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-4">
              Memorias de la Comunidad
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Descubre historias emotivas compartidas por nuestra comunidad. Cada recuerdo tiene el poder de inspirar y conectar.
            </p>
          </div>

          {/* Emotional Filter Tags */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium shadow-sm">
              <Heart className="w-3 h-3 mr-1 inline" />Amor (142)
            </div>
            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-full text-sm font-medium">
              <Leaf className="w-3 h-3 mr-1 inline" />Nostalgia (89)
            </div>
            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-full text-sm font-medium">
              <Smile className="w-3 h-3 mr-1 inline" />Alegría (156)
            </div>
            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-full text-sm font-medium">
              <Egg className="w-3 h-3 mr-1 inline" />Calma (73)
            </div>
            <div className="bg-muted text-muted-foreground px-4 py-2 rounded-full text-sm font-medium">
              <Mountain className="w-3 h-3 mr-1 inline" />Aventura (95)
            </div>
          </div>

          {/* Sample Memory Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Sample Memory Card 1 */}
            <article className="memory-card bg-card rounded-xl border border-border overflow-hidden transition-all duration-300 hover:shadow-warm">
              <div className="relative">
                <img 
                  src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" 
                  alt="Atardecer en la playa" 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-3 right-3 bg-primary/90 text-primary-foreground px-2 py-1 rounded-full text-xs font-medium">
                  <Heart className="w-3 h-3 mr-1 inline" />Amor
                </div>
              </div>
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-secondary-foreground" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">María Elena</h4>
                    <p className="text-xs text-muted-foreground">Hace 2 horas</p>
                  </div>
                </div>
                
                <h3 className="font-serif text-lg font-semibold text-foreground mb-2">
                  Nuestra luna de miel en Cartagena
                </h3>
                
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                  El momento exacto cuando supimos que este viaje sería perfecto. La brisa del mar, 
                  nuestras manos entrelazadas y esa promesa de amor eterno...
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1 text-muted-foreground">
                      <Heart className="w-4 h-4" />
                      <span className="text-sm">34</span>
                    </div>
                    <div className="flex items-center space-x-1 text-muted-foreground">
                      <span className="text-sm">💬</span>
                      <span className="text-sm">7</span>
                    </div>
                  </div>
                  <Button 
                    onClick={handleLogin}
                    variant="ghost" 
                    size="sm"
                    className="text-primary hover:text-primary/80"
                    data-testid="button-read-more"
                  >
                    Leer más
                  </Button>
                </div>
              </div>
            </article>

            {/* Add more sample cards as needed */}
          </div>

          <div className="text-center mt-12">
            <Button 
              onClick={handleLogin}
              variant="outline"
              className="bg-muted hover:bg-secondary text-muted-foreground hover:text-secondary-foreground px-8 py-3 rounded-full font-medium border border-border"
              data-testid="button-view-more"
            >
              Ver Más Memorias
            </Button>
          </div>
        </div>
      </section>

      {/* Community Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-secondary/10 to-accent/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-4">
              Únete a Nuestra Comunidad
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Conecta con personas que valoran los recuerdos. Comparte, comenta y descubre historias que tocarán tu corazón.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">¿Por qué unirse a Memorias en Llama?</h3>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mt-1">
                    <Shield className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Privacidad Total</h4>
                    <p className="text-muted-foreground text-sm">Tú decides qué memorias son privadas, familiares o públicas. Control completo sobre tu información.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-secondary/20 rounded-full flex items-center justify-center mt-1">
                    <Heart className="w-4 h-4 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Comunidad Empática</h4>
                    <p className="text-muted-foreground text-sm">Una comunidad que entiende el valor de los recuerdos y las emociones auténticas.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-accent/20 rounded-full flex items-center justify-center mt-1">
                    <Cloud className="w-4 h-4 text-accent" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Backup Seguro</h4>
                    <p className="text-muted-foreground text-sm">Tus memorias están encriptadas y respaldadas en la nube. Nunca las perderás.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center mt-1">
                    <span className="text-primary text-sm">🕯️</span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-2">Experiencia Sensorial</h4>
                    <p className="text-muted-foreground text-sm">Conecta tus memorias digitales con aromas reales que evocan emociones.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400" 
                alt="Comunidad compartiendo historias" 
                className="rounded-2xl shadow-warm w-full h-auto"
              />
              
              {/* Floating testimonial */}
              <div className="absolute -bottom-6 -left-6 bg-card p-6 rounded-xl shadow-warm border border-border max-w-xs">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div>
                    <span className="font-medium text-foreground text-sm">Laura Gómez</span>
                    <p className="text-xs text-muted-foreground">Usuario desde 2023</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground italic">
                  "Esta app me ayudó a preservar los recuerdos de mi abuela. Ahora tengo su voz grabada cocinando conmigo."
                </p>
              </div>
            </div>
          </div>

          {/* Registration CTA */}
          <div className="text-center">
            <div className="bg-card rounded-2xl border border-border p-8 shadow-warm max-w-2xl mx-auto">
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-4">
                Comienza tu viaje de memorias hoy
              </h3>
              <p className="text-muted-foreground mb-6">
                Únete a miles de personas que ya están preservando sus momentos más preciados.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={handleLogin}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 rounded-full font-medium shadow-warm"
                  data-testid="button-register-email"
                >
                  <span className="mr-2">📧</span>Registrarse Gratis
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground mt-4">
                Es gratis y siempre lo será. Sin compromisos, cancela cuando quieras.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <span className="text-primary text-2xl">🕯️</span>
                <span className="font-serif text-xl font-semibold">Memorias en Llama</span>
              </div>
              <p className="text-background/70 text-sm leading-relaxed mb-4">
                Donde los recuerdos se convierten en fuego vivo. Preservamos tus momentos más preciados 
                y los conectamos con experiencias sensoriales únicas.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Enlaces Rápidos</h4>
              <ul className="space-y-2">
                <li><a href="/" className="text-background/70 hover:text-background transition-colors text-sm">Explorar Memorias</a></li>
                <li><a href="/candles" className="text-background/70 hover:text-background transition-colors text-sm">Catálogo de Velas</a></li>
                <li><button onClick={handleLogin} className="text-background/70 hover:text-background transition-colors text-sm">Crear Memoria</button></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Soporte</h4>
              <ul className="space-y-2">
                <li><a href="#" className="text-background/70 hover:text-background transition-colors text-sm">Centro de Ayuda</a></li>
                <li><a href="#" className="text-background/70 hover:text-background transition-colors text-sm">Política de Privacidad</a></li>
                <li><a href="#" className="text-background/70 hover:text-background transition-colors text-sm">Términos de Servicio</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Contacto</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-green-400">📱</span>
                  <span className="text-background/70 text-sm">+57 300 123 4567</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-primary">📧</span>
                  <span className="text-background/70 text-sm">hola@memoriasenllama.co</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-accent mt-1">📍</span>
                  <span className="text-background/70 text-sm">Bogotá, Colombia</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-background/20 pt-8 text-center">
            <p className="text-background/70 text-sm">
              © 2024 Memorias en Llama. Todos los derechos reservados. Hecho con ❤️ para preservar tus recuerdos.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
