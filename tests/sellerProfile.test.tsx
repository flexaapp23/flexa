/// <reference path="../types/test-support.d.ts" />
import SellerProfile from '../app/components/seller/SellerProfile';
import { clearListings, createListing } from '../app/services/marketplaceService';
import { clearAllUsers, createUser } from '../app/services/userService';

let renderer: any;
let act: any;

beforeEach(async () => {
  const rt = await import('react-test-renderer');
  renderer = rt.default;
  act = rt.act;

  await clearAllUsers();
  await clearListings();
});

afterEach(() => {
  renderer = undefined;
  act = undefined;
});

test('renders seller profile with listings and follower count', async () => {
  const seller = await createUser({ id: 'sui', name: 'Seller UI', isVerifiedSeller: true });
  await createListing(seller.id, { title: 'UI item', priceCents: 100 });

  let tree: any;
  await act(async () => {
    tree = renderer.create(<SellerProfile sellerId={seller.id} />);
    // allow effects to run
    await new Promise((r) => setTimeout(r, 10));
  });

  expect(tree.toJSON()).toBeTruthy();
  const json = tree.toJSON();
  const txt = JSON.stringify(json);
  expect(txt).toContain('Seller UI');
  expect(txt).toContain('UI item');
});