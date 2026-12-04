/* Generado por scripts/build-wasm.mjs — no editar a mano. */
/* eslint-disable */
(function (root, factory) {
  var payload = factory();
  root.CALC_CORE_WASM = payload;
  if (typeof module === 'object' && module.exports) {
    module.exports = payload;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var BASE64 = "AGFzbQEAAAABDQJgA3x/fAF8YAF8AXwDBwYAAQABAQEEBQFwAQEBBQMBABAGGQN/AUGAgMAAC38AQYCAwAALfwBBgIDAAAsHewgGbWVtb3J5AgALY2FsY19vcGVyYXIAAA5jYWxjX3JlZG9uZGVhcgABDWNhbGNfY2FsY3VsYXIAAg9jYWxjX3BvcmNlbnRhamUAAxJjYWxjX2NhbWJpYXJfc2lnbm8ABApfX2RhdGFfZW5kAwELX19oZWFwX2Jhc2UDAgqwAwZQAQF8RAAAAAAAAPh/IQMCQAJAAkACQAJAIAEOBAABAgMECyAAIAKgDwsgACACoQ8LIAAgAqIPCyACRAAAAAAAAAAAYQ0AIAAgAqMhAwsgAwseACAARAAAAACE15dBohCFgICAAEQAAAAAhNeXQaMLfwACQAJAAkACQAJAAkACQCABQf8BcUFWag4GAQIEAAQDBAsgACACoSECDAULIAAgAqIhAgwECyAAIAKgIQIMAwsgAkQAAAAAAAAAAGINAQtEAAAAAAAA+H8PCyAAIAKjIQILIAJEAAAAAITXl0GiEIWAgIAARAAAAACE15dBowsoACAARAAAAAAAAFlAo0QAAAAAhNeXQaIQhYCAgABEAAAAAITXl0GjCwUAIACaC44BAgF/A34jgICAgABBEGshAQJAIAC9QoCAgICAgICAgH+DQv/////////vP4S/IACgIgC9IgJCNIgiA0L/D4MiBEKyCFYNAEL///////////8AQn8gA0INfIggBEL/B1QbIgMgAoNQDQAgASAARAAAAAAAAHBHoDkDCCADQn+FIAKDvyEAIAErAwgaCyAACw==";
  function decodeBase64(b64) {
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(b64, 'base64'));
    }
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return {
    bytes: decodeBase64(BASE64),
    byteLength: 631
  };
});
