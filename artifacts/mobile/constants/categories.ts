export interface Category {
  id: string;
  nameEn: string;
  nameMl: string;
  icon: string;
  color: string;
}

const CATEGORIES: Category[] = [
  { id: 'food', nameEn: 'Food & Dining', nameMl: 'ഭക്ഷണം', icon: 'coffee', color: '#FF6B6B' },
  { id: 'transport', nameEn: 'Transport', nameMl: 'യാത്ര', icon: 'navigation', color: '#4ECDC4' },
  { id: 'bills', nameEn: 'Bills & Utilities', nameMl: 'ബില്ലുകൾ', icon: 'zap', color: '#45B7D1' },
  { id: 'shopping', nameEn: 'Shopping', nameMl: 'ഷോപ്പിംഗ്', icon: 'shopping-bag', color: '#96CEB4' },
  { id: 'health', nameEn: 'Health', nameMl: 'ആരോഗ്യം', icon: 'activity', color: '#A8E6CF' },
  { id: 'education', nameEn: 'Education', nameMl: 'വിദ്യാഭ്യാസം', icon: 'book', color: '#FFD93D' },
  { id: 'entertainment', nameEn: 'Entertainment', nameMl: 'വിനോദം', icon: 'film', color: '#C3A6FF' },
  { id: 'family', nameEn: 'Family', nameMl: 'കുടുംബം', icon: 'users', color: '#FFA07A' },
  { id: 'groceries', nameEn: 'Groceries', nameMl: 'കടസ്ഥാനം', icon: 'package', color: '#88D8B0' },
  { id: 'other', nameEn: 'Other', nameMl: 'മറ്റുള്ളവ', icon: 'more-horizontal', color: '#B0C4DE' },
];

export default CATEGORIES;
