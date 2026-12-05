// Invoke on matchmaking / join / next round. Established rounds keep running.
function admission(policy, client, supportedProtocol) {
  if (policy.maintenance) return 'MAINTENANCE';
  if (client.protocol !== supportedProtocol) return 'INCOMPATIBLE_PROTOCOL';
  if (policy.required && policy.release) {
    if (!/^\d+\.\d+\.\d+$/.test(client.version || '')) return 'UPDATE_REQUIRED';
    const actual = client.version.split('.').map(Number);
    const minimum = policy.release.version.split('.').map(Number);
    for (let i=0;i<3;i++) {
      if(actual[i]<minimum[i]) return 'UPDATE_REQUIRED';
      if(actual[i]>minimum[i]) break;
    }
  }
  return null;
}
module.exports = { admission };
