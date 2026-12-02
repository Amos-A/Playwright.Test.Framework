@demo @api
Feature: Local demo headlines API
  Scenario Outline: API returns the demo homepage promo headlines
    When I request the demo promo headlines
    Then the API response includes "<title>" in the "<category>" category

    Examples:
      | title                                                    | category    |
      | Communities come together to restore local woodland      | Environment |
      | New satellite project offers a different view of our planet | Science     |
      | Libraries open their doors for a weekend of local stories | Culture     |

  Scenario Outline: Update a headline by category
    When I update the "<category>" headline to "<newTitle>"
    Then the API accepts the headline update
    When I request the demo promo headlines
    Then the API response includes "<newTitle>" in the "<category>" category

    Examples:
      | category    | newTitle                                      |
      | Environment | Community volunteers plant a new city forest |
      | Science     | New research satellite launches this week  |
      | Culture     | Local libraries host a weekend of stories  |

  Scenario: Updating an unknown category is rejected
    When I update the "Unknown" headline to "An update that should not be saved"
    Then the API reports that the headline category was not found