  const fs = require("fs");
  const path = require("path");
  const vm = require("vm");

  // Load the student's script.js into a fake-DOM sandbox.
  // Top-level `function` declarations attach to the vm context,
  // so sandbox.increment/decrement/getCount/displayCount are callable.
  // `let count` stays closure-private — observe it via getCount().
  function loadCounter() {
    const code = fs.readFileSync(path.resolve("script.js"), "utf8");
    const display = { textContent: "" };
    const noopEl = { addEventListener() {}, textContent: "" };
    const sandbox = {
      console,
      document: {
        getElementById: (id) => (id === "count" ? display : noopEl),
      },
    };
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { filename: "script.js" });
    return { fn: sandbox, display };
  }

  test("counter_increment", () => {
    const { fn } = loadCounter();
    const start = fn.getCount();
    fn.increment();
    if (fn.getCount() !== start + 1)
      throw new Error(`increment() must raise count by 1 (got ${fn.getCount()} from ${start})`);
  });

  test("counter_decrement", () => {
    const { fn } = loadCounter();
    const start = fn.getCount();
    fn.decrement();
    if (fn.getCount() !== start - 1)
      throw new Error(`decrement() must lower count by 1 (got ${fn.getCount()} from ${start})`);
  });

  test("counter_get_count", () => {
    const { fn } = loadCounter();
    fn.increment();
    fn.increment();
    fn.increment();
    const v = fn.getCount();
    if (typeof v !== "number") throw new Error("getCount() must return a number");
    if (v !== 3) throw new Error(`getCount() must return the live count (expected 3, got ${v})`);
  });

  test("counter_display", () => {
    const { fn, display } = loadCounter();
    fn.increment();
    fn.increment();
    fn.displayCount();
    if (String(display.textContent) !== "2")
      throw new Error(`displayCount() must write getCount() into #count (saw "${display.textContent}")`);
  });