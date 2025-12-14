import favoriteService from '../src/services/favoriteService';
import userService from '../src/services/userService';
import newsService from '../src/services/newsService';
import prisma from '../src/utils/database';

beforeEach(async () => {
  await prisma.$executeRaw`DELETE FROM Favorite`;
  await prisma.$executeRaw`DELETE FROM View`;
  await prisma.$executeRaw`DELETE FROM News`;
  await prisma.$executeRaw`DELETE FROM User`;
});

describe('Favorite Service', () => {
  let userId: number;
  let newsId1: number;
  let newsId2: number;

  beforeEach(async () => {
    const user = await userService.createUser(
      'favoriteuser@test.com',
      'Favorite User',
      'password'
    );
    userId = user.id;

    const news1 = await newsService.createNews(
      'Favorite News 1',
      'Content 1',
      'Category 1',
      userId
    );
    newsId1 = news1.id;

    const news2 = await newsService.createNews(
      'Favorite News 2',
      'Content 2',
      'Category 2',
      userId
    );
    newsId2 = news2.id;
  });

  test('should add news to favorites', async () => {
    const favorite = await favoriteService.addToFavorites(userId, newsId1);
    
    expect(favorite).toHaveProperty('id');
    expect(favorite.userId).toBe(userId);
    expect(favorite.newsId).toBe(newsId1);
  });

  test('should check if news is favorite', async () => {
    await favoriteService.addToFavorites(userId, newsId2);
    
    const isFavorite = await favoriteService.isFavorite(userId, newsId2);
    expect(isFavorite).toBe(true);
    
    const isNotFavorite = await favoriteService.isFavorite(userId, 99999);
    expect(isNotFavorite).toBe(false);
  });

  test('should get user favorites with news details', async () => {
    await favoriteService.addToFavorites(userId, newsId1);
    
    const favorites = await favoriteService.getUserFavorites(userId);
    
    expect(Array.isArray(favorites)).toBe(true);
    expect(favorites.length).toBe(1);
  });

  test('should remove news from favorites', async () => {
    await favoriteService.addToFavorites(userId, newsId1);
    
    let isFavorite = await favoriteService.isFavorite(userId, newsId1);
    expect(isFavorite).toBe(true);
    
    await favoriteService.removeFromFavorites(userId, newsId1);
    
    isFavorite = await favoriteService.isFavorite(userId, newsId1);
    expect(isFavorite).toBe(false);
  });
});