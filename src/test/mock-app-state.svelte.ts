/**
 * A reactive stand-in for `$app/state`'s `page` and `$app/navigation`'s `goto`
 * in browser specs: `goto` updates `page.url` like a client-side navigation.
 */
export const mockPage = $state({ url: new URL("http://localhost/calendar") });

export const setMockUrl = (href: string) => {
  mockPage.url = new URL(href, mockPage.url);
};
