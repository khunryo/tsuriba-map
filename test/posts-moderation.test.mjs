import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';

const authorId = '11111111-1111-4111-8111-111111111111';
const otherAuthorId = '22222222-2222-4222-8222-222222222222';
const reportedPostId = '33333333-3333-4333-8333-333333333333';
const otherPostId = '44444444-4444-4444-8444-444444444444';

// Run the generated production Worker against real SQLite; only the D1 transport is adapted.
async function fixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());
  const db = {
    prepare(sql) {
      let args = [];
      const stmt = {
        bind(...values) { args = values; return stmt; },
        async first() { return sqlite.prepare(sql).get(...args) ?? null; },
        async all() { return { results: sqlite.prepare(sql).all(...args) }; },
        async run() { sqlite.prepare(sql).run(...args); return { success: true }; }
      };
      return stmt;
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const result = [];
        for (const statement of statements) result.push(await statement.run());
        sqlite.exec('COMMIT');
        return result;
      } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    }
  };
  const { default: worker } = await import(`../dist/server/index.js?fixture=${crypto.randomUUID()}`);
  const env = { DB: db };
  await worker.fetch(new Request('https://example.test/api/posts'), env);
  const insert = sqlite.prepare('INSERT INTO posts (id, spot, species, fishing_date, author_id, photo_key, hidden, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)');
  insert.run(reportedPostId, 'テスト港', 'マアジ', '2026-10-11', authorId, 'posts/original/photo', '2026-10-11T00:00:00Z');
  insert.run(otherPostId, 'テスト港', 'マアジ', '2026-10-11', authorId, null, '2026-10-11T00:00:00Z');
  insert.run('55555555-5555-4555-8555-555555555555', 'テスト港', 'マアジ', '2026-10-11', otherAuthorId, null, '2026-10-11T00:00:00Z');
  return { sqlite, worker, env };
}

function postRequest() {
  const form = new FormData();
  for (const [key, value] of Object.entries({ author_id: authorId, age_confirmed: '1', terms_accepted: '1', spot: 'テスト港', species: 'マアジ', date: '2026-10-11' })) form.set(key, value);
  return new Request('https://example.test/api/posts', { method: 'POST', body: form });
}

test('report hides only its target, preserves original data, and queues moderation without banning the author', async (t) => {
  const { sqlite, worker, env } = await fixture(t);
  const report = new URLSearchParams({ reason: '不適切な内容' });
  const response = await worker.fetch(new Request(`https://example.test/api/posts/${reportedPostId}/report`, { method: 'POST', body: report }), env);
  assert.equal(response.status, 200);
  assert.equal(sqlite.prepare('SELECT hidden FROM posts WHERE id = ?').get(reportedPostId).hidden, 1);
  assert.equal(sqlite.prepare('SELECT photo_key FROM posts WHERE id = ?').get(reportedPostId).photo_key, 'posts/original/photo');
  assert.equal(sqlite.prepare('SELECT hidden FROM posts WHERE id = ?').get(otherPostId).hidden, 0);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM posts').get().n, 3);
  assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM suspended_authors').get().n, 0);
  assert.equal(sqlite.prepare('SELECT post_id FROM post_reports').get().post_id, reportedPostId);
  assert.equal(sqlite.prepare('SELECT kind FROM support_requests').get().kind, 'ugc_report_24h');
  const feed = await worker.fetch(new Request('https://example.test/api/posts'), env);
  assert.deepEqual((await feed.json()).posts.map((p) => p.id).sort(), [otherPostId, '55555555-5555-4555-8555-555555555555'].sort());
  assert.equal((await worker.fetch(postRequest(), env)).status, 201);
});

for (const reason of ['User content report', 'Operator confirmed abuse']) {
  test(`public posting cannot lift a stored suspension or republish hidden content (${reason})`, async (t) => {
    const { sqlite, worker, env } = await fixture(t);
    sqlite.prepare('INSERT INTO suspended_authors (author_id, reason, created_at) VALUES (?, ?, ?)').run(authorId, reason, '2026-10-11T00:00:00Z');
    sqlite.prepare('UPDATE posts SET hidden = 1 WHERE author_id = ?').run(authorId);
    const response = await worker.fetch(postRequest(), env);
    assert.equal(response.status, 403);
    assert.equal((await response.json()).error, 'POST_AUTHOR_SUSPENDED');
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM suspended_authors').get().n, 1);
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM posts WHERE author_id = ? AND hidden = 1').get(authorId).n, 2);
    assert.equal(sqlite.prepare('SELECT COUNT(*) AS n FROM posts').get().n, 3);
  });
}
