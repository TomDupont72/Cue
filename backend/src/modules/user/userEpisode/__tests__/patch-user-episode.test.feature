Feature: PATCH /api/user/series/:seriesId/episode/:episodeId

    Background:
        Given authentication as "user-1"

        And the database with these series:
            | key            | id | numberOfEpisodes |
            | sharedSeries   | 1  | 3                |
            | otherSeries    | 2  | 1                |
            | notAddedSeries | 3  | 1                |

        And the database with these episodes:
            | key       | id | seriesId               | seasonNumber |
            | first     | 1  | @series.sharedSeries   | 1            |
            | latest    | 2  | @series.sharedSeries   | 1            |
            | special   | 3  | @series.sharedSeries   | 0            |
            | unwatched | 4  | @series.sharedSeries   | 1            |
            | other     | 5  | @series.otherSeries    | 1            |
            | notAdded  | 6  | @series.notAddedSeries | 1            |

        And the database with these user series:
            | userId | seriesId             | status    | watchCount | watchedEpisodeCount | lastWatchedAt            |
            | user-1 | @series.sharedSeries | WATCHING  | 2          | 3                   | 2026-01-20T12:00:00.000Z |
            | user-1 | @series.otherSeries  | COMPLETED | 1          | 1                   | 2026-01-30T12:00:00.000Z |
            | user-2 | @series.sharedSeries | WATCHING  | 2          | 2                   | 2026-01-28T12:00:00.000Z |

        And the database with these user episodes:
            | userId | episodeId           | watchedAt                |
            | user-1 | @episodes.first     | 2026-01-10T12:00:00.000Z |
            | user-1 | @episodes.latest    | 2026-01-20T12:00:00.000Z |
            | user-1 | @episodes.special   | 2026-01-15T12:00:00.000Z |
            | user-1 | @episodes.other     | 2026-01-30T12:00:00.000Z |
            | user-2 | @episodes.first     | 2026-01-25T12:00:00.000Z |
            | user-2 | @episodes.unwatched | 2026-01-28T12:00:00.000Z |

    Scenario: Patch user episode - Earlier episode becomes the latest watch
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt                     |
            | 2026-01-23T00:30:00.123+01:00 |

        Then the response status should be 200
        And the database should have these user episodes fields updated:
            | key     | userId | episodeId       | watchedAt                |
            | updated | user-1 | @episodes.first | 2026-01-22T23:30:00.123Z |

        And the database should have these user series fields updated:
            | userId | seriesId             | lastWatchedAt            |
            | user-1 | @series.sharedSeries | 2026-01-22T23:30:00.123Z |

        And the response body should exactly match this fixture:
            | fixture               |
            | @userEpisodes.updated |

    Scenario: Patch user episode - Special becomes the latest watch
        When I send a PATCH request to "/api/user/series/1/episode/2" with body:
            | watchedAt                |
            | 2026-01-05T12:00:00.000Z |

        Then the response status should be 200
        And the database should have these user episodes fields updated:
            | key     | userId | episodeId        | watchedAt                |
            | updated | user-1 | @episodes.latest | 2026-01-05T12:00:00.000Z |

        And the database should have these user series fields updated:
            | userId | seriesId             | lastWatchedAt            |
            | user-1 | @series.sharedSeries | 2026-01-15T12:00:00.000Z |

        And the response body should exactly match this fixture:
            | fixture               |
            | @userEpisodes.updated |

    Scenario: Patch user episode - Latest watch unchanged
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt                |
            | 2026-01-18T12:00:00.000Z |

        Then the response status should be 200
        And the database should have these user episodes fields updated:
            | key     | userId | episodeId       | watchedAt                |
            | updated | user-1 | @episodes.first | 2026-01-18T12:00:00.000Z |

        And the database should contain exactly these user series:
            | userId | seriesId             |
            | user-1 | @series.sharedSeries |
            | user-1 | @series.otherSeries  |
            | user-2 | @series.sharedSeries |

        And the response body should exactly match this fixture:
            | fixture               |
            | @userEpisodes.updated |

    Scenario: Patch user episode - Watched by another user
        When I send a PATCH request to "/api/user/series/1/episode/4" with body:
            | watchedAt                |
            | 2026-01-22T12:00:00.000Z |

        Then the response status should be 404
        And the response body should exactly match:
            | code                   | message                         |
            | USER_EPISODE_NOT_FOUND | Episode for this user not found |

    Scenario: Patch user episode - Series not added
        When I send a PATCH request to "/api/user/series/3/episode/6" with body:
            | watchedAt                |
            | 2026-01-22T12:00:00.000Z |

        Then the response status should be 404
        And the response body should exactly match:
            | code                  | message                        |
            | USER_SERIES_NOT_FOUND | Series for this user not found |

    Scenario: Patch user episode - Another series
        When I send a PATCH request to "/api/user/series/1/episode/5" with body:
            | watchedAt                |
            | 2026-01-22T12:00:00.000Z |

        Then the response status should be 404
        And the response body should exactly match:
            | code              | message           |
            | EPISODE_NOT_FOUND | Episode not found |

    Scenario: Patch user episode - Invalid parameters
        When I send a PATCH request to "/api/user/series/invalid/episode/invalid" with body:
            | watchedAt                |
            | 2026-01-22T12:00:00.000Z |

        Then the response status should be 400

    Scenario: Patch user episode - Invalid date
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt                |
            | 2026-02-30T12:00:00.000Z |

        Then the response status should be 400

    Scenario: Patch user episode - Missing timezone
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt               |
            | 2026-01-22T12:00:00.000 |

        Then the response status should be 400

    Scenario: Patch user episode - Null date
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt |
            | null      |

        Then the response status should be 400

    Scenario: Patch user episode - Missing body
        When I send a PATCH request to "/api/user/series/1/episode/1"

        Then the response status should be 400

    Scenario: Patch user episode - Empty body
        When I send a PATCH request to "/api/user/series/1/episode/1" with an empty JSON object

        Then the response status should be 400

    Scenario: Patch user episode - No editable fields
        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | userId |
            | user-2 |

        Then the response status should be 400

    Scenario: Patch user episode - Unauthenticated
        Given no authentication

        When I send a PATCH request to "/api/user/series/1/episode/1" with body:
            | watchedAt                |
            | 2026-01-22T12:00:00.000Z |

        Then the response status should be 401
        And the response body should exactly match:
            | code         | message               |
            | UNAUTHORIZED | You must be logged in |
