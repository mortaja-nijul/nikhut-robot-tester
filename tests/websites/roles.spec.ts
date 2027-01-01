import { bankPeople, jonakiPeople, type Person } from '../../robot/people';
import { expect, step, test, type Website } from '../../robot/kit';

async function everyPage(site: Website, person: Person) {
  await step(`Log in as ${person.first}, ${person.role.toLowerCase()}`, () => site.enter(person.first));
  await step('The menu has only the pages of this role', async () => expect(await site.menuWords()).toEqual(person.menu));
  for (const name of person.menu) {
    await step(`Open ${name}`, async () => {
      await site.go(name);
      await expect(site.page.getByRole('button', { name: 'Try again' })).toHaveCount(0); // shown when the data did not arrive
      await site.fits();
    });
  }
}

test.describe('Bank', () => {
  for (const person of bankPeople) test(`${person.role} can open every page of their own, and no other`, ({ bank }) => everyPage(bank, person));
});
test.describe('Jonaki', () => {
  for (const person of jonakiPeople) test(`${person.role} can open every page of their own, and no other`, ({ jonaki }) => everyPage(jonaki, person));
});
