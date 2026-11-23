// Defines the request that verifies an emailed one-time code.
// Owns the GraphQL operation only; does not store or validate codes.
import { gql } from "@apollo/client";

export default gql`
  mutation VERIFY_EMAIL_CODE($code: String!) {
    verifyEmailCode(code: $code)
  }
`;
