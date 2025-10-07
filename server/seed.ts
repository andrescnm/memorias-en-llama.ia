import { db } from './db';
import { emotions, badges, candles } from '@shared/schema';

async function seedData() {
  console.log('🌱 Seeding initial data...');

  // Seed emotions
  const emotionData = [
    { name: 'Alegría', icon: '😊', color: '#FFD700', description: 'Momentos de felicidad y gozo' },
    { name: 'Amor', icon: '❤️', color: '#FF6B6B', description: 'Sentimientos de cariño y afecto' },
    { name: 'Nostalgia', icon: '🍂', color: '#8B7355', description: 'Recuerdos del pasado con añoranza' },
    { name: 'Calma', icon: '🕊️', color: '#87CEEB', description: 'Momentos de paz y tranquilidad' },
    { name: 'Aventura', icon: '🏔️', color: '#228B22', description: 'Experiencias emocionantes y exploratorias' },
    { name: 'Melancolía', icon: '🌙', color: '#4682B4', description: 'Sentimientos agridulces y contemplativos' },
    { name: 'Esperanza', icon: '🌅', color: '#FFA500', description: 'Momentos de optimismo y expectativa' },
    { name: 'Gratitud', icon: '🙏', color: '#DDA0DD', description: 'Agradecimiento y reconocimiento' }
  ];

  try {
    await db.insert(emotions).values(emotionData).onConflictDoNothing();
    console.log('✅ Emotions seeded');
  } catch (error) {
    console.log('ℹ️ Emotions already exist or error:', error);
  }

  // Seed badges
  const badgeData = [
    {
      name: 'Primera Memoria',
      description: 'Creaste tu primera memoria',
      icon: '🎯',
      criteria: { memoriesCount: 1 },
      pointsReward: 50
    },
    {
      name: 'Narrador',
      description: 'Creaste 10 memorias',
      icon: '📖',
      criteria: { memoriesCount: 10 },
      pointsReward: 200
    },
    {
      name: 'Querido por la Comunidad',
      description: 'Recibiste 100 likes',
      icon: '💖',
      criteria: { likesReceived: 100 },
      pointsReward: 300
    },
    {
      name: 'Social',
      description: 'Escribiste 50 comentarios',
      icon: '💬',
      criteria: { commentsWritten: 50 },
      pointsReward: 150
    },
    {
      name: 'Explorador de Emociones',
      description: 'Usaste todas las etiquetas emocionales',
      icon: '🎨',
      criteria: { emotionsUsed: 8 },
      pointsReward: 100
    }
  ];

  try {
    await db.insert(badges).values(badgeData).onConflictDoNothing();
    console.log('✅ Badges seeded');
  } catch (error) {
    console.log('ℹ️ Badges already exist or error:', error);
  }

  // Get emotion IDs for candle associations
  const emotionRecords = await db.select().from(emotions);
  const emotionMap: Record<string, string> = {};
  emotionRecords.forEach(emotion => {
    emotionMap[emotion.name.toLowerCase()] = emotion.id;
  });

  // Seed sample candles with actual emotion IDs
  const candleData = [
    {
      name: 'Atardecer de Nostalgia',
      description: 'Una vela con aromas de vainilla y canela que evoca recuerdos cálidos del pasado',
      price: 4500000, // $45,000 COP in cents
      imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300',
      scents: ['Vainilla', 'Canela', 'Madera de cedro'],
      emotionIds: [emotionMap['nostalgia'], emotionMap['calma']].filter(Boolean),
      rating: 480, // 4.8 stars * 100
      reviewCount: 23,
      isActive: true
    },
    {
      name: 'Jardín de Alegría',
      description: 'Aromas frescos de jazmín y limón que despiertan momentos de felicidad',
      price: 3800000, // $38,000 COP in cents
      imageUrl: 'https://images.unsplash.com/photo-1544027993-37dbfe43562a?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300',
      scents: ['Jazmín', 'Limón', 'Hierba fresca'],
      emotionIds: [emotionMap['alegría'], emotionMap['esperanza']].filter(Boolean),
      rating: 450, // 4.5 stars * 100
      reviewCount: 18,
      isActive: true
    },
    {
      name: 'Corazón Ardiente',
      description: 'Rosa y sándalo para esos recuerdos llenos de amor y pasión',
      price: 5200000, // $52,000 COP in cents
      imageUrl: 'https://images.unsplash.com/photo-1602874801006-c956ef5a6725?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300',
      scents: ['Rosa roja', 'Sándalo', 'Almizcle suave'],
      emotionIds: [emotionMap['amor'], emotionMap['gratitud']].filter(Boolean),
      rating: 495, // 4.95 stars * 100
      reviewCount: 31,
      isActive: true
    }
  ];

  try {
    await db.insert(candles).values(candleData).onConflictDoNothing();
    console.log('✅ Candles seeded');
  } catch (error) {
    console.log('ℹ️ Candles already exist or error:', error);
  }

  console.log('🎉 Database seeding completed!');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedData().catch(console.error);
}

export { seedData };