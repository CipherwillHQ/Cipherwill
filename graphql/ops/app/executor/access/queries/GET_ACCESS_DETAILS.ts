import { gql } from "@apollo/client";

const GET_ACCESS_DETAILS = gql`
  query GET_ACCESS_DETAILS($access_id: ID!) {
    getAccessDetails(access_id: $access_id) {
      id
      user
      beneficiary_id
      custom_message
      created_at
      expire_at
    }
  }
`;

export default GET_ACCESS_DETAILS;