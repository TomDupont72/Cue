import type { InjectOptions, LightMyRequestResponse } from "fastify";

import { World, setWorldConstructor } from "@cucumber/cucumber";

import type { DatabaseFixtureCollection } from "@/test/bdd/data/database/database-fixture.schemas.js";

import { buildApp, type AppInstance } from "@/app.js";
import { seriesService } from "@/modules/series/series.service.js";
import { userEpisodeService } from "@/modules/user/userEpisode/userEpisode.service.js";
import { userSeasonService } from "@/modules/user/userSeason/userSeason.service.js";
import { userSeriesService } from "@/modules/user/userSeries/userSeries.service.js";
import { TmdbDouble } from "@/test/bdd/doubles/tmdb.double.js";
import { PatchScope } from "@/test/bdd/support/patch-scope.js";
import { TestDatabase } from "@/test/bdd/support/test-database.js";
import { createTestGuards, TestIdentity } from "@/test/bdd/support/test-guards.js";

export class ApiWorld extends World {
  private authenticatedUserId?: string | null;
  private calledByWorker = false;
  private currentDate?: Date;
  private pendingDatabaseFixtures: Array<{
    collection: DatabaseFixtureCollection;
    rows: Record<string, string>[];
  }> = [];
  private pendingTmdbResponses: Array<{
    pathname: string;
    response: unknown;
  }> = [];
  private database?: TestDatabase;

  app?: AppInstance;
  response?: LightMyRequestResponse;
  scope?: PatchScope;

  authenticateAs(userId: string | null) {
    this.authenticatedUserId = userId;
  }

  authenticateAsWorker() {
    this.calledByWorker = true;
  }

  setCurrentDate(currentDate: Date) {
    this.currentDate = currentDate;
  }

  addDatabaseFixtures(collection: DatabaseFixtureCollection, rows: Record<string, string>[]) {
    this.pendingDatabaseFixtures.push({ collection, rows });
  }

  addTmdbResponse(pathname: string, response: unknown) {
    this.pendingTmdbResponses.push({ pathname, response });
  }

  getDatabaseFixture(reference: string) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    return this.database.getFixture(reference);
  }

  async assertExactlyUserSeries(rows: Record<string, string>[]) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    await this.database.assertExactlyUserSeries(rows);
  }

  async assertAddedDatabaseRows(
    collection: DatabaseFixtureCollection,
    rows: Record<string, string>[]
  ) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    await this.database.assertAddedDatabaseRows(collection, rows);
  }

  async assertDeletedDatabaseRows(
    collection: DatabaseFixtureCollection,
    rows: Record<string, string>[]
  ) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    await this.database.assertDeletedDatabaseRows(collection, rows);
  }

  async assertUpdatedDatabaseFields(
    collection: DatabaseFixtureCollection,
    rows: Record<string, string>[]
  ) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    await this.database.assertUpdatedDatabaseFields(collection, rows);
  }

  async assertExactlyUserEpisodes(rows: Record<string, string>[]) {
    if (!this.database) {
      throw new Error("The test database has not been prepared yet");
    }

    await this.database.assertExactlyUserEpisodes(rows);
  }

  async prepareCase() {
    await this.disposeCase();

    const scope = new PatchScope();
    const database = new TestDatabase();
    const tmdb = new TmdbDouble();

    const identity: TestIdentity = {
      userId: null,
      isWorker: this.calledByWorker
    };

    this.scope = scope;

    try {
      if (this.currentDate) {
        const currentDate = new Date(this.currentDate);
        const episodePost = userEpisodeService.post.bind(userEpisodeService);
        const episodeFeedGet = userEpisodeService.getFeed.bind(userEpisodeService);
        const episodeUpcomingGet = userEpisodeService.getUpcoming.bind(userEpisodeService);
        const seasonPost = userSeasonService.post.bind(userSeasonService);
        const seriesGet = userSeriesService.get.bind(userSeriesService);
        const seriesPost = userSeriesService.post.bind(userSeriesService);
        const seriesReconcilePost = userSeriesService.postReconcile.bind(userSeriesService);
        const reconcileEpisodesAtCurrentDate = seriesService.postReconcile.bind(seriesService);

        const getFeedAtCurrentDate: typeof userEpisodeService.getFeed = (userId) =>
          episodeFeedGet(userId, currentDate);
        const getEpisodesAtCurrentDate: typeof userEpisodeService.getUpcoming = (userId) =>
          episodeUpcomingGet(userId, currentDate);
        const postEpisodeAtCurrentDate: typeof userEpisodeService.post = (userId, params) =>
          episodePost(userId, params, currentDate);
        const postSeasonAtCurrentDate: typeof userSeasonService.post = (userId, params) =>
          seasonPost(userId, params, currentDate);
        const postSeriesAtCurrentDate: typeof userSeriesService.post = (userId, params, body) =>
          seriesPost(userId, params, body, currentDate);
        const reconcileSeriesAtCurrentDate: typeof userSeriesService.postReconcile = (params) =>
          seriesReconcilePost(params, currentDate);
        const reconcileEpisodesAtFixedDate: typeof seriesService.postReconcile = (body) =>
          reconcileEpisodesAtCurrentDate(body, currentDate);
        const getSeriesAtCurrentDate: typeof userSeriesService.get = (userId, params) =>
          seriesGet(userId, params, currentDate);

        scope.replace(userEpisodeService, "getFeed", getFeedAtCurrentDate);
        scope.replace(userEpisodeService, "getUpcoming", getEpisodesAtCurrentDate);
        scope.replace(userEpisodeService, "post", postEpisodeAtCurrentDate);
        scope.replace(userSeasonService, "post", postSeasonAtCurrentDate);
        scope.replace(userSeriesService, "get", getSeriesAtCurrentDate);
        scope.replace(userSeriesService, "post", postSeriesAtCurrentDate);
        scope.replace(userSeriesService, "postReconcile", reconcileSeriesAtCurrentDate);
        scope.replace(seriesService, "postReconcile", reconcileEpisodesAtFixedDate);
      }

      if (this.authenticatedUserId !== undefined) {
        identity.userId = this.authenticatedUserId;
      }

      for (const fixtures of this.pendingDatabaseFixtures) {
        database.addFixtures(fixtures.collection, fixtures.rows);
      }

      await database.resetAndSeed(identity.userId);

      for (const response of this.pendingTmdbResponses) {
        tmdb.respond(response.pathname, response.response);
      }

      tmdb.install(scope);

      this.database = database;

      this.app = await buildApp({
        loggerEnabled: false,
        docs: false,
        guardPlugins: [createTestGuards(identity)]
      });
    } catch (error) {
      await this.disposeCase();
      throw error;
    }
  }

  async sendRequest(options: InjectOptions) {
    if (!this.app) {
      await this.prepareCase();
    }

    if (!this.app) {
      throw new Error("HTTP application was not prepared");
    }

    await this.database?.snapshotBeforeRequest();
    this.response = await this.app.inject(options);
  }

  getResponse() {
    if (!this.response) {
      throw new Error("No HTTP response is available; send a request first");
    }

    return this.response;
  }

  async disposeCase() {
    try {
      await this.app?.close();
    } finally {
      this.app = undefined;
      this.response = undefined;

      this.scope?.restore();
      this.scope = undefined;
      this.database = undefined;
    }
  }
}

setWorldConstructor(ApiWorld);
