import userService from '../src/services/userService';
import prisma from '../src/utils/database';


beforeEach(async () => {
  await prisma.$executeRaw`DELETE FROM User`;
});

describe('User Service', () => {
  test('should create a new user with default role', async () => {
    const user = await userService.createUser(
      'test1@test.com',
      'Test User 1',
      'password123'
    );

    expect(user).toHaveProperty('id');
    expect(user.email).toBe('test1@test.com');
    expect(user.name).toBe('Test User 1');
    expect(user.role).toBe('USER');
  });

  test('should get user by email', async () => {
    await userService.createUser('findbyemail@test.com', 'Find By Email', 'password');
    const foundUser = await userService.getUserByEmail('findbyemail@test.com');
    
    expect(foundUser).not.toBeNull();
    expect(foundUser?.email).toBe('findbyemail@test.com');
  });

  test('should login user with correct credentials', async () => {
    await userService.createUser('login@test.com', 'Login User', 'correctpassword');
    const loggedInUser = await userService.login('login@test.com', 'correctpassword');
    
    expect(loggedInUser).not.toBeNull();
    expect(loggedInUser?.email).toBe('login@test.com');
  });

  test('should fail login with wrong password', async () => {
    await userService.createUser('wrongpass@test.com', 'Wrong Pass User', 'rightpassword');
    const loggedInUser = await userService.login('wrongpass@test.com', 'wrongpassword');
    expect(loggedInUser).toBeNull();
  });

  test('should get all users', async () => {
    await userService.createUser('user1@test.com', 'User 1', 'pass1');
    await userService.createUser('user2@test.com', 'User 2', 'pass2');
    await userService.createUser('user3@test.com', 'User 3', 'pass3');

    const allUsers = await userService.getAllUsers();
    
    expect(allUsers.length).toBe(3);
  });

  test('should get user by id', async () => {
    const newUser = await userService.createUser('byid@test.com', 'By ID User', 'password');
    const foundUser = await userService.getUserById(newUser.id);
    
    expect(foundUser).not.toBeNull();
    expect(foundUser?.id).toBe(newUser.id);
  });

  test('should not return password in user objects', async () => {
    const user = await userService.createUser('nopassword@test.com', 'No Password', 'secret123');
    
    expect(user).not.toHaveProperty('password');
    
    const byEmail = await userService.getUserByEmail('nopassword@test.com');
    expect(byEmail).not.toHaveProperty('password');
  });

  test('should return users in descending order by creation date', async () => {
    const user1 = await userService.createUser('order1@test.com', 'Order 1', 'pass1');
    await new Promise(resolve => setTimeout(resolve, 10));
    const user2 = await userService.createUser('order2@test.com', 'Order 2', 'pass2');
    
    const allUsers = await userService.getAllUsers();
    
    expect(allUsers[0].id).toBe(user2.id);
    expect(allUsers[1].id).toBe(user1.id);
  });
});