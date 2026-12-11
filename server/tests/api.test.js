import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Task from '../src/models/Task.js';

let mongod;
let server;
let baseUrl;

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  const data = await res.json();
  return { status: res.status, data };
}

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_key';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

beforeEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('Auth API', () => {
  it('registers a user, hashes password with bcrypt, and returns a JWT', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice',
        email: 'Alice@Example.com',
        password: 'password123'
      }
    });

    assert.equal(res.status, 201);
    assert.ok(res.data.token);
    assert.equal(res.data.user.name, 'Alice');
    assert.equal(res.data.user.email, 'alice@example.com');
    assert.equal(res.data.user.password, undefined);

    const savedUser = await User.findOne({ email: 'alice@example.com' });
    assert.ok(savedUser);
    assert.notEqual(savedUser.password, 'password123');
    assert.match(savedUser.password, /^\$2[aby]\$/);
  });

  it('rejects duplicate email registration', async () => {
    await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Alice', email: 'alice@example.com', password: 'password123' }
    });

    const duplicate = await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Alice 2', email: 'alice@example.com', password: 'password123' }
    });

    assert.equal(duplicate.status, 409);
  });

  it('logs in with valid credentials and rejects wrong password', async () => {
    await request('/api/auth/register', {
      method: 'POST',
      body: { name: 'Bob', email: 'bob@example.com', password: 'secret123' }
    });

    const badLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'bob@example.com', password: 'wrongpassword' }
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'bob@example.com', password: 'secret123' }
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.data.token);
    assert.equal(goodLogin.data.user.email, 'bob@example.com');

    const me = await request('/api/auth/me', { token: goodLogin.data.token });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.name, 'Bob');
  });
});

describe('Tasks API & User Isolation', () => {
  async function createUserAndToken(name, email) {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: { name, email, password: 'password123' }
    });
    return res.data.token;
  }

  it('blocks unauthenticated requests', async () => {
    const res = await request('/api/tasks');
    assert.equal(res.status, 401);
  });

  it('creates, reads, updates, filters, and deletes tasks for the owner', async () => {
    const token = await createUserAndToken('Alice', 'alice@example.com');

    const created = await request('/api/tasks', {
      method: 'POST',
      token,
      body: {
        title: 'Finish homework',
        description: 'Complete chapter 4 exercises',
        status: 'todo',
        dueDate: '2026-12-20'
      }
    });
    assert.equal(created.status, 201);
    const taskId = created.data.task._id;
    assert.equal(created.data.task.title, 'Finish homework');
    assert.equal(created.data.task.status, 'todo');

    const list = await request('/api/tasks', { token });
    assert.equal(list.status, 200);
    assert.equal(list.data.tasks.length, 1);

    const updated = await request(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token,
      body: {
        title: 'Finish math homework',
        status: 'in-progress'
      }
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.task.title, 'Finish math homework');
    assert.equal(updated.data.task.status, 'in-progress');

    const filteredDone = await request('/api/tasks?status=done', { token });
    assert.equal(filteredDone.data.tasks.length, 0);

    const filteredProgress = await request('/api/tasks?status=in-progress', { token });
    assert.equal(filteredProgress.data.tasks.length, 1);

    const deleted = await request(`/api/tasks/${taskId}`, {
      method: 'DELETE',
      token
    });
    assert.equal(deleted.status, 200);

    const afterDelete = await request('/api/tasks', { token });
    assert.equal(afterDelete.data.tasks.length, 0);
  });

  it('prevents users from viewing, updating, or deleting another user’s tasks', async () => {
    const aliceToken = await createUserAndToken('Alice', 'alice@example.com');
    const bobToken = await createUserAndToken('Bob', 'bob@example.com');

    const aliceTask = await request('/api/tasks', {
      method: 'POST',
      token: aliceToken,
      body: { title: 'Alice private task', status: 'todo' }
    });
    const taskId = aliceTask.data.task._id;

    // Bob's task list must not include Alice's task
    const bobList = await request('/api/tasks', { token: bobToken });
    assert.equal(bobList.status, 200);
    assert.equal(bobList.data.tasks.length, 0);

    // Bob cannot read, update, or delete Alice's task
    const bobGet = await request(`/api/tasks/${taskId}`, { token: bobToken });
    assert.equal(bobGet.status, 403);

    const bobPut = await request(`/api/tasks/${taskId}`, {
      method: 'PUT',
      token: bobToken,
      body: { title: 'Hacked title' }
    });
    assert.equal(bobPut.status, 403);

    const bobDelete = await request(`/api/tasks/${taskId}`, {
      method: 'DELETE',
      token: bobToken
    });
    assert.equal(bobDelete.status, 403);

    // Alice's task remains untouched
    const aliceGet = await request(`/api/tasks/${taskId}`, { token: aliceToken });
    assert.equal(aliceGet.status, 200);
    assert.equal(aliceGet.data.task.title, 'Alice private task');
  });
});
