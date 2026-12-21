import { APP } from '../config/app.js';

// using accessibility ids where the app has them, resource ids otherwise.
// no xpath - too slow on android
const rid = (id: string) => `new UiSelector().resourceId("${APP.package}:id/${id}")`;

export const byA11y = (description: string) => `~${description}`;
export const byId = (id: string) => `android=${rid(id)}`;
export const byIdAndText = (id: string, text: string) => `android=${rid(id)}.text("${text}")`;

// the product image next to a title, only the image opens the product
export const byProductImage = (title: string) =>
  `android=${rid('titleTV')}.text("${title}").fromParent(${rid('productIV')})`;

export const scrollToId = (id: string) =>
  `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(${rid(id)})`;
export const scrollToText = (text: string) =>
  `android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("${text}"))`;
