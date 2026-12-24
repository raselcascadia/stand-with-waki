const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const { readFileSync } = require("node:fs");
const { webcrypto } = require("node:crypto");
const vm = require("node:vm");

function tabs(storageDisabled = false) {
  let value = null;
  let queue = Promise.resolve();
  const localStorage = {
    getItem() {
      if (storageDisabled) throw new Error("private");
      return value;
    },
    setItem(_, id) {
      value = id;
    },
    removeItem() {
      value = null;
    },
  };
  const locks = {
    request(_, task) {
      queue = queue.then(task);
      return queue;
    },
  };
  const src = readFileSync(
    require.resolve("../src/app/donate/attempt.ts"),
    "utf8"
  );
  const code = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  return () => {
    const exports = {};
    vm.runInNewContext(code, {
      exports,
      crypto: webcrypto,
      navigator: { locks },
      localStorage,
    });
    return {
      reserve: (retry = null) =>
        exports.reserveAttempt("test", /^[a-f0-9-]{36}$/, retry),
      release: (id) => exports.releaseAttempt("test", id),
    };
  };
}
test("concurrent submissions reserve a single checkout before the network call", async () => {
  const tab = tabs();
  const attempts = await Promise.all(
    Array.from({ length: 10 }, () => tab().reserve())
  );
  assert.equal(attempts.filter((a) => a.submit).length, 1);
  assert.equal(new Set(attempts.map((a) => a.reference)).size, 1);
});
test("old receipts cannot release or overwrite a different pending checkout", async () => {
  const tab = tabs();
  const first = await tab().reserve();
  tab().release(first.reference);
  const second = await tab().reserve();
  tab().release(first.reference);
  const stale = await tab().reserve(first.reference);
  assert.equal(stale.submit, false);
  assert.equal(stale.reference, second.reference);
  assert.equal(
    (await tab().reserve(second.reference)).reference,
    second.reference
  );
});
test("blocked browser storage still permits an in-tab retry with the original ID", async () => {
  const tab = tabs(true)();
  const first = await tab.reserve();
  assert.equal((await tab.reserve(first.reference)).reference, first.reference);
});
