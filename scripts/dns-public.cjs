// Node preload (--require): resolve hostnames through public DNS for THIS process only.
// Some home routers refuse lookups for hosts such as neon.tech ("Query refused"). Falls back to the
// normal system lookup on any failure. No system settings are changed.
const dns = require("dns")
const resolver = new dns.Resolver()
resolver.setServers(["1.1.1.1", "8.8.8.8"])
const origLookup = dns.lookup
dns.lookup = function (hostname, options, callback) {
  if (typeof options === "function") {
    callback = options
    options = {}
  }
  if (typeof options === "number") options = { family: options }
  options = options || {}
  const isLocal = !hostname || hostname === "localhost" || /^[\d.]+$/.test(hostname) || hostname.includes(":")
  if (isLocal) return origLookup.call(dns, hostname, options, callback)
  resolver.resolve4(hostname, (err, addrs) => {
    if (err || !addrs || !addrs.length) return origLookup.call(dns, hostname, options, callback)
    if (options.all) return callback(null, addrs.map((address) => ({ address, family: 4 })))
    callback(null, addrs[0], 4)
  })
}
