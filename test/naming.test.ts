// File names and subfolders. The example name is worked out the way core's
// export names a file, so what the panel shows is what lands on disk; the
// subfolder is checked before a run, so a bad name never fails a whole recipe.

import { describe, expect, it } from "vitest";
import { exampleFilename, namesMatch, subfolderError, subfolderKey, subfolderSegments, unknownVariables } from "../src/naming";
import type { CatalogPhoto } from "../src/safelight";
import { photo } from "./support/fake-api";

const shot: CatalogPhoto = {
  ...photo("IMG_0001"),
  rating: 4,
  exif: { dateTimeOriginal: "2026:03:04 10:20:30", cameraModel: "X-T5", lens: "XF35mm" },
};

describe("the example file name", () => {
  it("is the photo's base name with the format's extension by default", () => {
    expect(exampleFilename("", shot, "image/jpeg")).toBe("IMG_0001.jpg");
    expect(exampleFilename("", shot, "image/tiff")).toBe("IMG_0001.tif");
  });

  it("fills in the template's variables", () => {
    expect(exampleFilename("{year}-{month}-{day}_{filename}_{rating}_{camera}_{lens}", shot, "image/webp")).toBe(
      "2026-03-04_IMG_0001_4_X-T5_XF35mm.webp",
    );
  });

  it("leaves a word that isn't a variable as written, and names it", () => {
    expect(exampleFilename("{filename}_{seq}", shot, "image/png")).toBe("IMG_0001_{seq}.png");
    expect(unknownVariables("{filename}_{seq}{seq}_{iso}")).toEqual(["{seq}", "{iso}"]);
    expect(unknownVariables("{filename}_{ext}")).toEqual([]);
  });

  it("names a virtual copy apart from its master", () => {
    expect(exampleFilename("", { ...shot, copyName: "bw" }, "image/jpeg")).toBe("IMG_0001_bw.jpg");
  });

  it("swaps characters no file system takes for a dash and drops a trailing dot", () => {
    expect(exampleFilename("{camera}: <{filename}>.", { ...shot, exif: { cameraModel: "A/B" } }, "image/jpeg")).toBe(
      "A-B- -IMG_0001-.jpg",
    );
  });

  it("doesn't double an extension the template already ends with", () => {
    expect(exampleFilename("{filename}.{ext}", shot, "image/jpeg")).toBe("IMG_0001.jpg");
  });
});

describe("matching names", () => {
  it("match for the same template and extension, the default and {filename} alike", () => {
    expect(namesMatch({ filenameTemplate: "", format: "image/jpeg" }, { filenameTemplate: "{filename}", format: "image/jpeg" })).toBe(true);
    expect(namesMatch({ filenameTemplate: "", format: "image/jpeg" }, { filenameTemplate: "", format: "image/png" })).toBe(false);
    expect(namesMatch({ filenameTemplate: "{filename}_web", format: "image/jpeg" }, { filenameTemplate: "", format: "image/jpeg" })).toBe(false);
  });
});

describe("a subfolder", () => {
  it("is split into its folders, on either slash, with empty parts left out", () => {
    expect(subfolderSegments("")).toEqual([]);
    expect(subfolderSegments("  ")).toEqual([]);
    expect(subfolderSegments("Web")).toEqual(["Web"]);
    expect(subfolderSegments("/2026\\ Trip //Web/")).toEqual(["2026", "Trip", "Web"]);
  });

  it("compares in any case and either slash", () => {
    expect(subfolderKey("2026\\Web")).toBe(subfolderKey(" 2026/web/ "));
    expect(subfolderKey("")).toBe(subfolderKey("/"));
  });

  it("refuses a step out of the folder", () => {
    expect(subfolderError("../Web")).toBe('A subfolder can\'t be "." or "..".');
    expect(subfolderError("a/./b")).toBe('A subfolder can\'t be "." or "..".');
  });

  it("refuses characters a folder name can't hold", () => {
    expect(subfolderError("Web: final")).toBe('A subfolder name can\'t contain : * ? " < > |.');
    expect(subfolderError("a|b")).toBe('A subfolder name can\'t contain : * ? " < > |.');
  });

  it("refuses a folder name ending in a dot", () => {
    expect(subfolderError("Web.")).toBe("A subfolder name can't end with a dot.");
  });

  it("takes none, or plain names", () => {
    expect(subfolderError("")).toBeNull();
    expect(subfolderError("2026/Trip – Web")).toBeNull();
  });
});
