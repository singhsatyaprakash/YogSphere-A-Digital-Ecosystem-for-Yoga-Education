function WhatsAppGlyph() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M16.004 0h-.008C7.174 0 0 7.176 0 16c0 3.5 1.128 6.744 3.048 9.376L1.05 31.3l6.128-1.96A15.9 15.9 0 0 0 16.004 32C24.826 32 32 24.822 32 16S24.826 0 16.004 0zm9.31 22.6c-.386 1.09-1.92 1.994-3.142 2.258-.836.178-1.928.32-5.604-1.204-4.7-1.948-7.726-6.724-7.962-7.034-.226-.31-1.9-2.53-1.9-4.826 0-2.296 1.166-3.424 1.636-3.904.386-.394.99-.574 1.57-.574.188 0 .356.01.508.018.45.02.676.046.972.752.368.884 1.264 3.18 1.372 3.412.11.232.22.546.03.856-.178.32-.334.492-.566.756-.232.264-.44.466-.672.75-.212.248-.452.514-.184.97.268.446 1.192 1.966 2.56 3.184 1.766 1.574 3.222 2.062 3.724 2.272.372.154.816.118 1.09-.178.348-.378.778-1.006 1.216-1.626.31-.442.702-.498 1.114-.34.42.148 2.664 1.256 3.12 1.484.456.23.756.34.868.53.11.19.11 1.096-.276 2.184z" />
    </svg>
  );
}

export function FloatingWhatsApp() {
  return (
    <a
      href="https://wa.me/919286477047"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-wa-green text-white shadow-[0_10px_28px_-6px_rgba(37,211,102,0.6)] ring-1 ring-white/30 transition-transform duration-300 hover:scale-110 hover:bg-wa-green-dark md:right-6 lg:bottom-6"
    >
      <WhatsAppGlyph />
    </a>
  );
}
