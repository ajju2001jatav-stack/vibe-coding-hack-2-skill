// Recipe database templates matching user profile, schedule, skill, goals, and equipment
export const recipeTemplates = [
  // ================= BREAKFASTS =================
  {
    id: "veg_breakfast_1",
    name: "Almond Berry Oatmeal Bowl",
    meal: "Breakfast",
    diet: ["vegetarian", "vegan", "gluten-free", "healthy eating", "family meals"],
    skill: "beginner",
    time: "10 mins",
    calories: 320,
    cost: 3.50,
    equipment: ["microwave", "stove"],
    cuisine: "american",
    ingredients: [
      { name: "Rolled Oats (Gluten-free)", qty: "1/2 cup", cost: 1.00, category: "Pantry" },
      { name: "Almond Milk", qty: "1 cup", cost: 0.80, category: "Pantry" },
      { name: "Mixed Berries", qty: "1/2 cup", cost: 1.20, category: "Produce" },
      { name: "Sliced Almonds", qty: "2 tbsp", cost: 0.50, category: "Pantry" }
    ],
    instructions: [
      "Combine rolled oats and almond milk in a bowl.",
      "Microwave on high for 2 minutes or simmer on a stove for 5 minutes.",
      "Top with fresh mixed berries and sliced almonds."
    ],
    tasks: [
      { time: "08:00 AM", task: "Measure oats and pour almond milk" },
      { time: "08:05 AM", task: "Microwave and wash fresh berries" }
    ]
  },
  {
    id: "keto_breakfast_1",
    name: "Spinach & Feta Egg Scramble",
    meal: "Breakfast",
    diet: ["keto", "high-protein", "gluten-free", "vegetarian", "healthy eating", "weight loss"],
    skill: "beginner",
    time: "8 mins",
    calories: 280,
    cost: 4.20,
    equipment: ["stove"],
    cuisine: "mediterranean",
    ingredients: [
      { name: "Fresh Eggs", qty: "3 units", cost: 1.20, category: "Dairy" },
      { name: "Baby Spinach", qty: "1 cup", cost: 1.00, category: "Produce" },
      { name: "Feta Cheese", qty: "50g", cost: 1.50, category: "Dairy" },
      { name: "Butter", qty: "1 tbsp", cost: 0.50, category: "Dairy" }
    ],
    instructions: [
      "Whisk eggs in a bowl with a pinch of salt and pepper.",
      "Melt butter in a pan, add baby spinach and sauté for 1 minute.",
      "Pour in eggs and scramble gently until just cooked. Fold in crumbled feta cheese."
    ],
    tasks: [
      { time: "08:15 AM", task: "Whisk eggs and crumble feta cheese" },
      { time: "08:20 AM", task: "Sauté spinach in skillet and cook scramble" }
    ]
  },
  {
    id: "steak_breakfast_1",
    name: "Steak & Pepper Egg Scramble",
    meal: "Breakfast",
    diet: ["keto", "high-protein", "muscle gain", "gluten-free"],
    skill: "intermediate",
    time: "15 mins",
    calories: 450,
    cost: 7.80,
    equipment: ["stove"],
    cuisine: "american",
    ingredients: [
      { name: "Sirloin Steak", qty: "150g", cost: 4.80, category: "Proteins" },
      { name: "Eggs", qty: "3 units", cost: 1.20, category: "Dairy" },
      { name: "Bell Peppers", qty: "1/2 unit", cost: 0.80, category: "Produce" },
      { name: "Olive Oil", qty: "1 tbsp", cost: 1.00, category: "Pantry" }
    ],
    instructions: [
      "Dice steak and peppers into small chunks.",
      "Sauté steak in a skillet with olive oil for 4 minutes until browned. Add peppers for 2 minutes.",
      "Pour in beaten eggs and scramble until firm."
    ],
    tasks: [
      { time: "08:00 AM", task: "Slice sirloin steak and peppers" },
      { time: "08:05 AM", task: "Sauté steak and peppers in skillet, then pour eggs" }
    ]
  },

  // ================= LUNCHES =================
  {
    id: "veg_lunch_1",
    name: "Mediterranean Chickpea Salad",
    meal: "Lunch",
    diet: ["vegetarian", "vegan", "gluten-free", "healthy eating", "budget-friendly"],
    skill: "beginner",
    time: "10 mins",
    calories: 410,
    cost: 4.50,
    equipment: [],
    cuisine: "mediterranean",
    ingredients: [
      { name: "Canned Chickpeas", qty: "1 can", cost: 1.20, category: "Pantry" },
      { name: "Cucumber", qty: "1 unit", cost: 0.80, category: "Produce" },
      { name: "Cherry Tomatoes", qty: "1 cup", cost: 1.50, category: "Produce" },
      { name: "Olive Oil", qty: "1 tbsp", cost: 1.00, category: "Pantry" }
    ],
    instructions: [
      "Rinse and drain canned chickpeas.",
      "Dice cucumber and halve cherry tomatoes.",
      "Toss chickpeas and vegetables together in a bowl with olive oil, lemon juice, salt, and herbs."
    ],
    tasks: [
      { time: "12:30 PM", task: "Drain chickpeas and dice fresh cucumber and tomatoes" },
      { time: "12:35 PM", task: "Toss salad in bowl and season" }
    ]
  },
  {
    id: "chicken_lunch_1",
    name: "Grilled Chicken & Quinoa Salad",
    meal: "Lunch",
    diet: ["high-protein", "healthy eating", "muscle gain", "weight loss", "gluten-free"],
    skill: "intermediate",
    time: "20 mins",
    calories: 480,
    cost: 6.50,
    equipment: ["stove"],
    cuisine: "american",
    ingredients: [
      { name: "Chicken Breast", qty: "200g", cost: 3.50, category: "Proteins" },
      { name: "Quinoa", qty: "1/2 cup", cost: 1.20, category: "Pantry" },
      { name: "Mixed Greens", qty: "2 cups", cost: 1.00, category: "Produce" },
      { name: "Olive Oil", qty: "1 tbsp", cost: 0.80, category: "Pantry" }
    ],
    instructions: [
      "Boil quinoa in water (1:2 ratio) for 15 minutes.",
      "Season chicken breast with garlic powder, salt, and pepper. Grill in a pan for 6 mins per side.",
      "Slice chicken and serve over a bed of mixed greens and cooked quinoa. Drizzle olive oil."
    ],
    tasks: [
      { time: "12:00 PM", task: "Cook quinoa and heat grill pan" },
      { time: "12:10 PM", task: "Season and grill chicken breast, slice when ready" }
    ]
  },

  // ================= DINNERS =================
  {
    id: "shrimp_dinner_1",
    name: "Garlic Butter Shrimp Fettuccine",
    meal: "Dinner",
    diet: ["high-protein", "family meals"],
    skill: "intermediate",
    time: "15 mins",
    calories: 550,
    cost: 9.20,
    equipment: ["stove"],
    cuisine: "italian",
    ingredients: [
      { name: "Shrimp", qty: "200g", cost: 5.50, category: "Proteins" },
      { name: "Fettuccine", qty: "150g", cost: 1.20, category: "Pantry" },
      { name: "Garlic Cloves", qty: "4 units", cost: 0.50, category: "Produce" },
      { name: "Butter", qty: "2 tbsp", cost: 2.00, category: "Dairy" }
    ],
    instructions: [
      "Boil fettuccine pasta in salted water for 10 minutes.",
      "Sauté minced garlic in melted butter. Add shrimp and cook until pink (3 minutes).",
      "Drain pasta and toss in garlic butter shrimp sauce."
    ],
    tasks: [
      { time: "06:30 PM", task: "Boil water for pasta and mince garlic" },
      { time: "06:40 PM", task: "Sauté garlic, cook shrimp, drain pasta, toss together" }
    ]
  },
  {
    id: "salmon_dinner_1",
    name: "Baked Salmon with Roasted Asparagus",
    meal: "Dinner",
    diet: ["keto", "high-protein", "healthy eating", "weight loss", "gluten-free"],
    skill: "intermediate",
    time: "20 mins",
    calories: 420,
    cost: 11.50,
    equipment: ["oven"],
    cuisine: "american",
    ingredients: [
      { name: "Salmon Fillet", qty: "180g", cost: 8.00, category: "Proteins" },
      { name: "Asparagus", qty: "150g", cost: 2.20, category: "Produce" },
      { name: "Olive Oil", qty: "1 tbsp", cost: 0.80, category: "Pantry" },
      { name: "Lemon", qty: "1/2 unit", cost: 0.50, category: "Produce" }
    ],
    instructions: [
      "Preheat oven to 400°F (200°C).",
      "Arrange salmon fillet and trimmed asparagus on a sheet pan.",
      "Drizzle with olive oil, squeeze fresh lemon juice, and bake for 12-15 minutes."
    ],
    tasks: [
      { time: "06:30 PM", task: "Preheat oven and trim asparagus" },
      { time: "06:35 PM", task: "Bake salmon and asparagus in oven" }
    ]
  },
  {
    id: "tofu_dinner_1",
    name: "Pesto Tofu & Veggie Stir-fry",
    meal: "Dinner",
    diet: ["vegetarian", "vegan", "gluten-free", "healthy eating", "budget-friendly"],
    skill: "beginner",
    time: "15 mins",
    calories: 380,
    cost: 5.80,
    equipment: ["stove"],
    cuisine: "italian",
    ingredients: [
      { name: "Firm Tofu", qty: "200g", cost: 1.80, category: "Proteins" },
      { name: "Broccoli", qty: "150g", cost: 1.50, category: "Produce" },
      { name: "Bell Peppers", qty: "1 unit", cost: 1.30, category: "Produce" },
      { name: "Basil Pesto", qty: "2 tbsp", cost: 1.20, category: "Pantry" }
    ],
    instructions: [
      "Cut tofu into cubes. Chop broccoli and peppers.",
      "Sauté tofu in a pan with olive oil until golden (5 minutes). Add vegetables and stir-fry for 5 minutes.",
      "Remove from heat, stir in basil pesto sauce until everything is coated."
    ],
    tasks: [
      { time: "07:00 PM", task: "Press/cube tofu and slice vegetables" },
      { time: "07:05 PM", task: "Stir-fry tofu and veggies, coat in pesto" }
    ]
  },

  // ================= SNACKS =================
  {
    id: "snack_1",
    name: "High-Protein Greek Yogurt Parfait",
    meal: "Snack",
    diet: ["vegetarian", "gluten-free", "high-protein", "healthy eating"],
    skill: "beginner",
    time: "4 mins",
    calories: 180,
    cost: 2.20,
    equipment: [],
    cuisine: "american",
    ingredients: [
      { name: "Greek Yogurt", qty: "150g", cost: 1.50, category: "Dairy" },
      { name: "Honey", qty: "1 tbsp", cost: 0.30, category: "Pantry" },
      { name: "Walnuts", qty: "15g", cost: 0.40, category: "Pantry" }
    ],
    instructions: [
      "Scoop Greek yogurt into a glass.",
      "Drizzle with honey and top with crushed walnuts."
    ],
    tasks: [
      { time: "04:00 PM", task: "Assemble yogurt in glass, drizzle honey and walnuts" }
    ]
  },
  {
    id: "snack_2",
    name: "Guacamole with Cucumber Slices",
    meal: "Snack",
    diet: ["vegetarian", "vegan", "gluten-free", "keto", "healthy eating", "weight loss"],
    skill: "beginner",
    time: "5 mins",
    calories: 140,
    cost: 2.50,
    equipment: [],
    cuisine: "mexican",
    ingredients: [
      { name: "Avocado", qty: "1/2 unit", cost: 1.50, category: "Produce" },
      { name: "Cucumber", qty: "1 unit", cost: 0.80, category: "Produce" },
      { name: "Lemon", qty: "1/4 unit", cost: 0.20, category: "Produce" }
    ],
    instructions: [
      "Mash avocado with lemon juice, salt, and pepper in a small bowl.",
      "Slice cucumber into thick rounds.",
      "Use cucumber slices to dip into guacamole."
    ],
    tasks: [
      { time: "03:30 PM", task: "Slice cucumbers and mash avocado with lemon" }
    ]
  },
  {
    id: "snack_3",
    name: "Mixed Almonds & Dark Chocolate",
    meal: "Snack",
    diet: ["vegetarian", "vegan", "gluten-free", "keto", "healthy eating"],
    skill: "beginner",
    time: "2 mins",
    calories: 200,
    cost: 1.80,
    equipment: [],
    cuisine: "american",
    ingredients: [
      { name: "Almonds", qty: "30g", cost: 0.80, category: "Pantry" },
      { name: "Dark Chocolate", qty: "20g", cost: 1.00, category: "Pantry" }
    ],
    instructions: [
      "Portion out almonds and dark chocolate squares.",
      "Serve as a quick, healthy snack."
    ],
    tasks: [
      { time: "04:00 PM", task: "Portion almonds and dark chocolate" }
    ]
  }
];

export const defaultSubstitutions = {
  "Chicken Breast": [
    { name: "Firm Tofu", diet: "vegetarian/vegan", notes: "Sauté similarly with soy sauce." },
    { name: "Canned Chickpeas", diet: "low-cost/vegetarian", notes: "High fiber substitute." }
  ],
  "Salmon Fillet": [
    { name: "Extra Firm Tofu", diet: "vegetarian/vegan", notes: "Bake with same seasoning." },
    { name: "Cod Fillet", diet: "low-cost", notes: "A cheaper white fish alternative." }
  ],
  "Almond Milk": [
    { name: "Oat Milk", diet: "nut-free/vegan", notes: "Sweet dairy alternative." },
    { name: "Cow's Milk", diet: "non-vegan", notes: "Higher in natural protein." }
  ],
  "Eggs": [
    { name: "Silken Tofu", diet: "vegan", notes: "Perfect for scrambles." },
    { name: "Flax Egg", diet: "vegan", notes: "1 tbsp flaxseed meal + 3 tbsp water." }
  ],
  "Feta Cheese": [
    { name: "Vegan Feta", diet: "vegan/dairy-free", notes: "Plant-based alternative." },
    { name: "Firm Tofu + Lemon", diet: "dairy-free/low-cost", notes: "Cube and marinate in lemon and salt." }
  ],
  "Butter": [
    { name: "Coconut Oil", diet: "vegan/dairy-free", notes: "Maintains texture." },
    { name: "Olive Oil", diet: "heart-healthy", notes: "Great for sautéing." }
  ],
  "Sirloin Steak": [
    { name: "Chicken Breast", diet: "low-cost", notes: "More affordable protein." },
    { name: "Tempeh", diet: "vegetarian/vegan", notes: "High protein plant option." }
  ]
};
