import { Router } from 'express';
import { prisma } from '../../config/db.js';

const router = Router();

// Get homepage content
router.get('/homepage', async (req, res, next) => {
  try {
    // Try to get content from database first
    const contentRows = await prisma.content.findMany({
      where: { page: 'homepage' }
    });
    
    if (contentRows.length > 0) {
      // Convert database rows to object format
      const content = {};
      contentRows.forEach(row => {
        if (!content[row.section]) content[row.section] = {};
        content[row.section][row.key] = row.value;
      });
      
      // Transform to expected format
      const result = {
        heroTitle: content.hero?.title || "Stay in the midst of nature",
        heroSubtitle: content.hero?.subtitle || "Where Comfort Meets Affordability in the Heart of Negombo",
        aboutText: content.about?.text || "Located just a 9-minute walk from Browns Beach, Yash Rest Inn offers comfortable rooms equipped with a bidet, shower, and complimentary toiletries. The inn also features an on-site restaurant serving affordable breakfast, lunch, and dinner.",
        features: content.features ? JSON.parse(content.features.value || '[]') : [
          "9-minute walk from Browns Beach",
          "Comfortable rooms with modern amenities",
          "On-site restaurant with affordable dining",
          "Complimentary toiletries and services"
        ]
      };
      
      res.json(result);
    } else {
      // Fallback to static content
      const content = {
        heroTitle: "Stay in the midst of nature",
        heroSubtitle: "Where Comfort Meets Affordability in the Heart of Negombo",
        aboutText: "Located just a 9-minute walk from Browns Beach, Yash Rest Inn offers comfortable rooms equipped with a bidet, shower, and complimentary toiletries. The inn also features an on-site restaurant serving affordable breakfast, lunch, and dinner.",
        features: [
          "9-minute walk from Browns Beach",
          "Comfortable rooms with modern amenities",
          "On-site restaurant with affordable dining",
          "Complimentary toiletries and services"
        ]
      };
      
      res.json(content);
    }
  } catch (e) { next(e); }
});

// Update homepage content
router.put('/homepage', async (req, res, next) => {
  try {
    const { heroTitle, heroSubtitle, aboutText, features } = req.body || {};
    
    // Update or create content in database
    const contentUpdates = [];
    
    if (heroTitle) {
      contentUpdates.push(
        (async () => {
          const existing = await prisma.content.findFirst({
            where: { page: 'homepage', section: 'hero', key: 'title' }
          });
          if (existing) {
            return prisma.content.update({
              where: { id: existing.id },
              data: { value: heroTitle }
            });
          } else {
            return prisma.content.create({
              data: { page: 'homepage', section: 'hero', key: 'title', value: heroTitle }
            });
          }
        })()
      );
    }
    
    if (heroSubtitle) {
      contentUpdates.push(
        (async () => {
          const existing = await prisma.content.findFirst({
            where: { page: 'homepage', section: 'hero', key: 'subtitle' }
          });
          if (existing) {
            return prisma.content.update({
              where: { id: existing.id },
              data: { value: heroSubtitle }
            });
          } else {
            return prisma.content.create({
              data: { page: 'homepage', section: 'hero', key: 'subtitle', value: heroSubtitle }
            });
          }
        })()
      );
    }
    
    if (aboutText) {
      contentUpdates.push(
        (async () => {
          const existing = await prisma.content.findFirst({
            where: { page: 'homepage', section: 'about', key: 'text' }
          });
          if (existing) {
            return prisma.content.update({
              where: { id: existing.id },
              data: { value: aboutText }
            });
          } else {
            return prisma.content.create({
              data: { page: 'homepage', section: 'about', key: 'text', value: aboutText }
            });
          }
        })()
      );
    }
    
    if (features) {
      contentUpdates.push(
        (async () => {
          const existing = await prisma.content.findFirst({
            where: { page: 'homepage', section: 'features', key: 'list' }
          });
          if (existing) {
            return prisma.content.update({
              where: { id: existing.id },
              data: { value: JSON.stringify(features) }
            });
          } else {
            return prisma.content.create({
              data: { page: 'homepage', section: 'features', key: 'list', value: JSON.stringify(features) }
            });
          }
        })()
      );
    }
    
    await Promise.all(contentUpdates);
    
    const updatedContent = {
      heroTitle: heroTitle || "Stay in the midst of nature",
      heroSubtitle: heroSubtitle || "Where Comfort Meets Affordability in the Heart of Negombo",
      aboutText: aboutText || "Located just a 9-minute walk from Browns Beach...",
      features: features || []
    };
    
    res.json({ message: 'Homepage content updated successfully', content: updatedContent });
  } catch (e) { next(e); }
});

// Get gallery images
router.get('/gallery', async (req, res, next) => {
  try {
    // For now, return static gallery - in production, this would come from database
    const images = [
      {
        id: 1,
        url: 'assets/images/room1.jpg',
        title: 'Single Room',
        description: 'Comfortable single room with modern amenities',
        category: 'rooms',
        isActive: true
      },
      {
        id: 2,
        url: 'assets/images/room2.jpg',
        title: 'Luxury Double Room',
        description: 'Spacious double room with luxury features',
        category: 'rooms',
        isActive: true
      },
      {
        id: 3,
        url: 'assets/images/room3.jpg',
        title: 'Deluxe Triple Room',
        description: 'Family-friendly triple room with extra space',
        category: 'rooms',
        isActive: true
      }
    ];
    
    res.json(images);
  } catch (e) { next(e); }
});

// Upload gallery image
router.post('/gallery', async (req, res, next) => {
  try {
    const { title, description, category = 'general' } = req.body || {};
    
    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }
    
    // In production, this would handle file upload and save to database
    const newImage = {
      id: Date.now(),
      url: 'assets/images/uploaded-image.jpg', // This would be the actual uploaded file path
      title,
      description: description || '',
      category,
      isActive: true,
      createdAt: new Date().toISOString()
    };
    
    res.status(201).json({ message: 'Image uploaded successfully', image: newImage });
  } catch (e) { next(e); }
});

// Update gallery image
router.put('/gallery/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, description, category, isActive } = req.body || {};
    
    // In production, this would update the database
    const updatedImage = {
      id,
      title: title || 'Updated Image',
      description: description || '',
      category: category || 'general',
      isActive: isActive !== undefined ? isActive : true
    };
    
    res.json({ message: 'Image updated successfully', image: updatedImage });
  } catch (e) { next(e); }
});

// Delete gallery image
router.delete('/gallery/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    
    // In production, this would delete from database and remove file
    res.json({ message: 'Image deleted successfully' });
  } catch (e) { next(e); }
});

// Get room content
router.get('/rooms', async (req, res, next) => {
  try {
    const content = {
      pageTitle: "Our Accommodations",
      pageDescription: "Choose from our comfortable and affordable room options",
      rooms: [
        {
          id: 1,
          name: "Single Room",
          description: "Perfect for solo travelers",
          features: ["AC/Non-AC options", "Private bathroom", "Free WiFi"]
        },
        {
          id: 2,
          name: "Luxury Double Room",
          description: "Ideal for couples",
          features: ["AC/Non-AC options", "Private bathroom", "Free WiFi", "Mini fridge"]
        },
        {
          id: 3,
          name: "Deluxe Triple Room",
          description: "Great for families",
          features: ["AC/Non-AC options", "Private bathroom", "Free WiFi", "Extra bedding"]
        }
      ]
    };
    
    res.json(content);
  } catch (e) { next(e); }
});

// Update room content
router.put('/rooms', async (req, res, next) => {
  try {
    const { pageTitle, pageDescription, rooms } = req.body || {};
    
    // In production, this would update the database
    res.json({ message: 'Room content updated successfully' });
  } catch (e) { next(e); }
});

// Get facilities content
router.get('/facilities', async (req, res, next) => {
  try {
    const content = {
      pageTitle: "Facilities & Services",
      pageDescription: "Enjoy our comprehensive facilities and services",
      facilities: [
        {
          name: "Restaurant",
          description: "On-site restaurant serving breakfast, lunch, and dinner",
          icon: "fas fa-utensils"
        },
        {
          name: "Free WiFi",
          description: "Complimentary high-speed internet throughout the property",
          icon: "fas fa-wifi"
        },
        {
          name: "Parking",
          description: "Free parking available for guests",
          icon: "fas fa-car"
        }
      ]
    };
    
    res.json(content);
  } catch (e) { next(e); }
});

// Update facilities content
router.put('/facilities', async (req, res, next) => {
  try {
    const { pageTitle, pageDescription, facilities } = req.body || {};
    
    // In production, this would update the database
    res.json({ message: 'Facilities content updated successfully' });
  } catch (e) { next(e); }
});

export default router;
