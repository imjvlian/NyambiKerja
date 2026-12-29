export function allowSnapPage(url: string) {
  return url === 'about:blank' || /^https:\/\/(app|simulator|api)\.sandbox\.midtrans\.com\//.test(url);
}

export function snapSource(url: string) {
  return { uri: url + '?language=id&gopayMode=qr&uiMode=qr' };
}
