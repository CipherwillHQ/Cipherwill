// Renders saved beneficiary links and their resolved people.
// Owns the distinction between an empty list and unavailable contacts.
// Does not modify beneficiary identities or access.
"use client";

import { useQuery } from "@apollo/client/react";
import GET_SMARTWILL_BENEFICIARY from "../../../../graphql/ops/app/smartwill/queries/GET_SMARTWILL_BENEFICIARY";
import GET_PERSON_BY_IDS from "../../../../graphql/ops/app/people/queries/GET_PERSON_BY_IDS";
import GET_BENEFICIARY_KEY_COUNT from "../../../../graphql/ops/auth/queries/GET_BENEFICIARY_KEY_COUNT";
import BeneficiaryPersonTile from "./BeneficiaryPersonTile";
import {
  SmartWillBeneficiariesData,
  BeneficiaryKeyCountData,
  SmartWillBeneficiary,
  BeneficiaryKeyCount,
} from "../../../../types/interfaces/graphql";
import { GetPersonByIdsData } from "../../../../types/interfaces/people";

export default function BeneficiaryList({
  max_key_count,
  max_publicKey,
}: {
  max_key_count: number;
  max_publicKey: string;
}) {
  const { loading, data, error } = useQuery<SmartWillBeneficiariesData>(
    GET_SMARTWILL_BENEFICIARY
  );
  const { data: beneficiary_key_count } = useQuery<BeneficiaryKeyCountData>(
    GET_BENEFICIARY_KEY_COUNT
  );
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message} </div>;

  return (
    data &&
    data.getSmartWillBeneficiaries && (
      <BeneficiaryListById
        beneficiaries={data.getSmartWillBeneficiaries}
        beneficiary_key_count={
          beneficiary_key_count && beneficiary_key_count.getBeneficiaryKeyCount
            ? beneficiary_key_count.getBeneficiaryKeyCount
            : null
        }
        max_key_count={max_key_count}
        max_publicKey={max_publicKey}
      />
    )
  );
}

function BeneficiaryListById({
  beneficiaries,
  beneficiary_key_count,
  max_key_count,
  max_publicKey,
}: {
  beneficiaries: SmartWillBeneficiary[];
  beneficiary_key_count: BeneficiaryKeyCount[] | null;
  max_key_count: number;
  max_publicKey: string;
}) {
  const { loading, data, error } = useQuery<GetPersonByIdsData>(
    GET_PERSON_BY_IDS,
    {
      variables: {
        list: beneficiaries.map((x) => x.person_id),
      },
    }
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message} </div>;

  if (beneficiaries.length === 0)
    return (
      <div className="text-gray-400" data-cy="no-beneficiaries">
        No Beneficiaries
      </div>
    );

  if (!data) return <div role="alert">Beneficiary contact details could not be loaded.</div>;

  const people = data.getPersonByIds;
  const personIds = new Set(people.map((person) => person.id));
  const missingCount = beneficiaries.filter((beneficiary) => !personIds.has(beneficiary.person_id)).length;

  return (
    <div data-cy="beneficiary-list">
      {missingCount > 0 && (
        <p role="alert" className="my-2">
          Contact details are unavailable for {missingCount} {missingCount === 1 ? "beneficiary" : "beneficiaries"}.
          {" "}They cannot receive will notifications until their contact details are restored.
        </p>
      )}
      {people.length > 0 && beneficiary_key_count === null && (
        <div>Beneficiary data count is null</div>
      )}
      {beneficiary_key_count && people.map((person) => {
        const beneficiary = beneficiaries.find(
          (x) => x.person_id === person.id
        );

        return (
          <BeneficiaryPersonTile
            key={person.id}
            beneficiary={beneficiary}
            person={person}
            beneficiary_key_count={beneficiary_key_count}
            max_key_count={max_key_count}
            max_publicKey={max_publicKey}
          />
        );
      })}
    </div>
  );
}
