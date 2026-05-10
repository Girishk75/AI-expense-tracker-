import { database } from '@/db';
import Category from '@/db/models/Category';
import { DEFAULT_CATEGORIES } from '@/constants/categories';

const collection = database.get<Category>('categories');

export async function seedDefaultCategories(): Promise<void> {
  const count = await collection.query().fetchCount();
  if (count > 0) return;

  await database.write(async () => {
    await database.batch(
      ...DEFAULT_CATEGORIES.map((cat) =>
        collection.prepareCreate((record) => {
          record.name = cat.name;
          record.icon = cat.icon;
          record.color = cat.color;
          record.isDefault = true;
        })
      )
    );
  });
}

export async function getAllCategories(): Promise<Category[]> {
  return collection.query().fetch();
}

export async function getCategoryById(id: string): Promise<Category> {
  return collection.find(id);
}

export async function createCategory(data: {
  name: string;
  icon: string;
  color: string;
}): Promise<Category> {
  return database.write(async () => {
    return collection.create((record) => {
      record.name = data.name;
      record.icon = data.icon;
      record.color = data.color;
      record.isDefault = false;
    });
  });
}
