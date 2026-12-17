import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

// Configure test environment before importing app/env modules
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'devtrack_test_secret_key_for_verification_only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const { Task } = await import('../src/models/Task.js');

const app = createApp();

// In-memory store backing Mongoose model methods for fast, offline-safe API verification
const usersStore = [];
const tasksStore = [];

const originalMethods = {
  userFindOne: User.findOne,
  userCreate: User.create,
  userFindById: User.findById,
  taskFind: Task.find,
  taskCreate: Task.create,
  taskFindOneAndUpdate: Task.findOneAndUpdate,
  taskFindOneAndDelete: Task.findOneAndDelete,
};

const installModelStubs = () => {
  User.findOne = (query) => {
    const found = usersStore.find((u) => u.email === query.email) || null;
    return {
      select: async (fields) => {
        if (!found) return null;
        if (fields === '+passwordHash') return { ...found };
        const { passwordHash: _ignored, ...safeUser } = found;
        return safeUser;
      },
      then: (resolve, reject) => {
        if (!found) return Promise.resolve(null).then(resolve, reject);
        const { passwordHash: _ignored, ...safeUser } = found;
        return Promise.resolve(safeUser).then(resolve, reject);
      },
    };
  };

  User.create = async ({ name, email, passwordHash }) => {
    const now = new Date();
    const doc = {
      _id: new mongoose.Types.ObjectId(),
      name,
      email,
      passwordHash,
      createdAt: now,
      updatedAt: now,
    };
    usersStore.push(doc);
    const { passwordHash: _ignored, ...safeUser } = doc;
    return safeUser;
  };

  User.findById = async (id) => {
    const found = usersStore.find((u) => String(u._id) === String(id)) || null;
    if (!found) return null;
    const { passwordHash: _ignored, ...safeUser } = found;
    return safeUser;
  };

  Task.find = (query = {}) => {
    const matched = tasksStore.filter((task) => {
      if (query.owner && String(task.owner) !== String(query.owner)) return false;
      if (query.status && task.status !== query.status) return false;
      return true;
    });

    const chain = {
      sort: async () => [...matched].sort((a, b) => b.createdAt - a.createdAt),
      select: async () => matched.map((t) => ({ _id: t._id, status: t.status })),
      then: (resolve, reject) => Promise.resolve([...matched]).then(resolve, reject),
    };
    return chain;
  };

  Task.create = async ({ title, description, status, priority, owner }) => {
    const now = new Date();
    const doc = {
      _id: new mongoose.Types.ObjectId(),
      title,
      description: description ?? '',
      status: status ?? 'Todo',
      priority: priority ?? 'Medium',
      owner,
      createdAt: now,
      updatedAt: now,
    };
    tasksStore.push(doc);
    return { ...doc };
  };

  Task.findOneAndUpdate = async (query, updates) => {
    const idx = tasksStore.findIndex(
      (t) => String(t._id) === String(query._id) && String(t.owner) === String(query.owner)
    );
    if (idx === -1) return null;

    tasksStore[idx] = {
      ...tasksStore[idx],
      ...updates,
      updatedAt: new Date(),
    };
    return { ...tasksStore[idx] };
  };

  Task.findOneAndDelete = async (query) => {
    const idx = tasksStore.findIndex(
      (t) => String(t._id) === String(query._id) && String(t.owner) === String(query.owner)
    );
    if (idx === -1) return null;

    const [removed] = tasksStore.splice(idx, 1);
    return removed;
  };
};

const restoreModelStubs = () => {
  User.findOne = originalMethods.userFindOne;
  User.create = originalMethods.userCreate;
  User.findById = originalMethods.userFindById;
  Task.find = originalMethods.taskFind;
  Task.create = originalMethods.taskCreate;
  Task.findOneAndUpdate = originalMethods.taskFindOneAndUpdate;
  Task.findOneAndDelete = originalMethods.taskFindOneAndDelete;
};

describe('DevTrack API integration suite', () => {
  beforeEach(() => {
    usersStore.length = 0;
    tasksStore.length = 0;
    installModelStubs();
  });

  afterEach(() => {
    restoreModelStubs();
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
  });

  it('handles user registration, validation, duplicate email, login, and /me', async () => {
    // Validation failure
    const invalidRes = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.code, 'VALIDATION_ERROR');

    // Successful registration
    const registerRes = await request(app).post('/api/auth/register').send({
      name: 'Alex Rivera',
      email: 'alex@devtrack.io',
      password: 'Password123!',
    });
    assert.equal(registerRes.status, 201);
    assert.ok(registerRes.body.token);
    assert.equal(registerRes.body.user.email, 'alex@devtrack.io');
    assert.equal(registerRes.body.user.passwordHash, undefined);

    // Duplicate email rejected
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Alex Rivera',
      email: 'alex@devtrack.io',
      password: 'Password123!',
    });
    assert.equal(dupRes.status, 409);

    // Wrong password rejected
    const badLoginRes = await request(app).post('/api/auth/login').send({
      email: 'alex@devtrack.io',
      password: 'WrongPassword',
    });
    assert.equal(badLoginRes.status, 401);

    // Valid login
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alex@devtrack.io',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.token);

    // /me without token -> 401
    const unauthMe = await request(app).get('/api/auth/me');
    assert.equal(unauthMe.status, 401);

    // /me with token -> 200
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.user.email, 'alex@devtrack.io');
  });

  it('enforces task CRUD, status filtering, summary counts, and user ownership', async () => {
    const userARes = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'one@devtrack.io',
      password: 'Password123!',
    });
    const tokenA = userARes.body.token;

    const userBRes = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'two@devtrack.io',
      password: 'Password123!',
    });
    const tokenB = userBRes.body.token;

    // Unauthenticated access blocked
    const unauthTasks = await request(app).get('/api/tasks');
    assert.equal(unauthTasks.status, 401);

    // Create task validation
    const missingTitle = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ description: 'Missing title' });
    assert.equal(missingTitle.status, 400);

    // Create tasks for User A
    const create1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Configure CI pipeline',
        description: 'Run tests on pull requests',
        status: 'Todo',
        priority: 'High',
      });
    assert.equal(create1.status, 201);
    const taskId1 = create1.body.task._id;

    const create2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        title: 'Audit CORS settings',
        status: 'Done',
        priority: 'Low',
      });
    assert.equal(create2.status, 201);

    // List all tasks & verify summary
    const listAll = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(listAll.status, 200);
    assert.equal(listAll.body.tasks.length, 2);
    assert.deepEqual(listAll.body.summary, {
      total: 2,
      todo: 1,
      inProgress: 0,
      done: 1,
    });

    // Filter by status=Todo (summary still reflects full counts)
    const listTodo = await request(app)
      .get('/api/tasks?status=Todo')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(listTodo.status, 200);
    assert.equal(listTodo.body.tasks.length, 1);
    assert.equal(listTodo.body.summary.total, 2);

    // Invalid status filter -> 400
    const badFilter = await request(app)
      .get('/api/tasks?status=Archived')
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(badFilter.status, 400);

    // User B cannot see, update, or delete User A's task
    const listB = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(listB.status, 200);
    assert.equal(listB.body.tasks.length, 0);

    const patchForbidden = await request(app)
      .patch(`/api/tasks/${taskId1}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'Done' });
    assert.equal(patchForbidden.status, 404);

    const deleteForbidden = await request(app)
      .delete(`/api/tasks/${taskId1}`)
      .set('Authorization', `Bearer ${tokenB}`);
    assert.equal(deleteForbidden.status, 404);

    // Invalid ObjectId -> 400
    const badIdPatch = await request(app)
      .patch('/api/tasks/not-an-id')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'Done' });
    assert.equal(badIdPatch.status, 400);

    // Owner updates task
    const patchOk = await request(app)
      .patch(`/api/tasks/${taskId1}`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'In Progress', priority: 'Medium' });
    assert.equal(patchOk.status, 200);
    assert.equal(patchOk.body.task.status, 'In Progress');
    assert.equal(patchOk.body.task.priority, 'Medium');

    // Owner deletes task
    const deleteOk = await request(app)
      .delete(`/api/tasks/${taskId1}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(deleteOk.status, 200);

    // Deleting again -> 404
    const deleteMissing = await request(app)
      .delete(`/api/tasks/${taskId1}`)
      .set('Authorization', `Bearer ${tokenA}`);
    assert.equal(deleteMissing.status, 404);

    // Unknown route -> 404
    const unknownRoute = await request(app).get('/api/nonexistent');
    assert.equal(unknownRoute.status, 404);
  });
});
