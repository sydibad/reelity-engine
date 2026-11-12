module.exports = [
"[project]/src/lib/scheduler.ts [instrumentation] (ecmascript, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  "server/chunks/src_lib_tracking_ts_1yzrvgjj6yark._.js",
  "server/chunks/[root-of-the-server]__0175tjqdixrg7._.js",
  "server/chunks/[root-of-the-server]__0tkhz70jxb6p2._.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {
        return parentImport("[project]/src/lib/scheduler.ts [instrumentation] (ecmascript)");
    });
});
}),
"[project]/src/lib/schema-check.ts [instrumentation] (ecmascript, async loader)", ((__turbopack_context__) => {

__turbopack_context__.v((parentImport) => {
    return Promise.all([
  "server/chunks/[root-of-the-server]__0tkhz70jxb6p2._.js",
  "server/chunks/src_1mqza-_bump7x._.js"
].map((chunk) => __turbopack_context__.l(chunk))).then(() => {
        return parentImport("[project]/src/lib/schema-check.ts [instrumentation] (ecmascript)");
    });
});
}),
];