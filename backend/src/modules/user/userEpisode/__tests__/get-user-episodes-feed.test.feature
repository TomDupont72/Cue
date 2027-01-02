Feature: GET /api/user/episodes/feed

    Background:
        Given authentication as "user-1"

        And the current date "2026-01-15T00:00:00.000Z"

        And the database with these series:
            | key         | id | name        | backdropPath |
            | todaySeries | 1  | Today       | /today.jpg   |
            | nextSeries  | 2  | Tomorrow    | null         |

        And the database with these episodes:
            | key      | id | seriesId            | seasonNumber | airDate                  |
            | today    | 1  | @series.todaySeries | 1            | 2026-01-15T00:00:00.000Z |
            | tomorrow | 2  | @series.nextSeries  | 1            | 2026-01-16T00:00:00.000Z |

        And the database with these user series:
            | userId | seriesId            | status   |
            | user-1 | @series.todaySeries | WATCHING |
            | user-1 | @series.nextSeries  | WATCHING |

    Scenario: Get user episodes feed - Airing today
        When I send a GET request to "/api/user/episodes/feed"

        Then the response status should be 200
        And the response array at "WATCHING" should exactly match these fixtures:
            | fixture         | seriesName | seriesBackdropPath | status   |
            | @episodes.today | Today      | /today.jpg         | WATCHING |

    Scenario: Get user episodes feed - Series without a backdrop
        Given the current date "2026-01-16T00:00:00.000Z"

        When I send a GET request to "/api/user/episodes/feed"

        Then the response status should be 200
        And the response array at "WATCHING" should contain exactly these fixtures:
            | fixture            | seriesName | seriesBackdropPath | status   |
            | @episodes.today    | Today      | /today.jpg         | WATCHING |
            | @episodes.tomorrow | Tomorrow   | null               | WATCHING |
