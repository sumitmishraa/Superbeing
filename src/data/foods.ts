/**
 * Everyday Indian foods for Protein Check and Fibre Check (Body world).
 *
 * Protein and fibre are per 100 g of the raw, edible food, from the Indian Food Composition Tables 2017
 * (National Institute of Nutrition, Hyderabad). Each food keeps its IFCT code so a figure can be traced.
 * IFCT lists raw foods, so a portion is stored as the raw weight that goes into it: a katori of cooked
 * dal counts as the dry dal inside it. Portion weights are OUR household assumptions, shown next to every
 * portion on the page. They are not from IFCT.
 */

export type FoodGroup = "dal" | "grain" | "veg" | "fruit" | "nut" | "dairy" | "egg-meat";

export interface Food {
  id: string;
  name: string;
  group: FoodGroup;
  /** What one portion looks like at home. */
  portion: string;
  /** Raw edible weight we assume goes into that portion, in grams. */
  grams: number;
  /** g per 100 g raw, IFCT 2017. */
  protein: number;
  fibre: number;
  ifct: string;
  /** Egg, meat or fish. */
  nonVeg?: boolean;
  dairy?: boolean;
}

export const FOOD_SOURCE = {
  label: "Indian Food Composition Tables 2017, National Institute of Nutrition",
  href: "https://github.com/nodef/ifct2017",
} as const;

export const GROUP_LABEL: Record<FoodGroup, string> = {
  dal: "Dal, beans and soya",
  grain: "Roti, rice and millets",
  veg: "Vegetables",
  fruit: "Fruit",
  nut: "Nuts",
  dairy: "Milk and paneer",
  "egg-meat": "Egg, chicken and fish",
};

export const FOODS: Food[] = [
  { id: "toor-dal", name: "Toor dal", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 21.7, fibre: 9.06, ifct: "B021" },
  { id: "moong-dal", name: "Moong dal", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 23.88, fibre: 9.37, ifct: "B010" },
  { id: "chana-dal", name: "Chana dal", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 21.55, fibre: 15.15, ifct: "B001" },
  { id: "urad-dal", name: "Urad dal", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 23.06, fibre: 11.93, ifct: "B003" },
  { id: "chole", name: "Chole or kala chana", group: "dal", portion: "1 katori, cooked", grams: 40, protein: 18.77, fibre: 25.22, ifct: "B002" },
  { id: "rajma", name: "Rajma", group: "dal", portion: "1 katori, cooked", grams: 40, protein: 19.91, fibre: 16.57, ifct: "B020" },
  { id: "whole-moong", name: "Whole moong", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 22.53, fibre: 17.04, ifct: "B011" },
  { id: "soya-bean", name: "Soya bean", group: "dal", portion: "1 katori, cooked", grams: 30, protein: 35.58, fibre: 21.55, ifct: "B024" },

  { id: "roti", name: "Atta roti", group: "grain", portion: "1 medium roti", grams: 30, protein: 10.57, fibre: 11.36, ifct: "A019" },
  { id: "bajra-roti", name: "Bajra roti", group: "grain", portion: "1 medium roti", grams: 40, protein: 10.96, fibre: 11.49, ifct: "A003" },
  { id: "jowar-roti", name: "Jowar roti", group: "grain", portion: "1 medium roti", grams: 40, protein: 9.97, fibre: 10.22, ifct: "A005" },
  { id: "ragi", name: "Ragi mudde or dosa", group: "grain", portion: "1 serving", grams: 40, protein: 7.16, fibre: 11.18, ifct: "A010" },
  { id: "rice", name: "White rice", group: "grain", portion: "1 katori, cooked", grams: 40, protein: 7.94, fibre: 2.81, ifct: "A015" },
  { id: "brown-rice", name: "Brown rice", group: "grain", portion: "1 katori, cooked", grams: 40, protein: 9.16, fibre: 4.43, ifct: "A013" },
  { id: "poha", name: "Poha", group: "grain", portion: "1 plate", grams: 50, protein: 7.44, fibre: 3.46, ifct: "A011" },
  { id: "upma", name: "Upma (suji)", group: "grain", portion: "1 plate", grams: 50, protein: 11.38, fibre: 9.72, ifct: "A022" },
  { id: "naan", name: "Naan (maida)", group: "grain", portion: "1 naan", grams: 50, protein: 10.36, fibre: 2.76, ifct: "A018" },

  { id: "palak", name: "Palak", group: "veg", portion: "1 katori sabzi", grams: 100, protein: 2.14, fibre: 2.38, ifct: "C033" },
  { id: "gobi", name: "Gobi", group: "veg", portion: "1 katori sabzi", grams: 100, protein: 2.15, fibre: 3.71, ifct: "D036" },
  { id: "bhindi", name: "Bhindi", group: "veg", portion: "1 katori sabzi", grams: 100, protein: 2.08, fibre: 4.08, ifct: "D056" },
  { id: "baingan", name: "Baingan", group: "veg", portion: "1 katori sabzi", grams: 100, protein: 1.48, fibre: 3.98, ifct: "D031" },
  { id: "matar", name: "Matar", group: "veg", portion: "Half a katori", grams: 50, protein: 7.25, fibre: 6.32, ifct: "D061" },
  { id: "gajar", name: "Gajar", group: "veg", portion: "1 medium carrot", grams: 60, protein: 0.95, fibre: 4.18, ifct: "F002" },
  { id: "aloo", name: "Aloo", group: "veg", portion: "1 medium potato", grams: 100, protein: 1.54, fibre: 1.71, ifct: "F006" },

  { id: "guava", name: "Guava", group: "fruit", portion: "1 medium", grams: 100, protein: 1.44, fibre: 8.59, ifct: "E028" },
  { id: "banana", name: "Banana", group: "fruit", portion: "1 medium, peeled", grams: 100, protein: 1.23, fibre: 1.94, ifct: "E012" },
  { id: "apple", name: "Apple", group: "fruit", portion: "1 medium", grams: 150, protein: 0.29, fibre: 2.59, ifct: "E001" },
  { id: "papaya", name: "Papaya", group: "fruit", portion: "1 katori, cut", grams: 120, protein: 0.42, fibre: 2.83, ifct: "E049" },

  { id: "almonds", name: "Almonds", group: "nut", portion: "10 to 12 almonds", grams: 15, protein: 18.41, fibre: 13.06, ifct: "H001" },
  { id: "peanuts", name: "Peanuts", group: "nut", portion: "1 small handful", grams: 25, protein: 23.65, fibre: 10.38, ifct: "H012" },
  { id: "walnuts", name: "Walnuts", group: "nut", portion: "4 halves", grams: 12, protein: 14.92, fibre: 5.39, ifct: "H021" },

  { id: "cow-milk", name: "Cow milk", group: "dairy", portion: "1 glass", grams: 200, protein: 3.26, fibre: 0, ifct: "L002", dairy: true },
  { id: "buffalo-milk", name: "Buffalo milk", group: "dairy", portion: "1 glass", grams: 200, protein: 3.68, fibre: 0, ifct: "L001", dairy: true },
  { id: "paneer", name: "Paneer", group: "dairy", portion: "5 to 6 cubes", grams: 50, protein: 18.86, fibre: 0, ifct: "L003", dairy: true },

  { id: "egg", name: "Boiled egg", group: "egg-meat", portion: "1 egg", grams: 50, protein: 13.43, fibre: 0, ifct: "M004", nonVeg: true },
  { id: "chicken", name: "Chicken breast", group: "egg-meat", portion: "1 palm-size piece", grams: 100, protein: 21.81, fibre: 0, ifct: "N003", nonVeg: true },
  { id: "rohu", name: "Rohu", group: "egg-meat", portion: "1 medium piece", grams: 80, protein: 19.71, fibre: 0, ifct: "S006", nonVeg: true },
];

export const FOOD_BY_ID = Object.fromEntries(FOODS.map((f) => [f.id, f])) as Record<string, Food>;
