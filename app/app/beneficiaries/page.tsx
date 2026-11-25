// Loads the beneficiary list and coordinates beneficiary selection and migration.
// Delegates sharing and migration details to the beneficiary components.
"use client";
import { useEffect, useState } from "react";
import { useLazyQuery } from "@apollo/client/react";
import BeneficiaryList from "../../../components/app/smartwill/beneficiary-list/BeneficiaryList";
import PersonSelector from "../../../components/app/smartwill/PersonSelector";
import GET_MY_KEY_COUNT from "../../../graphql/ops/app/key/Queries/GET_MY_KEY_COUNT";
import logger from "@/common/debug/logger";
import SimpleButton from "@/components/common/SimpleButton";
import DesktopAndMobilePageHeader from "@/components/app/common/page/DesktopAndMobilePageHeader";
import { useUserContext } from "@/contexts/UserSetupContext";
import useBeneficiaryAutoMigration from "./useBeneficiaryAutoMigration";
import MigrationProgressPopup from "./MigrationProgressPopup";

export default function Smartwill() {
  const [personSelectionDialogOpen, setPersonSelectionDialogOpen] = useState<
    string | null
  >(null);
  
  const {loading:user_loading} = useUserContext();
  const [max_publicKey, set_max_publicKey] = useState("null");
  const [max_key_count, set_max_key_count] = useState(0);
  const {
    isAddingBeneficiary,
    migrationProgress,
    closeMigrationProgress,
    addAndMigrateBeneficiary,
  } = useBeneficiaryAutoMigration({
    maxPublicKey: max_publicKey,
  });

  const [getKeyCount] = useLazyQuery(GET_MY_KEY_COUNT);
  useEffect(() => {
    (async () => {
      const result = await getKeyCount();
      const data = result.data as any;
      if (data && data.getMyKeyCount) {
        let maxCount = 0;
        let maxPublicKey = "null";
        for await (const c of data.getMyKeyCount) {
          if (c.count > maxCount) {
            maxCount = c.count;
            maxPublicKey = c.publicKey;
          }
        }
        set_max_key_count(maxCount);
        set_max_publicKey(maxPublicKey);
      }
    })();
  }, [getKeyCount]);

  if (user_loading) return <div>Loading...</div>;

  return (
    <div className="w-full">
      <DesktopAndMobilePageHeader title="Beneficiaries">
        <SimpleButton
          disabled={isAddingBeneficiary}
          onClick={() => {
            setPersonSelectionDialogOpen("beneficiary");
          }}
        >
          {isAddingBeneficiary ? "Adding..." : "Add a person"}
        </SimpleButton>
      </DesktopAndMobilePageHeader>

      <div className="p-4">
        <div className="text-sm font-medium mb-4 max-w-2xl">
          Beneficiaries will receive access to your data after the will is
          executed. They will receive notification and a special dashboard to
          decrypt and access data that you've encrypted for them to access
        </div>
        <BeneficiaryList
          max_key_count={max_key_count}
          max_publicKey={max_publicKey}
        />
      </div>
      <PersonSelector
        isOpen={personSelectionDialogOpen}
        onClose={() => {
          setPersonSelectionDialogOpen(null);
        }}
        response={async (e) => {
          if (e.field === "beneficiary") {
            if (e.person) {
              await addAndMigrateBeneficiary(e.person);
            }
          }

          if (e.field === "friend") {
            if (e.person) {
              logger.error("Unimplemented logic");
            }
          }
        }}
      />
      <MigrationProgressPopup
        progress={migrationProgress}
        onClose={closeMigrationProgress}
      />
    </div>
  );
}
