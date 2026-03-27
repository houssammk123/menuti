const { PrismaClient } = require("@prisma/client")
const bcrypt = require("bcryptjs")
const prisma = new PrismaClient()

async function main() {
  let user = await prisma.user.findUnique({ where: { email: "admin@store.com" } })
  if (!user) {
    const hash = await bcrypt.hash("admin123", 10)
    user = await prisma.user.create({
      data: { email: "admin@store.com", password: hash, name: "Koussai Admin", phone: "+216 55 123 456" }
    })
    console.log("User created:", user.id)
  } else {
    console.log("User exists:", user.id)
  }

  // Delete old data
  const old = await prisma.restaurant.findFirst({ where: { ownerId: user.id } })
  if (old) {
    await prisma.menuItem.deleteMany({ where: { category: { restaurantId: old.id } } })
    await prisma.category.deleteMany({ where: { restaurantId: old.id } })
    await prisma.restaurant.delete({ where: { id: old.id } })
    console.log("Old data deleted")
  }

  const resto = await prisma.restaurant.create({
    data: {
      name: "Caf\u00e9 El Kahwa",
      nameAr: "\u0645\u0642\u0647\u0649 \u0627\u0644\u0642\u0647\u0648\u0629",
      slug: "cafe-el-kahwa",
      phone: "+216 71 234 567",
      address: "Rue de la Libert\u00e9, La Marsa, Tunis",
      themeColor: "#78350F",
      currency: "TND",
      showPrices: true,
      wifiPassword: "kahwa2026",
      instagram: "@cafeelkahwa",
      facebook: "https://facebook.com/cafeelkahwa",
      ownerId: user.id,
    }
  })
  console.log("Restaurant:", resto.slug)

  const categories = [
    {
      name: "Boissons Chaudes", nameAr: "\u0645\u0634\u0631\u0648\u0628\u0627\u062a \u0633\u0627\u062e\u0646\u0629", icon: "\u2615", sortOrder: 1,
      items: [
        { name: "Expresso", nameAr: "\u0625\u0633\u0628\u0631\u064a\u0633\u0648", price: 3.5, description: "Caf\u00e9 italien intense et cors\u00e9", isPopular: true },
        { name: "Cappuccino", nameAr: "\u0643\u0627\u0628\u0648\u062a\u0634\u064a\u0646\u0648", price: 5.0, description: "Expresso avec mousse de lait onctueuse", isPopular: true },
        { name: "Latte Caramel", nameAr: "\u0644\u0627\u062a\u064a\u0647 \u0643\u0631\u0627\u0645\u064a\u0644", price: 6.5, description: "Latte avec sirop de caramel maison", isNew: true },
        { name: "Caf\u00e9 Turc", nameAr: "\u0642\u0647\u0648\u0629 \u062a\u0631\u0643\u064a\u0629", price: 3.0, description: "Pr\u00e9par\u00e9 dans la tradition ottomane", isPopular: true },
        { name: "Th\u00e9 \u00e0 la Menthe", nameAr: "\u0634\u0627\u064a \u0628\u0627\u0644\u0646\u0639\u0646\u0627\u0639", price: 3.0, description: "Th\u00e9 vert frais avec menthe du jardin" },
        { name: "Chocolat Chaud", nameAr: "\u0634\u0648\u0643\u0648\u0644\u0627\u062a\u0629 \u0633\u0627\u062e\u0646\u0629", price: 5.5, description: "Chocolat belge fondu avec cr\u00e8me fouett\u00e9e" },
        { name: "Caf\u00e9 Noisette", nameAr: "\u0642\u0647\u0648\u0629 \u0628\u0627\u0644\u0628\u0646\u062f\u0642", price: 4.0, description: "Expresso avec une touche de noisette torr\u00e9fi\u00e9e" },
      ]
    },
    {
      name: "Boissons Fra\u00eeches", nameAr: "\u0645\u0634\u0631\u0648\u0628\u0627\u062a \u0628\u0627\u0631\u062f\u0629", icon: "\u{1F9CB}", sortOrder: 2,
      items: [
        { name: "Jus d'Orange Frais", nameAr: "\u0639\u0635\u064a\u0631 \u0628\u0631\u062a\u0642\u0627\u0644 \u0637\u0627\u0632\u062c", price: 5.0, description: "Press\u00e9 minute, 100% naturel", isPopular: true },
        { name: "Smoothie Mangue-Coco", nameAr: "\u0633\u0645\u0648\u062b\u064a \u0645\u0627\u0646\u062c\u0648", price: 7.0, description: "Mangue, banane et lait de coco", isNew: true },
        { name: "Citronnade Maison", nameAr: "\u0644\u064a\u0645\u0648\u0646\u0627\u062f\u0629", price: 4.5, description: "Citron frais, menthe et sucre de canne" },
        { name: "Milkshake Vanille", nameAr: "\u0645\u064a\u0644\u0643 \u0634\u064a\u0643 \u0641\u0627\u0646\u064a\u0644\u0627", price: 6.0, description: "Glace vanille artisanale et lait frais" },
        { name: "Ice Coffee", nameAr: "\u0642\u0647\u0648\u0629 \u0645\u062b\u0644\u062c\u0629", price: 5.5, description: "Double expresso glac\u00e9 avec cr\u00e8me" },
        { name: "Mojito Menthe", nameAr: "\u0645\u0648\u0647\u064a\u062a\u0648 \u0646\u0639\u0646\u0627\u0639", price: 6.5, description: "Citron vert, menthe fra\u00eeche, eau gazeuse", isNew: true },
      ]
    },
    {
      name: "P\u00e2tisseries", nameAr: "\u0645\u0639\u062c\u0646\u0627\u062a", icon: "\u{1F950}", sortOrder: 3,
      items: [
        { name: "Croissant Beurre", nameAr: "\u0643\u0631\u0648\u0627\u0633\u0648\u0646 \u0628\u0627\u0644\u0632\u0628\u062f\u0629", price: 3.0, description: "Pur beurre, cuit chaque matin", isPopular: true },
        { name: "Pain au Chocolat", nameAr: "\u0628\u0627\u0646 \u0623\u0648 \u0634\u0648\u0643\u0648\u0644\u0627", price: 3.5, description: "P\u00e2te feuillet\u00e9e, chocolat noir fondant" },
        { name: "Mille-Feuille", nameAr: "\u0645\u064a\u0644 \u0641\u0648\u064a", price: 5.0, description: "Cr\u00e8me p\u00e2tissi\u00e8re vanille, caramel", isPopular: true },
        { name: "Tarte Citron Meringu\u00e9e", nameAr: "\u062a\u0627\u0631\u062a \u0644\u064a\u0645\u0648\u0646", price: 5.5, description: "Citron frais et meringue italienne", isNew: true },
        { name: "\u00c9clair Caf\u00e9", nameAr: "\u0625\u0643\u0644\u064a\u0631 \u0642\u0647\u0648\u0629", price: 4.5, description: "Cr\u00e8me au caf\u00e9 et gla\u00e7age chocolat" },
        { name: "Cookie G\u00e9ant", nameAr: "\u0643\u0648\u0643\u064a\u0632 \u0643\u0628\u064a\u0631", price: 3.5, description: "P\u00e9pites de chocolat, cuit \u00e0 la commande" },
      ]
    },
    {
      name: "Petit D\u00e9jeuner", nameAr: "\u0641\u0637\u0648\u0631 \u0627\u0644\u0635\u0628\u0627\u062d", icon: "\u{1F373}", sortOrder: 4,
      items: [
        { name: "Formule Classique", nameAr: "\u0641\u0637\u0648\u0631 \u0643\u0644\u0627\u0633\u064a\u0643\u064a", price: 12.0, description: "Caf\u00e9 ou th\u00e9 + croissant + jus d'orange", isPopular: true },
        { name: "Formule Tunisienne", nameAr: "\u0641\u0637\u0648\u0631 \u062a\u0648\u0646\u0633\u064a", price: 10.0, description: "Th\u00e9 + ftayer + harissa + huile d'olive + olives", isPopular: true },
        { name: "Oeufs Brouill\u00e9s Toast", nameAr: "\u0628\u064a\u0636 \u0645\u062e\u0641\u0648\u0642 \u0645\u0639 \u062a\u0648\u0633\u062a", price: 8.0, description: "Oeufs bio avec toast complet et salade", isVegetarian: true },
        { name: "Pancakes Fruits Rouges", nameAr: "\u0628\u0627\u0646 \u0643\u064a\u0643 \u0628\u0627\u0644\u0641\u0648\u0627\u0643\u0647", price: 9.0, description: "Sirop d'\u00e9rable, fraises, myrtilles", isNew: true },
        { name: "Avocado Toast", nameAr: "\u062a\u0648\u0633\u062a \u0623\u0641\u0648\u0643\u0627\u062f\u0648", price: 11.0, description: "Pain complet, avocat \u00e9cras\u00e9, oeuf poch\u00e9, graines", isVegetarian: true, isNew: true },
      ]
    },
    {
      name: "Snacks & Salades", nameAr: "\u0648\u062c\u0628\u0627\u062a \u062e\u0641\u064a\u0641\u0629 \u0648 \u0633\u0644\u0637\u0627\u062a", icon: "\u{1F957}", sortOrder: 5,
      items: [
        { name: "Club Sandwich Poulet", nameAr: "\u0643\u0644\u0648\u0628 \u0633\u0627\u0646\u062f\u0648\u064a\u062a\u0634 \u062f\u062c\u0627\u062c", price: 10.0, description: "Poulet grill\u00e9, laitue, tomate, mayonnaise", isPopular: true },
        { name: "Salade C\u00e9sar", nameAr: "\u0633\u0644\u0637\u0629 \u0633\u064a\u0632\u0631", price: 9.0, description: "Laitue romaine, parmesan, cro\u00fbtons, sauce c\u00e9sar" },
        { name: "Croque Monsieur", nameAr: "\u0643\u0631\u0648\u0643 \u0645\u0648\u0633\u064a\u0648", price: 7.5, description: "Jambon de dinde, emmental, b\u00e9chamel gratin\u00e9e" },
        { name: "Panini Thon Fromage", nameAr: "\u0628\u0627\u0646\u064a\u0646\u064a \u062a\u0648\u0646\u0629 \u0648 \u062c\u0628\u0646", price: 7.0, description: "Thon, ma\u00efs, fromage fondu, cornichons" },
        { name: "Wrap Poulet Spicy", nameAr: "\u0631\u0627\u0628 \u062f\u062c\u0627\u062c \u062d\u0627\u0631", price: 8.5, description: "Poulet croustillant, sauce harissa, l\u00e9gumes croquants", isSpicy: true, isPopular: true },
        { name: "Bowl Veggie Quinoa", nameAr: "\u0628\u0648\u0644 \u0646\u0628\u0627\u062a\u064a \u0643\u064a\u0646\u0648\u0627", price: 9.5, description: "Quinoa, avocat, pois chiches r\u00f4tis, l\u00e9gumes grill\u00e9s", isVegetarian: true, isNew: true },
      ]
    },
    {
      name: "Desserts", nameAr: "\u062d\u0644\u0648\u064a\u0627\u062a", icon: "\u{1F370}", sortOrder: 6,
      items: [
        { name: "Tiramisu Classique", nameAr: "\u062a\u064a\u0631\u0627\u0645\u064a\u0633\u0648 \u0643\u0644\u0627\u0633\u064a\u0643\u064a", price: 6.0, description: "Mascarpone, caf\u00e9, cacao — recette italienne", isPopular: true },
        { name: "Cr\u00e8me Br\u00fbl\u00e9e Vanille", nameAr: "\u0643\u0631\u064a\u0645 \u0628\u0631\u0648\u0644\u064a\u0647 \u0641\u0627\u0646\u064a\u0644\u0627", price: 5.5, description: "Vanille de Madagascar, caramel croquant" },
        { name: "Fondant au Chocolat", nameAr: "\u0641\u0648\u0646\u062f\u0648\u0646 \u0634\u0648\u0643\u0648\u0644\u0627", price: 7.0, description: "Coeur coulant, servi avec glace vanille", isPopular: true },
        { name: "Panna Cotta Fruits Rouges", nameAr: "\u0628\u0627\u0646\u0627 \u0643\u0648\u062a\u0627 \u0628\u0627\u0644\u0641\u0648\u0627\u0643\u0647", price: 5.0, description: "Cr\u00e8me onctueuse, coulis frais de fruits rouges" },
        { name: "Baklawa Tunisienne", nameAr: "\u0628\u0642\u0644\u0627\u0648\u0629 \u062a\u0648\u0646\u0633\u064a\u0629", price: 4.0, description: "Amandes, pistaches, miel — faite maison", isPopular: true },
      ]
    },
  ]

  for (const cat of categories) {
    const c = await prisma.category.create({
      data: { name: cat.name, nameAr: cat.nameAr, icon: cat.icon, sortOrder: cat.sortOrder, restaurantId: resto.id }
    })
    for (let i = 0; i < cat.items.length; i++) {
      const it = cat.items[i]
      await prisma.menuItem.create({
        data: {
          name: it.name, nameAr: it.nameAr || null, description: it.description || null,
          descriptionAr: it.descriptionAr || null, price: it.price,
          isPopular: it.isPopular || false, isNew: it.isNew || false,
          isSpicy: it.isSpicy || false, isVegetarian: it.isVegetarian || false,
          sortOrder: i + 1, categoryId: c.id,
        }
      })
    }
    console.log("  " + cat.icon + " " + cat.name + ": " + cat.items.length + " items")
  }

  const total = categories.reduce((s, c) => s + c.items.length, 0)
  console.log("\n=== DONE ===")
  console.log("Restaurant: Caf\u00e9 El Kahwa")
  console.log("Categories: " + categories.length)
  console.log("Items: " + total)
  console.log("Login: admin@store.com / admin123")
  console.log("Menu: https://menu.comwarm.shop/menu/cafe-el-kahwa")
}

main().catch(console.error).finally(() => prisma.$disconnect())
