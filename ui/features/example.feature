@demo @smoke
Feature: Demo Home
  Scenario: Get the home page promo headline
    Given I navigate to the base URL
    Then I get the promo headline
