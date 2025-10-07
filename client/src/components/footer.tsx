export default function Footer() {
  return (
    <footer className="bg-foreground text-background py-12 px-4 sm:px-6 lg:px-8 mt-16">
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
              <li><a href="/profile" className="text-background/70 hover:text-background transition-colors text-sm">Mi Perfil</a></li>
              <li><a href="/candles" className="text-background/70 hover:text-background transition-colors text-sm">Catálogo de Velas</a></li>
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
  );
}
