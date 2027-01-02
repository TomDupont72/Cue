Feature: DELETE /api/user/series/:seriesId

    Background:
        Given authentication as "user-1"

        And the database with these series:
            | key            | id |
            | sharedSeries   | 1  |
            | otherSeries    | 2  |
            | plannedSeries  | 3  |
            | notAddedSeries | 4  |

        And the database with these episodes:
            | key      | id | seriesId               | seasonNumber |
            | first    | 1  | @series.sharedSeries   | 1            |
            | special  | 2  | @series.sharedSeries   | 0            |
            | other    | 3  | @series.otherSeries    | 1            |
            | notAdded | 4  | @series.notAddedSeries | 1            |

        And the database with these user series:
            | userId | seriesId               | status   | watchCount | watchedEpisodeCount |
            | user-1 | @series.sharedSeries   | WATCHING | 1          | 2                   |
            | user-1 | @series.otherSeries    | WATCHING | 1          | 1                   |
            | user-1 | @series.plannedSeries  | PLANNED  | 0          | 0                   |
            | user-2 | @series.sharedSeries   | WATCHING | 1          | 1                   |
            | user-2 | @series.notAddedSeries | WATCHING | 1          | 1                   |

        And the database with these user episodes:
            | userId | episodeId          |
            | user-1 | @episodes.first    |
            | user-1 | @episodes.special  |
            | user-1 | @episodes.other    |
            | user-2 | @episodes.first    |
            | user-2 | @episodes.notAdded |

    Scenario: Delete user series - With watched episodes
        When I send a DELETE request to "/api/user/series/1"

        Then the response status should be 200
        And the database should have these user series deleted:
            | key     | userId | seriesId             |
            | deleted | user-1 | @series.sharedSeries |

        And the database should have these user episodes deleted:
            | userId | episodeId         |
            | user-1 | @episodes.first   |
            | user-1 | @episodes.special |

        And the response body should exactly match this fixture:
            | fixture             |
            | @userSeries.deleted |

    Scenario: Delete user series - Without watched episodes
        When I send a DELETE request to "/api/user/series/3"

        Then the response status should be 200
        And the database should have these user series deleted:
            | key     | userId | seriesId              |
            | deleted | user-1 | @series.plannedSeries |

        And the response body should exactly match this fixture:
            | fixture             |
            | @userSeries.deleted |

    Scenario: Delete user series - Added by another user
        When I send a DELETE request to "/api/user/series/4"

        Then the response status should be 404
        And the response body should exactly match:
            | code                  | message                        |
            | USER_SERIES_NOT_FOUND | Series for this user not found |

    Scenario: Delete user series - Missing series
        When I send a DELETE request to "/api/user/series/999"

        Then the response status should be 404
        And the response body should exactly match:
            | code                  | message                        |
            | USER_SERIES_NOT_FOUND | Series for this user not found |

    Scenario: Delete user series - Invalid parameters
        When I send a DELETE request to "/api/user/series/invalid"

        Then the response status should be 400

    Scenario: Delete user series - Unauthenticated
        Given no authentication

        When I send a DELETE request to "/api/user/series/1"

        Then the response status should be 401
        And the response body should exactly match:
            | code         | message               |
            | UNAUTHORIZED | You must be logged in |
