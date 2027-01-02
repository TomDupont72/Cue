Feature: PATCH /api/user/series/:seriesId

    Background:
        Given authentication as "user-1"

        And the current date "2026-01-01T00:00:00.000Z"

        And the database with these series:
            | key            | id |
            | addedSeries    | 1  |
            | notAddedSeries | 2  |
            | favoriteSeries | 3  |

        And the database with these user series:
            | userId | seriesId               | isFavorite | addedAt                  |
            | user-1 | @series.addedSeries    | false      | 2025-01-01T00:00:00.000Z |
            | user-1 | @series.favoriteSeries | true       | 2025-02-01T00:00:00.000Z |
            | user-2 | @series.notAddedSeries | false      | 2025-03-01T00:00:00.000Z |
            | user-2 | @series.addedSeries    | false      | 2025-04-01T00:00:00.000Z |

    Scenario: Patch user series - Set favorite
        When I send a PATCH request to "/api/user/series/1" with body:
            | isFavorite |
            | true       |

        Then the response status should be 200
        And the database should have these user series fields updated:
            | key     | userId | seriesId            | isFavorite |
            | updated | user-1 | @series.addedSeries | true       |

        And the response body should exactly match this fixture:
            | fixture             |
            | @userSeries.updated |

    Scenario: Patch user series - Unset favorite
        When I send a PATCH request to "/api/user/series/3" with body:
            | isFavorite |
            | false      |

        Then the response status should be 200
        And the database should have these user series fields updated:
            | key     | userId | seriesId               | isFavorite |
            | updated | user-1 | @series.favoriteSeries | false      |

        And the response body should exactly match this fixture:
            | fixture             |
            | @userSeries.updated |

    Scenario: Patch user series - Added by another user
        When I send a PATCH request to "/api/user/series/2" with body:
            | isFavorite |
            | true       |

        Then the response status should be 404
        And the database should contain exactly these user series:
            | userId | seriesId               |
            | user-1 | @series.addedSeries    |
            | user-1 | @series.favoriteSeries |
            | user-2 | @series.notAddedSeries |
            | user-2 | @series.addedSeries    |

        And the response body should exactly match:
            | code                  | message                        |
            | USER_SERIES_NOT_FOUND | Series for this user not found |

    Scenario: Patch user series - Invalid parameters
        When I send a PATCH request to "/api/user/series/invalid" with body:
            | isFavorite |
            | true       |

        Then the response status should be 400

    Scenario: Patch user series - Invalid body
        When I send a PATCH request to "/api/user/series/1" with body:
            | isFavorite |
            | yes        |

        Then the response status should be 400

    Scenario: Patch user series - Missing body
        When I send a PATCH request to "/api/user/series/1"

        Then the response status should be 400

    Scenario: Patch user series - Empty body
        When I send a PATCH request to "/api/user/series/1" with an empty JSON object

        Then the response status should be 400

    Scenario: Patch user series - No editable fields
        When I send a PATCH request to "/api/user/series/1" with body:
            | watchCount |
            | 42         |

        Then the response status should be 400

    Scenario: Patch user series - Unauthenticated
        Given no authentication

        When I send a PATCH request to "/api/user/series/1" with body:
            | isFavorite |
            | true       |

        Then the response status should be 401
        And the response body should exactly match:
            | code         | message               |
            | UNAUTHORIZED | You must be logged in |
