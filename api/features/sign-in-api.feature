@demo @api
Feature: Local demo sign-in API
  Scenario Outline: Registered users can sign in through the API
    When I submit "<username>" and "<password>" to the sign-in API
    Then the sign-in API confirms authentication without returning credentials

    Examples:
      | username | password |
      | user1    | pass123  |
      | user2    | pass456  |

  Scenario Outline: Invalid credentials are rejected by the API
    When I submit "<username>" and "<password>" to the sign-in API
    Then the sign-in API rejects the credentials without revealing account details

    Examples:
      | username | password  |
      | User1    | user2     |
      | pass123  | wrongPASS |

  Scenario: Malformed JSON is rejected
    When I submit malformed JSON to the sign-in API
    Then the sign-in API reports an invalid request

  Scenario: Invalid credential fields are rejected
    When I submit invalid fields to the sign-in API
    Then the sign-in API reports an invalid request

  Scenario: Non-JSON requests are rejected
    When I submit form data to the sign-in API
    Then the sign-in API reports an unsupported media type