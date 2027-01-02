// Verifies the beneficiary list's empty, partial, and unavailable contact states.
// Owns rendering coverage with isolated GraphQL responses.
// Does not open a browser or call the API.

import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { Person, SmartWillBeneficiary } from "@/types/interfaces";
import GET_PERSON_BY_IDS from "@/graphql/ops/app/people/queries/GET_PERSON_BY_IDS";
import GET_BENEFICIARY_KEY_COUNT from "@/graphql/ops/auth/queries/GET_BENEFICIARY_KEY_COUNT";
import GET_SMARTWILL_BENEFICIARY from "@/graphql/ops/app/smartwill/queries/GET_SMARTWILL_BENEFICIARY";

const savedBeneficiary: SmartWillBeneficiary = {
  id: "link-1", user_id: "owner", person_id: "person-1", publicKey: "test-key", custom_message: null, created_at: "0",
};
const person: Person = { id: "person-1", first_name: "Asha", email: "asha@example.com" };
let beneficiaries: SmartWillBeneficiary[];
let people: Person[];

mock.module("@apollo/client/react", { namedExports: {
  useQuery: (document: unknown) => {
    if (document === GET_SMARTWILL_BENEFICIARY) return { data: { getSmartWillBeneficiaries: beneficiaries } };
    if (document === GET_PERSON_BY_IDS) return { data: { getPersonByIds: people } };
    if (document === GET_BENEFICIARY_KEY_COUNT) return { data: { getBeneficiaryKeyCount: [] } };
    throw new Error("Unexpected query");
  },
} });
mock.module("./BeneficiaryPersonTile.tsx", { defaultExport: ({ person }: { person: Person }) => <div>{person.first_name}</div> });

test("reports an empty list when there are no saved links", async () => {
  beneficiaries = [];
  people = [];
  const { default: List } = await import("./BeneficiaryList");
  const html = renderToStaticMarkup(<List max_key_count={0} max_publicKey="test-key" />);
  assert.match(html, /No Beneficiaries/);
  assert.doesNotMatch(html, /role="alert"/);
});

test("reports unavailable contacts when all saved links fail to resolve", async () => {
  beneficiaries = [savedBeneficiary, { ...savedBeneficiary, id: "link-2", person_id: "person-2" }];
  people = [];
  const { default: List } = await import("./BeneficiaryList");
  const html = renderToStaticMarkup(<List max_key_count={0} max_publicKey="test-key" />);
  assert.match(html, /role="alert"/);
  assert.match(html, /unavailable for 2 beneficiaries/);
  assert.doesNotMatch(html, /No Beneficiaries/);
});

test("keeps resolved people visible alongside a missing contact warning", async () => {
  beneficiaries = [savedBeneficiary, { ...savedBeneficiary, id: "link-2", person_id: "person-2" }];
  people = [person];
  const { default: List } = await import("./BeneficiaryList");
  const html = renderToStaticMarkup(<List max_key_count={0} max_publicKey="test-key" />);
  assert.match(html, /unavailable for 1 beneficiary/);
  assert.match(html, />Asha<\/div>/);
});
