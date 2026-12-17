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
  onyx: {
    network: 'Onyx testnet',
    realmPath: 'gno.land/r/g1vem5dgv84d0atc6u4ydp6xwpasrcf0lc93a0g7/tinytrace',
    webBase: 'https://onyx.testnets.gno.land',
    rpcBase: 'https://rpc.onyx.testnets.gno.land:443',
    replayId: 1,
    trace: 'ABAC',
    deploymentTx: 'q7SgS65iBK543fXt7Nps9QCKwLb4SuuNvcGzxeSZvi0=',
    verificationTx: 'ZjyTVfQmzM5pqW3kJOov6ozXZgKHF4O81H+4LtebMvY=',
    height: 1928431,
    gpasStatus: 'passed'
  },
  repositoryURL: 'https://github.com/AdityaKaushal17/TinyTrace'
};
