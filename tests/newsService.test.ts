import newsService from '../src/services/newsService';
import userService from '../src/services/userService';
import prisma from '../src/utils/database';

beforeEach(async () => {
  await prisma.$executeRaw`DELETE FROM Favorite`;
  await prisma.$executeRaw`DELETE FROM View`;
  await prisma.$executeRaw`DELETE FROM News`;
  await prisma.$executeRaw`DELETE FROM User`;
});

describe('News Service', () => {
  let userId: number;

  beforeEach(async () => {
    const user = await userService.createUser('test@test.com', 'Test User', 'password');
    userId = user.id;
  });

  test('should create news', async () => {
    const news = await newsService.createNews(
      'Test News',
      'Test content',
      'Test Category',
      userId
    );

    expect(news.title).toBe('Test News');
    expect(news.authorId).toBe(userId);
  });

  test('should get all news', async () => {
    await newsService.createNews('News 1', 'Content 1', 'Cat1', userId);
    await newsService.createNews('News 2', 'Content 2', 'Cat2', userId);

    const allNews = await newsService.getAllNews();
    expect(allNews.length).toBe(2);
  });

  test('should get news by id', async () => {
    const news = await newsService.createNews(
      'Another News',
      'Another content',
      'Another Category',
      userId
    );

    const foundNews = await newsService.getNewsById(news.id);
    expect(foundNews).not.toBeNull();
    expect(foundNews?.title).toBe('Another News');
  });

  test('should get news by category', async () => {
    await newsService.createNews('News 1', 'Content 1', 'Sports', userId);
    await newsService.createNews('News 2', 'Content 2', 'Politics', userId);
    await newsService.createNews('News 3', 'Content 3', 'Sports', userId);

    const sportsNews = await newsService.getNewsByCategory('Sports');
    expect(sportsNews.length).toBe(2);
  });

  test('should increment views', async () => {
    const news = await newsService.createNews(
      'News for views',
      'Content',
      'Category',
      userId
    );

    const initialViews = news.viewsCount;
    await newsService.incrementViews(news.id, userId);
    
    const updatedNews = await newsService.getNewsById(news.id);
    expect(updatedNews?.viewsCount).toBe(initialViews + 1);
  });
});