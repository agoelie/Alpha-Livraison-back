require('dotenv').config();
const { sequelize, Restaurant, MenuItem, User } = require('../models');
const logger = require('../utils/logger');

const seedData = async () => {
  try {
    logger.info('🌱 Starting database seeding...');

    // Synchroniser la base de données
    await sequelize.sync({ force: true }); // ATTENTION: Cela supprime toutes les données!
    logger.info('✅ Database synchronized');

    // Créer un admin
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'Alpha',
      email: 'admin@alphalivraison.com',
      phone: '+22997000001',
      password: 'admin123',
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
    });
    logger.info('✅ Admin user created');

    // Créer des restaurants
    const restaurants = await Restaurant.bulkCreate([
      {
        name: 'Mama Africa',
        slug: 'mama-africa',
        description: 'Cuisine béninoise authentique avec des plats traditionnels préparés avec amour',
        cuisineType: 'beninese',
        logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300',
        coverImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
        rating: 4.8,
        totalReviews: 245,
        deliveryFee: 500,
        deliveryTime: '25-35 min',
        minOrderAmount: 2000,
        isActive: true,
        isOpen: true,
        address: 'Avenue Steinmetz, Cotonou',
        city: 'Cotonou',
        latitude: 6.3703,
        longitude: 2.3912,
        phone: '+22997111111',
        email: 'contact@mamaafrica.bj',
        tags: ['Halal', 'Traditionnel', 'Familial'],
      },
      {
        name: 'Burger Palace',
        slug: 'burger-palace',
        description: 'Les meilleurs burgers artisanaux de Cotonou',
        cuisineType: 'fast-food',
        logo: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=300',
        coverImage: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=800',
        rating: 4.5,
        totalReviews: 189,
        deliveryFee: 300,
        deliveryTime: '20-30 min',
        minOrderAmount: 1500,
        isActive: true,
        isOpen: true,
        address: 'Carrefour Akpakpa, Cotonou',
        city: 'Cotonou',
        latitude: 6.3654,
        longitude: 2.4328,
        phone: '+22997222222',
        email: 'contact@burgerpalace.bj',
        tags: ['Fast Food', 'Américain', 'Livraison rapide'],
      },
      {
        name: 'Sushi Tokyo',
        slug: 'sushi-tokyo',
        description: 'Cuisine japonaise fraîche et authentique',
        cuisineType: 'asian',
        logo: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300',
        coverImage: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800',
        rating: 4.7,
        totalReviews: 156,
        deliveryFee: 800,
        deliveryTime: '30-40 min',
        minOrderAmount: 3000,
        isActive: true,
        isOpen: true,
        address: 'Boulevard de la Marina, Cotonou',
        city: 'Cotonou',
        latitude: 6.3589,
        longitude: 2.4286,
        phone: '+22997333333',
        email: 'contact@sushitokyo.bj',
        tags: ['Japonais', 'Sushi', 'Frais'],
      },
      {
        name: 'La Villa',
        slug: 'la-villa',
        description: 'Restaurant italien gastronomique',
        cuisineType: 'european',
        logo: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=300',
        coverImage: 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?w=800',
        rating: 4.9,
        totalReviews: 312,
        deliveryFee: 1000,
        deliveryTime: '35-45 min',
        minOrderAmount: 4000,
        isActive: true,
        isOpen: true,
        address: 'Quartier Haie Vive, Cotonou',
        city: 'Cotonou',
        latitude: 6.3728,
        longitude: 2.4011,
        phone: '+22997444444',
        email: 'contact@lavilla.bj',
        tags: ['Italien', 'Gastronomique', 'Romantique'],
      },
      {
        name: 'Healthy Bowl',
        slug: 'healthy-bowl',
        description: 'Repas sains et nutritifs pour votre bien-être',
        cuisineType: 'healthy',
        logo: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300',
        coverImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
        rating: 4.6,
        totalReviews: 98,
        deliveryFee: 400,
        deliveryTime: '25-35 min',
        minOrderAmount: 2500,
        isActive: true,
        isOpen: true,
        address: 'Rue des Cocotiers, Calavi',
        city: 'Calavi',
        latitude: 6.4449,
        longitude: 2.3556,
        phone: '+22997555555',
        email: 'contact@healthybowl.bj',
        tags: ['Végétarien', 'Healthy', 'Bio'],
      },
    ]);
    logger.info(`✅ ${restaurants.length} restaurants created`);

    // Créer des plats pour chaque restaurant
    const menuItems = [];

    // Mama Africa - Cuisine béninoise
    menuItems.push(
      ...(await MenuItem.bulkCreate([
        {
          restaurantId: restaurants[0].id,
          name: 'Pâte avec sauce d\'arachide',
          slug: 'pate-sauce-arachide',
          description: 'Pâte de maïs accompagnée de notre délicieuse sauce d\'arachide maison',
          price: 3500,
          image: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?w=500',
          category: 'Plat principal',
          isAvailable: true,
          isPopular: true,
          preparationTime: 20,
          ingredients: ['Pâte de maïs', 'Arachide', 'Tomates', 'Oignons', 'Épices'],
          tags: ['Traditionnel', 'Végétarien'],
          rating: 4.9,
          totalReviews: 89,
          soldCount: 456,
        },
        {
          restaurantId: restaurants[0].id,
          name: 'Attiéké avec poisson braisé',
          slug: 'attieke-poisson-braise',
          description: 'Attiéké frais accompagné de poisson braisé et sa sauce pimentée',
          price: 4500,
          image: 'https://images.unsplash.com/photo-1580959375944-32ef2ea8501f?w=500',
          category: 'Plat principal',
          isAvailable: true,
          isPopular: true,
          preparationTime: 25,
          tags: ['Poisson', 'Traditionnel'],
          rating: 4.8,
          totalReviews: 76,
          soldCount: 389,
        },
        {
          restaurantId: restaurants[0].id,
          name: 'Riz avec sauce gombo',
          slug: 'riz-sauce-gombo',
          description: 'Riz blanc avec sauce gombo onctueuse et viande',
          price: 3000,
          image: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=500',
          category: 'Plat principal',
          isAvailable: true,
          preparationTime: 20,
          tags: ['Traditionnel'],
          rating: 4.7,
          totalReviews: 54,
          soldCount: 234,
        },
      ]))
    );

    // Burger Palace
    menuItems.push(
      ...(await MenuItem.bulkCreate([
        {
          restaurantId: restaurants[1].id,
          name: 'Burger Classic',
          slug: 'burger-classic',
          description: 'Pain artisanal, steak haché 180g, cheddar, salade, tomates, oignons',
          price: 5500,
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
          category: 'Burgers',
          isAvailable: true,
          isPopular: true,
          preparationTime: 15,
          calories: 650,
          tags: ['Bœuf', 'Fromage'],
          rating: 4.6,
          totalReviews: 123,
          soldCount: 678,
        },
        {
          restaurantId: restaurants[1].id,
          name: 'Chicken Burger',
          slug: 'chicken-burger',
          description: 'Poulet pané croustillant, sauce barbecue, salade iceberg',
          price: 4800,
          image: 'https://images.unsplash.com/photo-1562547623-70f539cf59d5?w=500',
          category: 'Burgers',
          isAvailable: true,
          preparationTime: 15,
          calories: 580,
          tags: ['Poulet', 'BBQ'],
          rating: 4.5,
          totalReviews: 98,
          soldCount: 445,
        },
        {
          restaurantId: restaurants[1].id,
          name: 'Frites maison',
          slug: 'frites-maison',
          description: 'Frites fraîches coupées à la main',
          price: 2000,
          image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500',
          category: 'Accompagnements',
          isAvailable: true,
          preparationTime: 10,
          calories: 365,
          tags: ['Accompagnement'],
          rating: 4.4,
          totalReviews: 67,
          soldCount: 892,
        },
      ]))
    );

    // Sushi Tokyo
    menuItems.push(
      ...(await MenuItem.bulkCreate([
        {
          restaurantId: restaurants[2].id,
          name: 'California Roll (8 pcs)',
          slug: 'california-roll',
          description: 'Saumon, avocat, concombre, tobiko',
          price: 7500,
          image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500',
          category: 'Sushi',
          isAvailable: true,
          isPopular: true,
          preparationTime: 20,
          tags: ['Saumon', 'Avocat'],
          rating: 4.8,
          totalReviews: 87,
          soldCount: 345,
        },
        {
          restaurantId: restaurants[2].id,
          name: 'Sashimi Mix (12 pcs)',
          slug: 'sashimi-mix',
          description: 'Assortiment de poissons frais: saumon, thon, daurade',
          price: 8500,
          image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?w=500',
          category: 'Sashimi',
          isAvailable: true,
          isPopular: true,
          preparationTime: 15,
          tags: ['Frais', 'Premium'],
          rating: 4.9,
          totalReviews: 62,
          soldCount: 278,
        },
      ]))
    );

    // La Villa - Italien
    menuItems.push(
      ...(await MenuItem.bulkCreate([
        {
          restaurantId: restaurants[3].id,
          name: 'Pizza Margherita',
          slug: 'pizza-margherita',
          description: 'Sauce tomate, mozzarella di bufala, basilic frais',
          price: 6500,
          image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500',
          category: 'Pizza',
          isAvailable: true,
          isPopular: true,
          preparationTime: 18,
          tags: ['Végétarien', 'Italien'],
          rating: 4.8,
          totalReviews: 145,
          soldCount: 567,
        },
        {
          restaurantId: restaurants[3].id,
          name: 'Pasta Carbonara',
          slug: 'pasta-carbonara',
          description: 'Spaghetti, pancetta, œuf, parmesan, poivre noir',
          price: 7200,
          image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500',
          category: 'Pasta',
          isAvailable: true,
          isPopular: true,
          preparationTime: 15,
          tags: ['Pâtes', 'Crème'],
          rating: 4.9,
          totalReviews: 178,
          soldCount: 623,
        },
      ]))
    );

    // Healthy Bowl
    menuItems.push(
      ...(await MenuItem.bulkCreate([
        {
          restaurantId: restaurants[4].id,
          name: 'Buddha Bowl',
          slug: 'buddha-bowl',
          description: 'Quinoa, avocat, légumes grillés, houmous, graines',
          price: 4500,
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500',
          category: 'Bowls',
          isAvailable: true,
          isPopular: true,
          preparationTime: 12,
          calories: 420,
          tags: ['Vegan', 'Sans gluten', 'Protéines'],
          rating: 4.7,
          totalReviews: 56,
          soldCount: 234,
        },
        {
          restaurantId: restaurants[4].id,
          name: 'Smoothie Bowl Açaï',
          slug: 'smoothie-bowl-acai',
          description: 'Açaï, banane, fruits rouges, granola, noix de coco',
          price: 3800,
          image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500',
          category: 'Bowls',
          isAvailable: true,
          preparationTime: 10,
          calories: 350,
          tags: ['Vegan', 'Petit-déjeuner'],
          rating: 4.6,
          totalReviews: 43,
          soldCount: 189,
        },
      ]))
    );

    logger.info(`✅ ${menuItems.length} menu items created`);

    // Créer des clients de test
    const customer1 = await User.create({
      firstName: 'Marie',
      lastName: 'Koffi',
      email: 'marie.koffi@example.com',
      phone: '+22997654321',
      password: 'customer123',
      role: 'customer',
      loyaltyPoints: 1500,
      isActive: true,
    });

    const customer2 = await User.create({
      firstName: 'Jean',
      lastName: 'Akpovi',
      email: 'jean.akpovi@example.com',
      phone: '+22997888888',
      password: 'customer123',
      role: 'customer',
      loyaltyPoints: 500,
      isActive: true,
    });

    // Créer un livreur
    const deliveryPerson1 = await User.create({
      firstName: 'Koffi',
      lastName: 'Mensah',
      email: 'koffi.mensah@alphalivraison.com',
      phone: '+22997999999',
      password: 'delivery123',
      role: 'delivery_person',
      isActive: true,
    });

    const deliveryPerson2 = await User.create({
      firstName: 'Samuel',
      lastName: 'Livreur',
      email: 'livreur@alphalivraison.com',
      phone: '+22997888777',
      password: 'livreur123',
      role: 'delivery_person',
      isActive: true,
    });

    logger.info('✅ 4 users created (2 customers, 2 delivery persons)');

    // Créer des commandes de test
    const { Order, OrderItem } = require('../models');
    const { generateOrderNumber, calculateLoyaltyPoints } = require('../utils/helpers');

    // Commande 1 - Livrée
    const order1 = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: customer1.id,
      restaurantId: restaurants[0].id, // Mama Africa
      deliveryPersonId: deliveryPerson1.id,
      status: 'delivered',
      paymentStatus: 'paid',
      paymentMethod: 'mtn_money',
      subtotal: 7000,
      deliveryFee: 500,
      discount: 0,
      total: 7500,
      deliveryAddress: {
        street: 'Rue 123, Maison 45',
        city: 'Cotonou',
        district: 'Haie Vive',
        phone: '+22997654321',
        instructions: 'Sonner 2 fois',
      },
      actualDeliveryTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // Il y a 2 heures
      loyaltyPointsEarned: calculateLoyaltyPoints(7500),
      rating: 5,
      review: 'Excellent service, livraison rapide et plats délicieux !',
    });

    await OrderItem.bulkCreate([
      {
        orderId: order1.id,
        menuItemId: menuItems[0].id, // Pâte sauce arachide
        name: menuItems[0].name,
        quantity: 1,
        unitPrice: menuItems[0].price,
        totalPrice: menuItems[0].price,
      },
      {
        orderId: order1.id,
        menuItemId: menuItems[2].id, // Riz gombo
        name: menuItems[2].name,
        quantity: 1,
        unitPrice: menuItems[2].price,
        totalPrice: menuItems[2].price,
      },
    ]);

    // Commande 2 - En cours
    const order2 = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: customer1.id,
      restaurantId: restaurants[1].id, // Burger Palace
      deliveryPersonId: deliveryPerson2.id,
      status: 'delivering',
      paymentStatus: 'paid',
      paymentMethod: 'moov_money',
      subtotal: 5500,
      deliveryFee: 300,
      discount: 0,
      total: 5800,
      deliveryAddress: {
        street: 'Rue 123, Maison 45',
        city: 'Cotonou',
        district: 'Haie Vive',
        phone: '+22997654321',
      },
      estimatedDeliveryTime: new Date(Date.now() + 20 * 60 * 1000), // Dans 20 min
      loyaltyPointsEarned: calculateLoyaltyPoints(5800),
    });

    await OrderItem.create({
      orderId: order2.id,
      menuItemId: menuItems[3].id, // Burger Classic
      name: menuItems[3].name,
      quantity: 1,
      unitPrice: menuItems[3].price,
      totalPrice: menuItems[3].price,
    });

    // Commande 3 - En attente
    const order3 = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: customer2.id,
      restaurantId: restaurants[2].id, // Sushi Tokyo
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentMethod: 'card',
      subtotal: 16000,
      deliveryFee: 800,
      discount: 0,
      total: 16800,
      deliveryAddress: {
        street: 'Avenue Clozel',
        city: 'Cotonou',
        district: 'Centre-ville',
        phone: '+22997888888',
      },
      loyaltyPointsEarned: calculateLoyaltyPoints(16800),
    });

    await OrderItem.bulkCreate([
      {
        orderId: order3.id,
        menuItemId: menuItems[6].id, // California Roll
        name: menuItems[6].name,
        quantity: 1,
        unitPrice: menuItems[6].price,
        totalPrice: menuItems[6].price,
      },
      {
        orderId: order3.id,
        menuItemId: menuItems[7].id, // Sashimi Mix
        name: menuItems[7].name,
        quantity: 1,
        unitPrice: menuItems[7].price,
        totalPrice: menuItems[7].price,
      },
    ]);

    // Commande 4 - Prête à récupérer (pour test livreur)
    const order4 = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: customer2.id,
      restaurantId: restaurants[3].id, // La Villa
      deliveryPersonId: deliveryPerson2.id,
      status: 'ready',
      paymentStatus: 'paid',
      paymentMethod: 'mtn_money',
      subtotal: 12000,
      deliveryFee: 700,
      discount: 0,
      total: 12700,
      deliveryAddress: {
        street: 'Rue des Palmiers, Immeuble 12',
        city: 'Cotonou',
        district: 'Cocotiers',
        phone: '+22997888888',
        instructions: 'Appartement au 2ème étage',
      },
      loyaltyPointsEarned: calculateLoyaltyPoints(12700),
    });

    await OrderItem.create({
      orderId: order4.id,
      menuItemId: menuItems[8].id,
      name: menuItems[8].name,
      quantity: 2,
      unitPrice: menuItems[8].price,
      totalPrice: menuItems[8].price * 2,
    });

    // Commande 5 - Récupérée (pour test livreur)
    const order5 = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: customer1.id,
      restaurantId: restaurants[4].id, // Le Wok
      deliveryPersonId: deliveryPerson2.id,
      status: 'picked_up',
      paymentStatus: 'paid',
      paymentMethod: 'moov_money',
      subtotal: 8500,
      deliveryFee: 600,
      discount: 0,
      total: 9100,
      deliveryAddress: {
        street: 'Boulevard de France, Villa 7',
        city: 'Cotonou',
        district: 'Fidjrossè',
        phone: '+22997654321',
        instructions: 'Appeler en arrivant',
      },
      loyaltyPointsEarned: calculateLoyaltyPoints(9100),
    });

    await OrderItem.create({
      orderId: order5.id,
      menuItemId: menuItems[10].id,
      name: menuItems[10].name,
      quantity: 1,
      unitPrice: menuItems[10].price,
      totalPrice: menuItems[10].price,
    });

    logger.info('✅ 5 orders created (including delivery test orders)');

    logger.info('');
    logger.info('🎉 Seeding completed successfully!');
    logger.info('');
    logger.info('📊 Summary:');
    logger.info(`   - Restaurants: ${restaurants.length}`);
    logger.info(`   - Menu Items: ${menuItems.length}`);
    logger.info(`   - Users: 5 (1 admin, 2 customers, 2 deliveries)`);
    logger.info(`   - Orders: 5 (1 delivered, 1 delivering, 1 ready, 1 picked_up, 1 confirmed)`);
    logger.info('');
    logger.info('🔑 Credentials:');
    logger.info('   Admin:');
    logger.info('     Email: admin@alphalivraison.com');
    logger.info('     Password: admin123');
    logger.info('   Customer 1:');
    logger.info('     Email: marie.koffi@example.com');
    logger.info('     Password: customer123');
    logger.info('   Customer 2:');
    logger.info('     Email: jean.akpovi@example.com');
    logger.info('     Password: customer123');
    logger.info('   Delivery Person 1:');
    logger.info('     Email: koffi.mensah@alphalivraison.com');
    logger.info('     Password: delivery123');
    logger.info('   Delivery Person 2:');
    logger.info('     Email: livreur@alphalivraison.com');
    logger.info('     Password: livreur123');

    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();



