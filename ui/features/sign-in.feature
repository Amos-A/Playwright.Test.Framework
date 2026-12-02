@demo @signin
Feature: Local demo sign in
  Background:
    Given I navigate to the base URL
    When I open the local sign-in page

  Scenario Outline: Registered users can sign in
    And I complete the sign in form with "<username>" and "<password>"
    And I select the sign in button
    Then I see that sign in is successful

    Examples:

      | username | password |
      | user1    | pass123  |
      | user2    | pass456  |

  Scenario Outline: Invalid credentials are rejected
    When I complete the sign in form with "<username>" and "<password>"
    And I select the sign in button
    Then I see that sign in failed

    Examples:

      | username | password |
      | User1    | user2    |
      | pass123  | wrongPASS  | 

  Scenario: Forgotten credentials
    When I select forgot password
    Then I see the forgotten credentials message