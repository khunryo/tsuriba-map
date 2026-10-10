import assert from 'node:assert/strict';
import test from 'node:test';

const authorId = '11111111-1111-4111-8111-111111111111';
const otherAuthorId = '22222222-2222-4222-8222-222222222222';
const reportedPostId = '33333333-3333-4333-8333-333333333333';
const otherPostId = '44444444-4444-4444-8444-444444444444';

function createDb(options = {}) {
  const state = {
    posts: options.posts ?? [
      { id: reportedPostId, author_id: authorId, hidden: 0 },
      { id: otherPostId, author_id: authorId, hidden: 0 },
      { id: '55555555-5555-4555-8555-555555555555', author_id: otherAuthorId, hidden: 0 }
    ],
    reports: options.reports ?? [],
    suspensions: new Map(options.suspensions ?? []),
    supportRequests: []
  };
  const columns = ['id', 'spot', 'species', 'catch_count', 'max_size_cm', 'method', 'memo', 'fishing_date', 'fishing_time', 'weather', 'wave_m', 'depth_m', 'photo_key', 'photo_type', 'author_id', 'display_name', 'owner_token_hash', 'hidden', 'created_at'];

  const db = {
    prepare(sql) {
      let args = [];
      const statement = {
        bind(...bound) { args = bound; return statement; },
        async first() {
          if (sql.startsWith('SELECT author_id, reason FROM suspended_authors')) return state.suspensions.has(args[0]) ? { author_id: args[0], ...state.suspensions.get(args[0]) } : null;
          if (sql.startsWith('SELECT author_id FROM posts WHERE id')) return state.posts.find((post) => post.id === args[0]) ?? null;
          if (sql.startsWith('SELECT photo_key, owner_token_hash FROM posts')) return state.posts.find((post) => post.id === args[0]) ?? null;
          return null;
        },
        async all() {
          if (sql.startsWith('PRAGMA table_info(posts)')) return { results: columns.map((name) => ({ name })) };
          if (sql.startsWith('SELECT id, spot, species')) return { results: state.posts.filter((post) => post.hidden === 0) };
          return { results: [] };
        },
        async run() {
          if (sql.startsWith('INSERT INTO post_reports')) state.reports.push({ id: args[0], post_id: args[1], reason: args[2] });
          if (sql.startsWith('UPDATE posts SET hidden = 1 WHERE id')) {
            const post = state.posts.find((row) => row.id === args[0]);
            if (post) post.hidden = 1;
          }
          if (sql.startsWith('INSERT OR IGNORE INTO suspended_authors')) state.suspensions.set(args[0], { reason: args[1] });
          if (sql.startsWith('DELETE FROM suspended_authors')) state.suspensions.delete(args[0]);
          if (sql.startsWith('UPDATE posts SET hidden = 1 WHERE author_id')) state.posts.filter((post) => post.author_id === args[0]).forEach((post) => { post.hidden = 1; });
          if (sql.startsWith('UPDATE posts SET hidden = 0 WHERE author_id')) state.posts.filter((post) => post.author_id === args[0] && !state.reports.some((report) => report.post_id === post.id)).forEach((post) => { post.hidden = 0; });
          if (sql.startsWith('INSERT INTO support_requests')) state.supportRequests.push({ kind: args[1], message: args[3] });
          if (sql.startsWith('INSERT INTO posts')) state.posts.push({ id: args[0], author_id: args[14], hidden: 0 });
          return { success: true };
        }
      };
      return statement;
    },
    async batch() { return []; }
  };
  return { db, state };
}

test('reporting one post hides only that post and does not stop its author from posting', async () => {
  const { default: worker } = await import(`../dist/server/index.js?report-moderation=${Date.now()}`);
  const { db, state } = createDb();

  const report = new FormData();
  report.set('reason', '不適切な内容');
  const reportResponse = await worker.fetch(new Request(`https://example.test/api/posts/${reportedPostId}/report`, { method: 'POST', body: report }), { DB: db });

  assert.equal(reportResponse.status, 200);
  assert.equal(state.posts.find((post) => post.id === reportedPostId).hidden, 1);
  assert.equal(state.posts.find((post) => post.id === otherPostId).hidden, 0);
  assert.equal(state.suspensions.size, 0);
  assert.equal(state.supportRequests.length, 1);

  const post = new FormData();
  post.set('author_id', authorId);
  post.set('age_confirmed', '1');
  post.set('terms_accepted', '1');
  post.set('spot', 'テスト港');
  post.set('species', 'マアジ');
  post.set('date', '2026-10-11');
  const postResponse = await worker.fetch(new Request('https://example.test/api/posts', { method: 'POST', body: post }), { DB: db });
  assert.equal(postResponse.status, 201);
});

test('a legacy automatic report suspension restores collateral posts when its author posts again', async () => {
  const { default: worker } = await import(`../dist/server/index.js?legacy-report-recovery=${Date.now()}`);
  const { db, state } = createDb({
    posts: [
      { id: reportedPostId, author_id: authorId, hidden: 1 },
      { id: otherPostId, author_id: authorId, hidden: 1 }
    ],
    reports: [{ post_id: reportedPostId }],
    suspensions: [[authorId, { reason: 'User content report' }]]
  });

  const post = new FormData();
  post.set('author_id', authorId);
  post.set('age_confirmed', '1');
  post.set('terms_accepted', '1');
  post.set('spot', 'テスト港');
  post.set('species', 'マアジ');
  post.set('date', '2026-10-11');
  const response = await worker.fetch(new Request('https://example.test/api/posts', { method: 'POST', body: post }), { DB: db });

  assert.equal(response.status, 201);
  assert.equal(state.suspensions.has(authorId), false);
  assert.equal(state.posts.find((post) => post.id === reportedPostId).hidden, 1);
  assert.equal(state.posts.find((post) => post.id === otherPostId).hidden, 0);
});
