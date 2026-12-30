/** ==============================================================
 * 🧪 npm reservation tests
 * ---------------------------------------------------------------
 * Hermetic tests for the argument parsing of
 * `npm:deprecate:reservation`. Nothing here calls npm.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  DEFAULT_RESERVATION_VERSIONS,
  deprecateReason,
  reservationVersions,
} from "../../.devenv/tools/npm/publish/deprecate-reservation.mjs";

describe("npm:deprecate:reservation reservationVersions", () => {
  it("defaults to 0.0.0 and 0.0.0-stage", () => {
    expect(DEFAULT_RESERVATION_VERSIONS).toEqual(["0.0.0", "0.0.0-stage"]);
    expect(reservationVersions([])).toEqual(["0.0.0", "0.0.0-stage"]);
    expect(reservationVersions(["-y"])).toEqual(["0.0.0", "0.0.0-stage"]);
  });

  it("takes several named versions once each", () => {
    expect(reservationVersions(["0.0.0", "0.0.1", "0.0.0", "--yes"])).toEqual(["0.0.0", "0.0.1"]);
  });

  it("refuses a value that is not semver", () => {
    expect(() => reservationVersions(["latest"])).toThrow(/semver/);
  });

  it("points installers at the latest release", () => {
    expect(deprecateReason("0.2.0")).toContain("latest: 0.2.0");
  });
});
