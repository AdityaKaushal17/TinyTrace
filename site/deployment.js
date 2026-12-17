// Public deployment metadata only. Never put keys, seeds, or passwords here.
// Fill onyx only after its transaction, GPAS result, and anonymous replay read pass.
globalThis.TinyTraceDeployment = {
  local: {
    network: 'Local development chain',
    realmPath: 'gno.land/r/demo/tinytrace',
    webBase: 'http://127.0.0.1:8888',
    rpcBase: 'http://127.0.0.1:26657',
    replayId: 1,
    trace: 'ABAC'
  },
  onyx: null,
  repositoryURL: 'https://github.com/AdityaKaushal17/TinyTrace'
};
