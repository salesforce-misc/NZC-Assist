import { describe, it, expect, vi } from "vitest";

const { runSoqlMock } = vi.hoisted(() => ({ runSoqlMock: vi.fn() }));
vi.mock("./cli.js", () => ({ runSoql: runSoqlMock }));

import { listPermissionSets } from "./perms.js";

describe("listPermissionSets", () => {
  it("maps each permission set to its PSL DeveloperName via LicenseId", async () => {
    runSoqlMock
      .mockResolvedValueOnce({ records: [{ Id: "0PL1", DeveloperName: "DataProcessingEnginePsl", MasterLabel: "DPE" }] })
      .mockResolvedValueOnce({
        records: [
          { Id: "0PS1", Name: "DataProcessingEngineUser", Label: "DPE User", LicenseId: "0PL1" },
          { Id: "0PS2", Name: "NoLicense", Label: "None", LicenseId: null },
        ],
      });
    const { permissionSets } = await listPermissionSets();
    expect(permissionSets[0].License).toEqual({ DeveloperName: "DataProcessingEnginePsl" });
    expect(permissionSets[1].License).toBeNull();
    expect(runSoqlMock.mock.calls[1][0]).not.toContain("License.DeveloperName");
  });
});
