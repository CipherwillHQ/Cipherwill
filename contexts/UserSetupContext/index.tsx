// Loads the current profile and preferences and initializes a missing country.
// Owns profile identification and setup state shared by app components.
// Does not classify account creation or record signup conversions.
"use client";
import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
} from "react";
import { useAuth } from "../AuthContext";
import { useQuery, useLazyQuery, useMutation } from "@apollo/client/react";
import ME from "../../graphql/ops/auth/queries/ME";
import getLocalCountry from "../../common/country/getLocalCountry";
import toast from "react-hot-toast";
import getCountryNameByCode from "../../common/country/getCountryNameByCode";
import UPDATE_USER from "../../graphql/ops/auth/mutations/UPDATE_USER";
import { identifyPostHog } from "@/common/analytics/postHogClient";
import GET_PREFERENCES from "@/graphql/ops/auth/queries/GET_PREFERENCES";
import type { 
  MeQuery, 
  UpdateUserMutation, 
  UpdateUserVariables,
  GetPreferencesQuery,
  User
} from "@/types/interfaces/metamodel";

interface Props {
  children?: ReactNode;
}
const UserSetupContext = createContext<any>({});

export function UserSetupProvider({ children }: Props) {
  const { user } = useAuth();
  const [
    setupPreferences,
    { data: preferences_data, loading: loading_preferences },
  ] = useLazyQuery<GetPreferencesQuery>(GET_PREFERENCES);
  
  const { data: user_data, loading: loading_user } = useQuery<MeQuery>(ME, {
    skip: !user || user.signupPending,
  });

  const [setupCountry] = useMutation<UpdateUserMutation, UpdateUserVariables>(UPDATE_USER);

  // Handle user data when loaded
  useEffect(() => {
    if (user_data?.me) {
      const user_data_me = user_data.me;
      // logger.info("User setup", user_data_me);
      if (user_data_me) {
        // logger.info("Setting user preferences");
        setupPreferences();
      }
      const user_analytics_data = {
        name: user_data_me.first_name,
        gender: user_data_me.gender,
        plan: user_data_me.plan,
        country: user_data_me.country,
      };
      // Queued until PostHog initializes so identification is never dropped.
      identifyPostHog(
        user_data_me.id,
        user_analytics_data as Record<string, unknown>,
      );
      if (user_data_me.country === null) {
        // Initialize a missing country independently of account age.
        const country = getLocalCountry();
        const countryName = getCountryNameByCode(country);
        toast.success(`Added ${countryName} as your country`);
        setupCountry({
          variables: {
            data: {
              country,
            },
          },
          refetchQueries: [{ query: ME }],
        });
      }
    }
  }, [user_data, setupPreferences, setupCountry]);

  return (
    <UserSetupContext.Provider
      value={{
        loading: loading_user || loading_preferences,
        user: user_data?.me || null,
        preferences: preferences_data?.getPreferences || {},
      }}
    >
      {children}
    </UserSetupContext.Provider>
  );
}

export function useUserContext(): {
  loading: boolean;
  user: User | null;
  preferences: Record<string, string | boolean | number>;
} {
  return useContext(UserSetupContext);
}

export function useCurrentUserPlan() {
  const { user } = useUserContext();
  return user?.plan || "free";
}
